#!/usr/bin/env node
/**
 * Asserts that every photograph the site claims to show exists, and that the
 * dimensions written beside it are the dimensions it actually has.
 *
 * This runs in `prebuild`, in the slot the panorama verifier used to occupy.
 * The failure it exists to prevent has changed shape: photographs are no longer
 * generated assets that might be missing, they are real files that get renamed,
 * re-exported or swapped for a better frame. Two things go wrong when that
 * happens, and neither shows up in a typecheck:
 *
 *   1. A `src` that no longer resolves. `next/image` renders a broken image and
 *      the build stays green.
 *   2. A `width`/`height` that no longer matches the file. This one is worse,
 *      because nothing looks broken: the browser reserves space in the declared
 *      ratio, the picture arrives in a different one, and the page reflows
 *      around it. That is a Cumulative Layout Shift regression that only shows
 *      up in field data weeks later.
 *
 * The site carried exactly that bug until this script existed. `PhotoGrid` hard
 * coded `width={1200} height={900}` for every photograph while the tree house
 * set is mostly 1200x800 and one entry was 1200x537.
 *
 * It cannot live under `src/lib`: anything there is reachable from a client
 * bundle, where `node:fs` does not exist. Like the other verifiers it reads the
 * content module as TEXT rather than importing it, because this is a plain ESM
 * script with no TypeScript loader available.
 *
 * Run with: node scripts/verify-photos.mjs
 */

import { readFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const PHOTOS_TS = join(ROOT, 'src', 'content', 'photos.ts');
const PUBLIC = join(ROOT, 'public');

/**
 * Pulls `{ src, width, height }` out of `photos.ts`.
 *
 * Tolerates either quote style and any field order between `src` and the two
 * numbers, because the file is formatted by somebody else and may be reformatted
 * by a tool. What it will not do is guess: if the file is missing or yields no
 * entries, it fails and names the path it wanted. Silently checking zero
 * photographs is a green run that proves nothing.
 */
async function readPhotos() {
  let source;
  try {
    source = await readFile(PHOTOS_TS, 'utf8');
  } catch {
    throw new Error(`Cannot read ${PHOTOS_TS}. This script exists to check that file's claims.`);
  }

  const entry =
    /src:\s*['"]([^'"]+)['"][\s\S]{0,400}?width:\s*(\d+)[\s\S]{0,200}?height:\s*(\d+)/g;

  const photos = [...source.matchAll(entry)].map(([, src, width, height]) => ({
    src,
    width: Number(width),
    height: Number(height),
  }));

  if (photos.length === 0) {
    throw new Error(`Found no photo entries in ${PHOTOS_TS}. Has the Photo type changed shape?`);
  }
  return photos;
}

const underPublic = (sitePath) => join(PUBLIC, sitePath.replace(/^\//, ''));

const photos = await readPhotos();
const problems = [];
const seen = new Set();

for (const { src, width, height } of photos) {
  if (seen.has(src)) {
    problems.push(`${src} is listed twice`);
    continue;
  }
  seen.add(src);

  const file = underPublic(src);
  try {
    await stat(file);
  } catch {
    problems.push(`${src} does not exist under public/`);
    continue;
  }

  const meta = await sharp(file).metadata();
  if (meta.width !== width || meta.height !== height) {
    problems.push(
      `${src} is ${meta.width}x${meta.height} on disk but declared ${width}x${height} in photos.ts`,
    );
  }
}

if (problems.length > 0) {
  console.error(`\nphotos: ${problems.length} problem(s)\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error('');
  process.exit(1);
}

console.log(`photos: ${photos.length} photograph(s) present, dimensions match`);
