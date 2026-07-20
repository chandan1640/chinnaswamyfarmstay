/**
 * Pins the two files that are FORCED to duplicate palette values.
 *
 * Everything else in the project reads `PALETTES` at runtime. These two cannot:
 *
 *   `src/app/theme.css` declares the custom properties with `@property`, and the
 *   spec requires `initial-value` to be a literal parsed at stylesheet parse
 *   time. `var()` is not allowed there. So the dawn anchor is copied into the
 *   stylesheet by hand, and only a test can notice when someone edits one and
 *   not the other.
 *
 *   `src/lib/theme/boot.generated.ts` is codegen: an inline script that has to
 *   run in <head> before any module loads, so it cannot import anything.
 *
 * Dawn is the right anchor for the CSS floor because dawn is index 0 in PHASES,
 * which makes it what the server renders and what the boot script falls back to
 * when it finds no stored cycle. All three agreeing is what stops the first
 * paint flashing a different hour than the second.
 *
 * WHY THE BOOT CHECK SHELLS OUT INSTEAD OF REGEXING
 *
 * The generator already knows how to answer "is the committed output current":
 * `--check` regenerates from source and does an exact string compare. Re-deriving
 * that here would make this test a second implementation that can itself drift.
 * Running the real thing and asserting its exit code cannot drift.
 */

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { BOOT_PALETTE_SNAPSHOT, BOOT_SCRIPT } from '@/lib/theme/boot.generated';
import { formatColor, parseColor } from '@/lib/theme/color';
import { cycleForPhase, resolveTheme } from '@/lib/theme/cycle';
import { COLOR_TOKENS, PALETTES, PHASES, cssVarName } from '@/lib/theme/palettes';

const here = dirname(fileURLToPath(import.meta.url));
/** src/lib/theme -> src/lib -> src -> project root. */
const projectRoot = join(here, '..', '..', '..');
const THEME_CSS_PATH = join(projectRoot, 'src', 'app', 'theme.css');

const css = readFileSync(THEME_CSS_PATH, 'utf8');

/** Strips block comments so a commented-out declaration cannot satisfy a test. */
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '');

type PropertyRule = {
  name: string;
  syntax: string | null;
  inherits: string | null;
  initialValue: string | null;
};

/**
 * Minimal `@property` reader. Deliberately not a CSS parser: the rule body here
 * is three flat declarations with no nesting, and a real parser would be a
 * dependency and a second thing to be wrong.
 */
function readPropertyRules(source: string): Map<string, PropertyRule> {
  const rules = new Map<string, PropertyRule>();
  const pattern = /@property\s+(--[\w-]+)\s*\{([^}]*)\}/g;

  for (const match of stripComments(source).matchAll(pattern)) {
    const body = match[2];
    const field = (key: string) => {
      const m = new RegExp(`${key}\\s*:\\s*([^;]+);`, 'i').exec(body);
      return m ? m[1].trim() : null;
    };
    rules.set(match[1], {
      name: match[1],
      syntax: field('syntax'),
      inherits: field('inherits'),
      initialValue: field('initial-value'),
    });
  }

  return rules;
}

/**
 * Normalises a colour to a canonical string so comparisons are on VALUES.
 * `#FFF`, `#ffffff` and `rgb(255 255 255)` are the same colour, and a test that
 * failed on the difference would be noise.
 */
const canonical = (value: string) => formatColor(parseColor(value));

const rules = readPropertyRules(css);
const colorRules = new Map(
  [...rules].filter(([, rule]) => /^["']?<color>["']?$/.test(rule.syntax ?? '')),
);

describe('theme.css @property registration', () => {
  it('registers a colour property for every COLOR_TOKENS entry', () => {
    const missing = COLOR_TOKENS.map(cssVarName).filter((name) => !rules.has(name));
    expect(
      missing,
      `theme.css is missing @property blocks for: ${missing.join(', ')}. ` +
        'An unregistered custom property has no type and no initial value, so ' +
        'the first paint of an unstyled document resolves it to nothing.',
    ).toEqual([]);
  });

  it('registers them as <color>, inheriting', () => {
    for (const token of COLOR_TOKENS) {
      const name = cssVarName(token);
      const rule = rules.get(name);
      if (!rule) continue; // Already reported by the test above.
      expect(rule.syntax, `${name} syntax`).toMatch(/<color>/);
      // The rAF loop writes these on <html>. Without inheritance, every element
      // below the root would fall back to the initial value forever.
      expect(rule.inherits, `${name} inherits`).toBe('true');
    }
  });

  it('sets every initial-value to the dawn anchor', () => {
    const drift: string[] = [];

    for (const token of COLOR_TOKENS) {
      const name = cssVarName(token);
      const rule = rules.get(name);
      if (!rule) continue;

      const declared = rule.initialValue;
      if (declared === null) {
        drift.push(`${name}: no initial-value declared`);
        continue;
      }

      const expected = PALETTES.dawn[token];
      // Compared as parsed colours, not as strings, so a difference in case or
      // in notation is not a failure but a difference in colour always is.
      if (canonical(declared) !== canonical(expected)) {
        drift.push(
          `${name}: theme.css has ${declared} (${canonical(declared)}), ` +
            `PALETTES.dawn.${token} is ${expected} (${canonical(expected)})`,
        );
      }
    }

    expect(
      drift,
      'theme.css has drifted from the dawn anchor in palettes.ts. It is a hand ' +
        'copy because @property initial-value cannot be a var(). Update it:\n' +
        drift.join('\n'),
    ).toEqual([]);
  });

  it('registers no colour property that is not a palette token', () => {
    // Catches the other direction: a token renamed or removed in palettes.ts
    // leaves a stale block behind that no longer corresponds to anything, and a
    // stale block still supplies an initial value to anyone who reads the name.
    const known = new Set(COLOR_TOKENS.map(cssVarName));
    const orphans = [...colorRules.keys()].filter((name) => !known.has(name));
    expect(
      orphans,
      `theme.css registers colour properties with no token in palettes.ts: ` +
        `${orphans.join(', ')}`,
    ).toEqual([]);
  });
});

describe('theme.css transitions', () => {
  /*
   * THERE IS EXACTLY ONE INTERPOLATOR IN THIS SYSTEM and it is the
   * requestAnimationFrame loop in store.ts, which computes the OKLab blend and
   * writes the result to these properties every frame.
   *
   * Registering a custom property makes it animatable. So a non-zero transition
   * duration on any of them starts a SECOND interpolator on top of the first,
   * and the two do not average out: the CSS one is permanently aiming at where
   * the JS one was N milliseconds ago, so the visible palette trails the time
   * control by a fixed fraction of a phase, forever. Worse, the veil opacity is
   * written by the same loop but is not a registered custom property, so it does
   * not lag, and the veil desynchronises from the colour swap it exists to hide.
   *
   * Naming the properties with a 0ms duration is fine and is in fact the point:
   * it neutralises a `transition: all` inherited from anywhere up the tree.
   */
  const body = stripComments(css);

  it('declares no non-zero transition-duration', () => {
    const durations = [...body.matchAll(/transition-duration\s*:\s*([^;}]+)/gi)].map(
      (m) => m[1].trim(),
    );

    for (const duration of durations) {
      for (const time of duration.split(',')) {
        expect(
          time.trim(),
          `theme.css sets transition-duration: ${duration}. Any non-zero value ` +
            'here creates a second interpolator fighting the rAF loop in store.ts.',
        ).toMatch(/^0(m?s)?$/i);
      }
    }
  });

  it('declares no transition shorthand, which could smuggle a duration in', () => {
    // `transition: --ink 300ms` is the same bug wearing a different hat, and the
    // shorthand also resets transition-duration, so the explicit 0ms above would
    // not save it.
    const shorthand = /(^|[;{\s])transition\s*:/i.test(body);
    expect(
      shorthand,
      'theme.css uses the `transition` shorthand. Use transition-property plus ' +
        'an explicit transition-duration: 0ms so the duration cannot be smuggled in.',
    ).toBe(false);
  });
});

describe('boot.generated.ts', () => {
  it('is current with palettes.ts and cycle.ts', () => {
    // Shelling out to the generator's own --check rather than re-deriving the
    // expected output here: one implementation, so this test cannot drift from
    // the thing it is testing. process.execPath rather than "node" so it does
    // not depend on PATH.
    const result = spawnSync(
      process.execPath,
      [join(projectRoot, 'scripts', 'build-boot-theme.mjs'), '--check'],
      { cwd: projectRoot, encoding: 'utf8' },
    );

    expect(
      result.status,
      'boot.generated.ts is stale. Regenerate it with:\n' +
        '  node scripts/build-boot-theme.mjs\n\n' +
        `stdout: ${result.stdout ?? ''}\nstderr: ${result.stderr ?? ''}`,
    ).toBe(0);
  });

  it('paints exactly what resolveTheme resolves at each anchor', () => {
    /*
     * The --check above proves the file was regenerated from the current
     * palettes.ts. This proves something different and stronger: that the values
     * it regenerated to are the values the RUNTIME produces.
     *
     * The two can disagree without --check noticing, because the boot script is
     * a deliberate simplification of resolveTheme. It snaps to an anchor instead
     * of blending, and it uses each anchor's authored `accentText` instead of
     * re-running the contrast comparison that resolveTheme does. Both shortcuts
     * are only valid if the anchor values agree, which is what this asserts. A
     * disagreement shows up as a one frame colour flash on every page load.
     */
    for (const phase of PHASES) {
      const runtime = resolveTheme(cycleForPhase(phase)).palette;
      const booted = BOOT_PALETTE_SNAPSHOT[phase];
      expect(booted, `boot snapshot has no entry for ${phase}`).toBeDefined();

      for (const token of COLOR_TOKENS) {
        const name = cssVarName(token);
        expect(
          booted[name],
          `${phase}.${token}: boot paints ${name} = ${booted[name]}, ` +
            `resolveTheme resolves ${runtime[token]}`,
        ).toBe(runtime[token]);
      }
    }
  });

  it('writes the same custom property names the runtime store writes', () => {
    // The generator has its own copy of cssVarName, because a .mjs cannot import
    // a .ts. If the two ever disagree the boot script sets one set of properties
    // and the rAF loop sets another, and the page keeps its boot colours in the
    // dark while the real ones go unread.
    for (const token of COLOR_TOKENS) {
      const name = cssVarName(token);
      expect(
        BOOT_SCRIPT.includes(`"${name}"`),
        `BOOT_SCRIPT never writes ${name}, so the boot paint and the runtime ` +
          'disagree about what this token is called.',
      ).toBe(true);
    }
  });
});
