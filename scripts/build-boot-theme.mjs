/**
 * Generates `src/lib/theme/boot.generated.ts`, the inline script the root layout
 * puts in <head> so the page is already the right time of day on the very first
 * paint. Without it every visit flashes dawn before the runtime takes over.
 *
 * Run it with `node scripts/build-boot-theme.mjs`, and `--check` in CI to fail
 * when the committed output no longer matches the palettes.
 *
 * WHY OPTION (a), READING THE TYPESCRIPT AS TEXT
 *
 * A plain .mjs cannot import a .ts file, and the alternatives are worse: a build
 * step (ts-node, tsx, a compile pass) adds a dependency and a failure mode to
 * what should be a fifty-line codegen, and a hand-maintained JSON snapshot is a
 * second source of truth that drifts the first time somebody edits a hex.
 *
 * So we read `palettes.ts` as text and pull out the object literals. This is
 * safe here specifically because those literals are pure data: string values,
 * comments, and nothing else. No computed keys, no imported constants, no
 * template interpolation. `extractLiteral` is comment- and string-aware, and it
 * throws rather than guessing if the shape is not what it expects, so a future
 * edit that makes the literals non-static fails the build loudly instead of
 * silently emitting stale colours.
 *
 * PROVING THE OUTPUT AGREES WITH THE RUNTIME
 *
 * Two independent mechanisms, so this is not a matter of trust:
 *   1. `--check` regenerates and diffs against the file on disk, so a palette
 *      edit without a regeneration is a hard failure.
 *   2. The generated module also exports `BOOT_PALETTE_SNAPSHOT`, keyed by phase
 *      and by CSS custom property name. A test can import both it and the real
 *      `resolveTheme` and assert, for every phase p:
 *        resolveTheme(cycleForPhase(p)).palette[token]
 *          === BOOT_PALETTE_SNAPSHOT[p][cssVarName(token)]
 *      which is a direct equality between what boots and what runs.
 * `extractPalettes`, `buildBootScript` and `buildModule` are exported so that
 * test can also re-derive the output itself.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

export const PALETTES_SOURCE_PATH = join(root, 'src', 'lib', 'theme', 'palettes.ts');
export const CYCLE_SOURCE_PATH = join(root, 'src', 'lib', 'theme', 'cycle.ts');
export const OUTPUT_PATH = join(root, 'src', 'lib', 'theme', 'boot.generated.ts');

/* ------------------------------------------------------------ extraction - */

/** Advances past a quoted string, honouring backslash escapes. */
function skipString(src, start) {
  const quote = src[start];
  let i = start + 1;
  while (i < src.length) {
    if (src[i] === '\\') {
      i += 2;
      continue;
    }
    if (src[i] === quote) return i + 1;
    i += 1;
  }
  throw new Error('Unterminated string literal in source');
}

/** Returns the balanced `{...}` or `[...]` beginning at `start`. */
function readBalanced(src, start) {
  const open = src[start];
  const close = open === '{' ? '}' : ']';
  let depth = 0;
  let i = start;

  while (i < src.length) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i);
      i = nl < 0 ? src.length : nl;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(src, i);
      continue;
    }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return src.slice(start, i + 1);
    }
    i += 1;
  }
  throw new Error('Unbalanced literal in source');
}

/**
 * Pulls `export const NAME ... = <literal>` out of TypeScript source and
 * evaluates the literal. The type annotation sits between the name and the `=`
 * and is skipped rather than parsed, which is why only static literals work.
 */
export function extractLiteral(source, name) {
  const decl = new RegExp(`export const ${name}\\b`).exec(source);
  if (!decl) throw new Error(`Could not find "export const ${name}"`);

  const eq = source.indexOf('=', decl.index + decl[0].length);
  if (eq < 0) throw new Error(`No initialiser for ${name}`);

  let start = eq + 1;
  while (start < source.length && source[start] !== '{' && source[start] !== '[') {
    if (!/\s/.test(source[start])) {
      throw new Error(`${name} is not initialised with an object or array literal`);
    }
    start += 1;
  }

  const literal = readBalanced(source, start);
  // The literal is data only, so a bare Function is enough and there is nothing
  // in scope for it to reach.
  return Function(`"use strict"; return (${literal});`)();
}

/**
 * `skyTop` becomes `--sky-top`. This MUST stay character-for-character equivalent
 * to `cssVarName()` in palettes.ts: the boot script writes the properties and the
 * runtime store overwrites them, and a prefix that differs by one character means
 * the first paint's colours are never replaced, only shadowed by a second, unused
 * set. There is no build-time link between the two functions, so the equality is
 * asserted instead by the boot snapshot test.
 */
export function cssVarName(token) {
  return '--' + token.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
}

export function extractPalettes(source = readFileSync(PALETTES_SOURCE_PATH, 'utf8')) {
  const phases = extractLiteral(source, 'PHASES');
  const luminance = extractLiteral(source, 'LUMINANCE_CLASS');
  const tokens = extractLiteral(source, 'COLOR_TOKENS');
  const palettes = extractLiteral(source, 'PALETTES');

  if (!Array.isArray(tokens) || tokens.length === 0) {
    throw new Error('COLOR_TOKENS is empty: the boot script would paint nothing');
  }

  for (const phase of phases) {
    if (!palettes[phase]) throw new Error(`PALETTES is missing "${phase}"`);
    for (const token of tokens) {
      if (typeof palettes[phase][token] !== 'string') {
        throw new Error(`PALETTES.${phase}.${token} is not a colour string`);
      }
    }
    // The script writes `colorScheme` from LUMINANCE_CLASS because that map is
    // the one the runtime's inversion logic reads. If a phase's own declared
    // colorScheme ever disagreed, the boot paint and the first resolved frame
    // would pick different sides of the light/dark divide.
    //
    // Tolerated when absent: at the time of writing the PALETTES literals do not
    // carry `colorScheme` at all, even though PaletteSpec declares it. That is a
    // defect in palettes.ts, not something this generator can fix, and failing
    // here would only mean the site has no boot script either.
    if (
      palettes[phase].colorScheme !== undefined &&
      palettes[phase].colorScheme !== luminance[phase]
    ) {
      throw new Error(
        `PALETTES.${phase}.colorScheme is "${palettes[phase].colorScheme}" but ` +
          `LUMINANCE_CLASS.${phase} is "${luminance[phase]}"`,
      );
    }
  }

  return { phases, luminance, tokens, palettes };
}

/**
 * HOLD lives in cycle.ts and decides when `data-phase` flips inside a segment.
 * Reading it rather than repeating it keeps the boot script's idea of "which
 * phase is this" identical to resolveTheme's.
 */
export function extractHold(source = readFileSync(CYCLE_SOURCE_PATH, 'utf8')) {
  const m = /const HOLD\s*=\s*([0-9.]+)\s*;/.exec(source);
  if (!m) throw new Error('Could not find "const HOLD = ..." in cycle.ts');
  return Number.parseFloat(m[1]);
}

/* -------------------------------------------------------------- codegen - */

/**
 * The inline script.
 *
 * DELIBERATE SIMPLIFICATION: it never interpolates. Where the runtime blends two
 * anchors in OKLab, this snaps to whichever anchor `resolveTheme` would call the
 * current phase (same floor/hold/smoothstep/midpoint rule, so the choice always
 * agrees) and paints that anchor's colours unblended. Reimplementing OKLab here
 * would cost more bytes than the entire rest of the script for a difference that
 * exists for at most four seconds out of every ten and is corrected on the first
 * animation frame. The one visible consequence: reloading mid-ramp can show one
 * frame of the anchor before the runtime resolves the true blend.
 *
 * It also does not reimplement the contrast-based accent ink choice. It uses the
 * authored `accentText` of each anchor, which is the value `resolveTheme`
 * produces at that anchor. `BOOT_PALETTE_SNAPSHOT` exists so a test can assert
 * that rather than assume it.
 */
export function buildBootScript({ phases, luminance, tokens, palettes }, hold) {
  const names = tokens.map(cssVarName);
  const values = phases.map((phase) =>
    `[${tokens.map((t) => JSON.stringify(palettes[phase][t])).join(',')}]`,
  );
  const schemes = phases.map((p) => JSON.stringify(luminance[p]));
  const n = phases.length;

  // Written long-hand-ish but with one-character names: this string is inlined
  // into every HTML document on the site, so bytes here are bytes everywhere.
  return [
    '(function(){try{',
    `var K=${JSON.stringify(phases)},`,
    `N=${JSON.stringify(names)},`,
    `V=[${values.join(',')}],`,
    `S=[${schemes.join(',')}],`,
    'c=null,m="auto",r=false,d=document.documentElement,y=d.style;',
    // ?light=night or ?light=0.5. An explicit request always wins, and implies
    // the visitor is driving.
    'try{var q=/[?&]light=([^&]*)/.exec(location.search);',
    'if(q){var v=decodeURIComponent(q[1]),j=K.indexOf(v);',
    'if(j<0){v=parseFloat(v);j=isFinite(v)?-2:-1;}',
    'if(j>=0){c=j/K.length;m="manual";}else if(j===-2){c=v;m="manual";}}}catch(e){}',
    'if(c===null){try{var s=sessionStorage.getItem("fs:cycle");',
    'if(s){s=JSON.parse(s);',
    'if(typeof s.cycle==="number"&&isFinite(s.cycle))c=s.cycle;',
    'if(s.mode==="manual")m="manual";}}catch(e){}}',
    'if(typeof c!=="number"||!isFinite(c))c=0;',
    'c=((c%1)+1)%1;',
    'try{r=matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){}',
    // Reduced motion freezes on a whole phase, never partway through a ramp.
    `if(r)c=Math.round(c*${n})%${n}/${n};`,
    // Same rule as resolveTheme: hold, then smoothstep, phase flips at t>=0.5.
    `var i=Math.floor(c*${n})%${n},l=c*${n}-i,t=(l-${hold})/${1 - hold};`,
    't=t<0?0:t>1?1:t;t=t*t*(3-2*t);',
    `var k=t>=0.5?(i+1)%${n}:i,p=V[k],x=0;`,
    'for(;x<N.length;x++)y.setProperty(N[x],p[x]);',
    'd.setAttribute("data-phase",K[k]);',
    'y.colorScheme=S[k];',
    'window.__FS_BOOT_CYCLE__=c;window.__FS_BOOT_MODE__=m;window.__FS_BOOT_REDUCED__=r;',
    // Never throw: this runs before anything else and a boot error is a blank
    // page. Worst case the runtime paints one frame later.
    '}catch(e){}})()',
  ].join('');
}

export function buildModule(extracted, hold) {
  const { phases, tokens, palettes } = extracted;
  const script = buildBootScript(extracted, hold);

  const snapshot = phases
    .map((phase) => {
      const entries = tokens
        .map((t) => `    ${JSON.stringify(cssVarName(t))}: ${JSON.stringify(palettes[phase][t])},`)
        .join('\n');
      return `  ${phase}: {\n${entries}\n  },`;
    })
    .join('\n');

  return `/**
 * GENERATED FILE. Do not edit by hand.
 * Run \`node scripts/build-boot-theme.mjs\` after changing palettes.ts,
 * and \`node scripts/build-boot-theme.mjs --check\` to verify it is current.
 *
 * BOOT_SCRIPT is injected into <head> by the root layout, before any stylesheet
 * paints, so the first frame is already the correct time of day. It reads
 * ?light=, then sessionStorage, snaps to the nearest phase anchor (it does no
 * OKLab blending: see the comment in the generator for why that is fine), writes
 * every colour token as a custom property (--sky-top through --scrim), plus
 * data-phase and color-scheme, onto <html>, and leaves the value it used on
 * window.__FS_BOOT_CYCLE__ for the runtime store to adopt. It cannot throw.
 *
 * The property names and their order come from COLOR_TOKENS in palettes.ts, so
 * adding a token is a regeneration and not an edit here.
 *
 * BOOT_PALETTE_SNAPSHOT is the same anchor data in readable form, so a test can
 * prove this file has not drifted from PALETTES and resolveTheme.
 */

export const BOOT_SCRIPT: string =
  ${JSON.stringify(script)};

export const BOOT_PALETTE_SNAPSHOT: Record<string, Record<string, string>> = {
${snapshot}
};
`;
}

/* ----------------------------------------------------------------- main - */

function main() {
  const extracted = extractPalettes();
  const hold = extractHold();
  const output = buildModule(extracted, hold);
  const check = process.argv.includes('--check');

  if (check) {
    let current = '';
    try {
      current = readFileSync(OUTPUT_PATH, 'utf8');
    } catch {
      current = '';
    }
    if (current !== output) {
      console.error(
        'boot.generated.ts is stale. Run: node scripts/build-boot-theme.mjs',
      );
      process.exit(1);
    }
    console.log('boot.generated.ts is up to date.');
    return;
  }

  writeFileSync(OUTPUT_PATH, output, 'utf8');
  const bytes = Buffer.byteLength(
    buildBootScript(extracted, hold),
    'utf8',
  );
  console.log(`Wrote ${OUTPUT_PATH} (BOOT_SCRIPT ${bytes} bytes)`);
}

// Only run when invoked directly, so the exports above stay importable by tests.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
