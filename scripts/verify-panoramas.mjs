#!/usr/bin/env node
/**
 * Asserts that every panorama file the site expects actually exists on disk.
 *
 * This runs in `prebuild`. The failure it exists to prevent is a node id being
 * added to `src/content/panoramas/index.ts` without anyone generating or
 * uploading its imagery: nothing in the type system connects a string id to a
 * file path, so the mistake survives typecheck, survives lint, and first shows
 * up as a black sphere in production.
 *
 * It cannot live under `src/lib`. Anything there is reachable from a client
 * bundle, where `node:fs` does not exist.
 *
 * Node ids are read out of `src/content/panoramas/index.ts` as text rather than
 * imported, for the same reason the generator parses `palettes.ts`: this is a
 * plain ESM script with no TypeScript loader.
 *
 * Reading source as text means tolerating how that source happens to be written,
 * and it is written by someone else. So the parse tries three shapes in order
 * (an `id:` field, a quoted record key, an entry in `PANO_ORDER`) and accepts
 * any quote style, rather than assuming one house formatting and reporting
 * "no nodes" the day somebody switches to double quotes. What it will not do is
 * guess: if the file is absent or yields nothing that looks like a node id, it
 * fails and names the path it wanted, because silently checking zero nodes is a
 * green build that proves nothing.
 *
 * Run with: node scripts/verify-panoramas.mjs
 */

import { readFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const PANO_TS = join(ROOT, 'src', 'content', 'panoramas', 'index.ts');
const PANO_DIR = join(ROOT, 'public', 'panoramas');

/** Must match `PHASES` in src/lib/theme/palettes.ts and in the generator. */
const PHASES = ['dawn', 'noon', 'dusk', 'night'];

/**
 * Node ids the generator produces.
 *
 * SOURCE OF TRUTH is `PANO_NODES` in src/content/panoramas/index.ts. This list
 * is quoted in error messages only, so that a failure tells whoever hit it what
 * the ids are meant to look like.
 */
const GENERATOR_NODE_IDS = [
  'grove-entry',
  'chinnaswamy-verandah',
  'chinnaswamy-courtyard',
  'old-path',
  'prakruthi-deck',
  'prakruthi-view',
];

/** A node id is lowercase, digits and hyphens. Anything else is not one. */
const ID_SHAPE = /^[a-z][a-z0-9-]*$/;

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Three ways of writing the same list, tried in order of how specific they are.
 *
 * `id:` is the intended shape. The record key is what `PANO_NODES` uses if the
 * entries ever stop repeating their own id. `PANO_ORDER` is a last resort: it is
 * a flat array of ids, so it is the easiest to match and the easiest to match
 * something else by accident, which is why it is last.
 */
const ID_PATTERNS = [
  { what: "id: '<node>' fields", re: /\bid:\s*['"`]([^'"`]+)['"`]/g, from: (src) => src },
  { what: 'quoted PANO_NODES keys', re: /^\s*['"`]([^'"`]+)['"`]\s*:\s*\{/gm, from: (src) => src },
  {
    what: 'the PANO_ORDER array',
    re: /['"`]([^'"`]+)['"`]/g,
    from: (src) => {
      const m = /PANO_ORDER[^=]*=\s*\[([\s\S]*?)\]/.exec(src);
      return m ? m[1] : '';
    },
  },
];

async function readNodeIds() {
  if (!(await exists(PANO_TS))) {
    throw new Error(
      `Cannot read node ids: ${PANO_TS} does not exist.\n` +
        `  This file is the source of truth for which panoramas the site expects.\n` +
        `  The generator currently produces: ${GENERATOR_NODE_IDS.join(', ')}`,
    );
  }

  const src = await readFile(PANO_TS, 'utf8');
  for (const pattern of ID_PATTERNS) {
    const ids = [...pattern.from(src).matchAll(pattern.re)]
      .map((m) => m[1])
      .filter((id) => ID_SHAPE.test(id));
    if (ids.length > 0) {
      return { ids: [...new Set(ids)], source: `src/content/panoramas/index.ts (${pattern.what})` };
    }
  }

  throw new Error(
    `No node ids found in ${PANO_TS}.\n` +
      `  Expected entries of the form "id: 'grove-entry'".\n` +
      `  The generator currently produces: ${GENERATOR_NODE_IDS.join(', ')}`,
  );
}

/** Every file a single node must ship, with the dimensions each one must have. */
function requiredFiles(id) {
  const files = [
    { rel: `${id}/default.webp`, w: 2048, h: 1024, sphere: true },
    { rel: `${id}/poster.jpg`, w: 32, h: 16, sphere: false },
    { rel: `${id}/still.webp`, w: 1600, h: 900, sphere: false },
  ];
  for (const phase of PHASES) {
    files.push({ rel: `${id}/${phase}.webp`, w: 2048, h: 1024, sphere: true });
  }
  return files;
}

async function main() {
  const { ids, source } = await readNodeIds();
  const problems = [];

  const checks = ids.flatMap(requiredFiles);
  for (const phase of PHASES) {
    checks.push({ rel: `_fallback/gradient-${phase}.webp`, w: 2048, h: 1024, sphere: true });
  }

  for (const check of checks) {
    const path = join(PANO_DIR, check.rel);
    if (!(await exists(path))) {
      problems.push(`missing: public/panoramas/${check.rel}`);
      continue;
    }

    let meta;
    try {
      meta = await sharp(path).metadata();
    } catch (err) {
      problems.push(`unreadable: public/panoramas/${check.rel} (${err.message})`);
      continue;
    }

    if (meta.width !== check.w || meta.height !== check.h) {
      problems.push(
        `wrong size: public/panoramas/${check.rel} is ${meta.width}x${meta.height}, expected ${check.w}x${check.h}`,
      );
    }
    // Restated separately from the exact size because 2:1 is the constraint that
    // actually matters to the viewer: any other ratio skews the mapped sphere.
    if (check.sphere && meta.width !== meta.height * 2) {
      problems.push(`not 2:1: public/panoramas/${check.rel} is ${meta.width}x${meta.height}`);
    }
  }

  if (problems.length) {
    process.stderr.write(`\nPanorama check failed (${problems.length} problem(s)), node ids from ${source}:\n`);
    for (const p of problems) process.stderr.write(`  ${p}\n`);
    process.stderr.write('\nRun: node scripts/generate-placeholder-panoramas.mjs\n\n');
    process.exit(1);
  }

  process.stdout.write(
    `Panoramas ok: ${ids.length} nodes, ${checks.length} files, ids from ${source}\n`,
  );
}

main().catch((err) => {
  process.stderr.write(`${err.stack || err}\n`);
  process.exit(1);
});
