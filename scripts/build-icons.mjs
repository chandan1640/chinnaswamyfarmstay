#!/usr/bin/env node
/**
 * Derives every icon the site serves from the one master mark, `public/logo.png`.
 *
 * WHAT IT WRITES
 *   src/app/apple-icon.png   180x180  iOS home screen, picked up by Next's
 *                                     file convention and linked automatically
 *   public/icons/icon-192.png         referenced by `app/manifest.ts`
 *   public/icons/icon-512.png         referenced by `app/manifest.ts`
 *
 * `src/app/icon.png` and `src/app/favicon.ico` are NOT written here. They were
 * committed before this script existed and are already the right sizes; they are
 * left alone rather than regenerated, because overwriting a hand-made favicon
 * with a machine downscale is a change nobody asked for.
 *
 * WHY 180 AND NOT A LADDER OF SIZES. iOS picks the single `apple-touch-icon` it
 * is given and scales it; 180x180 is the largest any current device asks for, so
 * one file covers all of them. The six-file ladders in older boilerplate are for
 * devices that are gone.
 *
 * WHY THEY ARE FLATTENED ONTO THE MARK'S OWN BACKGROUND. `logo.png` has a
 * transparent surround. iOS does not honour transparency in a home screen icon:
 * it composites onto black, which turns a tan badge into a tan badge in a black
 * box. So the alpha is filled with the badge's own background colour here, where
 * the choice is visible, rather than left to whichever OS is doing the drawing.
 *
 * Run with: node scripts/build-icons.mjs [--check]
 */

import { mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SOURCE = join(ROOT, 'public', 'logo.png');

/**
 * The badge's own field colour, sampled from `logo.png`. Also very close to
 * `PALETTES.dawn.paper`, which is the colour the page starts on, so an icon
 * sitting next to the site reads as the same object.
 */
const BACKGROUND = { r: 0xd9, g: 0xc7, b: 0xb0, alpha: 1 };

const TARGETS = [
  { out: join(ROOT, 'src', 'app', 'apple-icon.png'), size: 180 },
  { out: join(ROOT, 'public', 'icons', 'icon-192.png'), size: 192 },
  { out: join(ROOT, 'public', 'icons', 'icon-512.png'), size: 512 },
];

const checkOnly = process.argv.includes('--check');

async function check() {
  const problems = [];

  for (const { out, size } of TARGETS) {
    try {
      await stat(out);
    } catch {
      problems.push(`${out} does not exist. Run: npm run gen:icons`);
      continue;
    }
    const meta = await sharp(out).metadata();
    if (meta.width !== size || meta.height !== size) {
      problems.push(`${out} is ${meta.width}x${meta.height}, expected ${size}x${size}. Run: npm run gen:icons`);
    }
  }

  if (problems.length > 0) {
    console.error(`\nicons: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    console.error('');
    process.exit(1);
  }

  console.log(`icons: ${TARGETS.length} icon(s) present at the expected sizes`);
}

async function build() {
  try {
    await stat(SOURCE);
  } catch {
    console.error(`icons: master mark missing at ${SOURCE}`);
    process.exit(1);
  }

  for (const { out, size } of TARGETS) {
    await mkdir(dirname(out), { recursive: true });

    const buf = await sharp(SOURCE)
      .resize(size, size, { fit: 'contain', background: BACKGROUND })
      .flatten({ background: BACKGROUND })
      .png({ compressionLevel: 9 })
      .toBuffer();

    await writeFile(out, buf);
    console.log(`icons: ${out.replace(ROOT, '.')}  ${size}x${size}  ${Math.round(buf.length / 1024)}KB`);
  }

  console.log(`icons: wrote ${TARGETS.length} icon(s)`);
}

await (checkOnly ? check() : build());
