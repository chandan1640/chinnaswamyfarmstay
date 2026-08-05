#!/usr/bin/env node
/**
 * Cuts the social share cards in `public/og/` from the listing photographs.
 *
 * WHAT IT IS FOR. `src/content/og.ts` names, per route, a source photograph and
 * the card path that the metadata will point at. Nothing in the type system
 * connects those two strings to files on disk, so a card can be referenced in
 * `og:image` and simply not exist: the build stays green, the page ships, and
 * the first person to find out is whoever shares the link and gets a blank
 * rectangle. This script writes the cards, and with `--check` asserts they are
 * present and the right size. `--check` runs in `prebuild`.
 *
 * WHY 1200x630 IS CUT HERE AND NOT LEFT TO THE PLATFORMS. See the header of
 * `src/content/og.ts`. Briefly: the sources are 4:3 and 3:2, every platform
 * crops to its own ratio on its own server, and they do not agree on the
 * window, so an uncropped source is a card nobody has seen.
 *
 * WHY THE CROP IS `centre` AND NOT sharp's `attention` STRATEGY. `attention`
 * picks the window by entropy, which sounds better and is unreviewable: it can
 * move when sharp's version moves, and the alt text in `og.ts` claims to
 * describe a specific frame. A fixed window means the alt text stays true and
 * the same commit always produces the same bytes. Only 270px comes off a
 * 1200x900 source and 170px off a 1200x800 one, and in every one of the five
 * the subject is central. If a future card needs a different window, give that
 * entry an explicit `position` rather than turning the heuristic on.
 *
 * It cannot live under `src/lib`: anything there is reachable from a client
 * bundle, where `node:fs` does not exist. And like `verify-panoramas.mjs` it
 * reads `og.ts` as text rather than importing it, because this is a plain ESM
 * script with no TypeScript loader available.
 *
 * Run with: node scripts/build-og-images.mjs [--check]
 */

import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const OG_TS = join(ROOT, 'src', 'content', 'og.ts');
const PUBLIC = join(ROOT, 'public');

/** Must match `OG_WIDTH`/`OG_HEIGHT` in src/content/og.ts. */
const WIDTH = 1200;
const HEIGHT = 630;

/**
 * JPEG, not WebP or AVIF. The card is decoded by a dozen different link
 * unfurlers, some of them old and some of them not browsers at all, and JPEG is
 * the one every single of them reads. Quality 82 with mozjpeg keeps each card
 * comfortably under the 300KB that the slowest of them will bother to fetch.
 */
const JPEG = { quality: 82, mozjpeg: true };

const checkOnly = process.argv.includes('--check');

/**
 * Pulls the `source` and `url` pairs out of `og.ts`.
 *
 * Same approach as `verify-panoramas.mjs`, and the same refusal: if the file is
 * missing or yields no cards, this fails and names the path it wanted. Silently
 * processing zero cards is a green run that proves nothing.
 */
async function readCards() {
  let src;
  try {
    src = await readFile(OG_TS, 'utf8');
  } catch {
    throw new Error(`Cannot read ${OG_TS}. This script exists to check that file's claims.`);
  }

  /* Tolerates either quote style and any whitespace, because the source is
   * formatted by somebody else and may be reformatted by a tool. */
  const entry = /source:\s*['"]([^'"]+)['"][\s\S]{0,400}?url:\s*['"]([^'"]+)['"]/g;
  const cards = [];
  for (const [, source, url] of src.matchAll(entry)) {
    /* OG_DEFAULT aliases a card already in the record; do not cut it twice. */
    if (!cards.some((c) => c.url === url)) cards.push({ source, url });
  }

  if (cards.length === 0) {
    throw new Error(`Found no source/url pairs in ${OG_TS}. Has OgCard changed shape?`);
  }
  return cards;
}

/** Absolute path under `public/` for a site-root path like `/og/home.jpg`. */
const underPublic = (sitePath) => join(PUBLIC, sitePath.replace(/^\//, ''));

async function check(cards) {
  const problems = [];

  for (const { url } of cards) {
    const file = underPublic(url);
    try {
      await stat(file);
    } catch {
      problems.push(`${url} does not exist. Run: npm run gen:og`);
      continue;
    }
    const { width, height } = await sharp(file).metadata();
    if (width !== WIDTH || height !== HEIGHT) {
      problems.push(`${url} is ${width}x${height}, expected ${WIDTH}x${HEIGHT}. Run: npm run gen:og`);
    }
  }

  if (problems.length > 0) {
    console.error(`\nog: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    console.error('');
    process.exit(1);
  }

  console.log(`og: ${cards.length} card(s) present at ${WIDTH}x${HEIGHT}`);
}

async function build(cards) {
  await mkdir(join(PUBLIC, 'og'), { recursive: true });

  for (const { source, url } of cards) {
    const from = underPublic(source);
    try {
      await stat(from);
    } catch {
      console.error(`og: source missing for ${url}: ${source}`);
      process.exit(1);
    }

    const out = await sharp(from)
      .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
      .jpeg(JPEG)
      .toBuffer();

    await writeFile(underPublic(url), out);
    console.log(`og: ${url}  ${Math.round(out.length / 1024)}KB  <- ${source}`);
  }

  console.log(`og: wrote ${cards.length} card(s)`);
}

const cards = await readCards();
await (checkOnly ? check(cards) : build(cards));
