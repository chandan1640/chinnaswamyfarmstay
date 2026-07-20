#!/usr/bin/env node
/**
 * Fails the build when a `var(--something)` refers to a custom property nothing
 * defines.
 *
 * WHY THIS EXISTS. Two whole features shipped broken because of exactly this,
 * and neither the type checker nor the linter could see it:
 *
 *   The hero set `font-family: var(--font-prose)`. No such property exists; the
 *   real one is `--font-display`. A `var()` with no fallback that names an
 *   undefined property makes the entire declaration invalid at computed-value
 *   time, so the declaration is dropped and the value silently inherits. The
 *   site's headline rendered in the body sans-serif instead of Fraunces, and it
 *   looked deliberate.
 *
 *   The panorama tour styled its navigation arrows with `var(--fs-accent)`, a
 *   token deleted in the palette rewrite. The arrows rendered with no fill and
 *   no border: an invisible hotspot on a photograph, which is a tour you cannot
 *   navigate.
 *
 * Stylelint would catch both, but only in `.css` files, and almost all of this
 * project's CSS lives in template literals inside `.tsx`. So this script reads
 * BOTH, which is the only reason it works.
 *
 * It is deliberately dumb: a regex over the source rather than a real CSS parse.
 * A custom property reference is unambiguous enough that this is reliable, and a
 * parser would have to understand Tailwind's at-rules to get here at all.
 *
 * Run with: node scripts/check-tokens.mjs
 */

import { readdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SRC = join(ROOT, 'src');

const SCANNED = new Set(['.css', '.ts', '.tsx']);

/**
 * Properties the browser or a framework provides, which no file in `src` will
 * ever be seen to define.
 */
const EXTERNAL = new Set([
  // Tailwind v4 emits these itself.
  '--tw-ring-color',
  '--tw-ring-shadow',
  '--tw-shadow',
  '--tw-blur',
  '--tw-translate-x',
  '--tw-translate-y',
  // Photo Sphere Viewer's own stylesheet.
  '--psv-loader-color',
  '--psv-navbar-height',
]);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (SCANNED.has(extname(entry.name))) out.push(full);
  }
  return out;
}

/**
 * Names defined anywhere: a real CSS declaration, a Tailwind `@theme` mapping,
 * a `next/font` variable option, or a JS object key used as an inline style.
 *
 * The last two are why this cannot just look for `--x:`. `next/font` declares
 * its variable in a call argument, and React inline styles define custom
 * properties as quoted object keys.
 */
function collectDefinitions(source) {
  const found = new Set();
  // `--x: value` in a stylesheet, a style attribute, or a template literal.
  for (const m of source.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) found.add(m[1]);
  // `variable: '--x'` from next/font, and `'--x': value` inline style objects.
  for (const m of source.matchAll(/['"](--[a-zA-Z0-9-]+)['"]/g)) found.add(m[1]);
  return found;
}

/** Every `var(--x)` reference, including those nested inside a fallback. */
function collectReferences(source) {
  const found = new Map();
  for (const m of source.matchAll(/var\(\s*(--[a-zA-Z0-9-]+)/g)) {
    const line = source.slice(0, m.index).split('\n').length;
    if (!found.has(m[1])) found.set(m[1], line);
  }
  return found;
}

const files = await walk(SRC);

const defined = new Set(EXTERNAL);
const referenced = new Map();

for (const file of files) {
  const source = await readFile(file, 'utf8');
  for (const name of collectDefinitions(source)) defined.add(name);
  for (const [name, line] of collectReferences(source)) {
    if (!referenced.has(name)) referenced.set(name, []);
    referenced.get(name).push(`${relative(ROOT, file)}:${line}`);
  }
}

const undefinedRefs = [...referenced.entries()]
  .filter(([name]) => !defined.has(name))
  .sort(([a], [b]) => a.localeCompare(b));

if (undefinedRefs.length === 0) {
  console.log(
    `Custom properties ok: ${referenced.size} referenced, all defined (${files.length} files).`,
  );
  process.exit(0);
}

console.error('Undefined custom properties.\n');
console.error(
  'A var() naming a property nothing defines makes the whole declaration\n' +
    'invalid, so the value is silently dropped and inherits instead. This is\n' +
    'invisible in review and in the type checker.\n',
);

for (const [name, sites] of undefinedRefs) {
  console.error(`  ${name}`);
  for (const site of sites.slice(0, 6)) console.error(`      ${site}`);
  if (sites.length > 6) console.error(`      ...and ${sites.length - 6} more`);
}

console.error(`\n${undefinedRefs.length} undefined custom propert${undefinedRefs.length === 1 ? 'y' : 'ies'}.`);
process.exit(1);
