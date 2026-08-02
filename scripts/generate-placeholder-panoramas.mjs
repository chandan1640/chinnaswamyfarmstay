#!/usr/bin/env node
/**
 * Generates the placeholder 360 imagery in `public/panoramas`.
 *
 * No photography of the property exists yet, but the viewer, the tour graph, the
 * phase cross-fade and the OG images all need real files of the right shape
 * today. This script draws them procedurally so the whole panorama track can be
 * built, reviewed and shipped before anyone drives out to the farm.
 *
 * Why it is written the way it is:
 *
 *   The pixels come from a *spherical field function*, `shade(dir)`, not from a
 *   2D drawing. Both outputs fall out of the same function: the equirectangular
 *   sphere map samples it on a yaw/elevation grid, and the flat `still.webp`
 *   samples it through a gnomonic (rectilinear) camera. That is why the still
 *   looks like a photograph taken at the node rather than like a stretched crop.
 *
 *   Every horizontal feature is built from sines of *integer* multiples of yaw.
 *   Their period therefore divides the width exactly, so column 0 and column
 *   width-1 are continuous and the wrap seam, the single most obvious tell of a
 *   fake panorama, does not exist.
 *
 *   Horizon sits at elevation zero, which lands exactly on the boundary between
 *   rows 511 and 512 of a 1024-tall image because rows are sampled at their
 *   centres. A horizon anywhere else reads as a tilted world.
 *
 *   All horizontal modulation is multiplied by a term that decays to zero at the
 *   poles, so the top and bottom rows are each near enough a flat colour and the
 *   poles do not pinch into a swirl.
 *
 *   Colours are extracted from `src/lib/theme/palettes.ts` by parsing it as text.
 *   This is an ESM script and cannot import TypeScript, and duplicating the
 *   values would let the imagery drift out of step with the site the first time
 *   somebody retunes a palette. Extraction fails loudly if the shape changes.
 *
 *   The mapping from tokens to scenery is literal rather than clever, because
 *   the token set was designed for exactly this picture. `skyTop`, `skyMid` and
 *   `skyBottom` are the site's three-stop sky gradient, so they become the
 *   zenith, the mid sky and the horizon band of the sphere in that order, and
 *   the sphere therefore carries the same light as the page behind it. The two
 *   translucent washes, `lightWarm` and `lightCool`, are composited over the
 *   land here the same way the site layers them over its backdrop, which is what
 *   keeps the ground reading as "lit by this hour" rather than as a fixed
 *   texture that has been dimmed.
 *
 *   The ground comes from BRAND, not from a phase token, because earth does not
 *   change colour with the hour: only the light falling on it does. So the three
 *   ground stops are constant hues (`paddy` near the horizon, `soil` mixed with
 *   `laterite` at your feet) and everything phase-dependent happens through one
 *   exposure scalar plus the two washes. Note that the token names are the brand
 *   palette's names, not a claim: these are abstract stand-ins and assert
 *   nothing about what actually grows on the property.
 *
 *   The burned-in label plate is `paper` under `ink`, the one pairing the
 *   contrast gate already guarantees.
 *
 *   Blending here is in linear light, not OKLab like `src/lib/theme/color.ts`.
 *   That is deliberate and is not an oversight: the theme engine blends *UI
 *   tokens*, where perceptual uniformity is what keeps contrast honest, whereas
 *   this file blends *light*, where the physically correct operation is a linear
 *   sum. A sky gradient mixed perceptually looks subtly wrong at the horizon.
 *
 * Run with: node scripts/generate-placeholder-panoramas.mjs
 */

import { mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const PALETTES_TS = join(ROOT, 'src', 'lib', 'theme', 'palettes.ts');
const OUT_ROOT = join(ROOT, 'public', 'panoramas');

const PHASES = ['dawn', 'noon', 'dusk', 'night'];

/**
 * The phase used for `default.webp` and `still.webp`.
 *
 * Dawn, because `getServerPhaseSnapshot()` in the theme store returns
 * `PHASES[0]`, which is dawn: the first server-rendered paint and the fallback
 * texture then agree, so a visitor on a slow connection never sees the light
 * jump.
 */
const DEFAULT_PHASE = 'dawn';

const EQUI_W = 2048;
const EQUI_H = 1024;
const STILL_W = 1600;
const STILL_H = 900;
const POSTER_W = 32;
const POSTER_H = 16;

/** Horizontal field of view of the flat still, in degrees. Close to a 20mm lens. */
const STILL_FOV_DEG = 100;

const DEG = Math.PI / 180;

// ---------------------------------------------------------------------------
// Palette extraction
// ---------------------------------------------------------------------------

/**
 * Only the tokens this script actually draws with, not the whole `ColorToken`
 * union. Listing exactly what is used means a token being renamed in
 * `palettes.ts` fails here loudly instead of quietly changing the pictures.
 */
const REQUIRED_TOKENS = [
  'skyTop',
  'skyMid',
  'skyBottom',
  'lightWarm',
  'lightCool',
  'ink',
  'paper',
  'paperRaised',
  'accentFill',
  'scrim',
];

/** Brand colours the scenery is built from. Constant across the four phases. */
const REQUIRED_BRAND = ['paddy', 'soil', 'laterite'];

/** Reads `key: 'value'` pairs out of one object literal body. */
function parseEntries(body) {
  const entries = {};
  for (const m of body.matchAll(/(\w+):\s*'([^']*)'/g)) entries[m[1]] = m[2];
  return entries;
}

/** Reads one `export const NAME ... = { ... };` object literal body. */
function readObjectLiteral(src, name, terminator) {
  const start = src.indexOf(`export const ${name}`);
  if (start < 0) {
    throw new Error(`Could not find "export const ${name}" in ${PALETTES_TS}`);
  }
  const block = new RegExp(`=\\s*\\{([\\s\\S]*?)\\n\\}${terminator}`).exec(src.slice(start));
  if (!block) {
    throw new Error(`Could not read the ${name} object literal in ${PALETTES_TS}`);
  }
  return block[1];
}

/**
 * Pulls `PALETTES`, `BRAND` and `LUMINANCE_CLASS` out of the TypeScript source
 * as text.
 *
 * Deliberately strict: a missing phase or token throws with the file path in the
 * message rather than silently generating grey panoramas nobody notices.
 *
 * The light/dark split comes from `LUMINANCE_CLASS` rather than from a key on
 * the palette itself. `PaletteSpec` declares `colorScheme`, but the exported
 * `PALETTES` literals do not carry it, and `LUMINANCE_CLASS` is the thing the
 * theme engine actually branches on.
 */
async function readTheme() {
  const src = await readFile(PALETTES_TS, 'utf8');

  const luminance = parseEntries(readObjectLiteral(src, 'LUMINANCE_CLASS', ';'));

  const brand = parseEntries(readObjectLiteral(src, 'BRAND', ' as const;'));
  for (const key of REQUIRED_BRAND) {
    if (!brand[key]) throw new Error(`BRAND is missing "${key}" in ${PALETTES_TS}`);
  }

  const start = src.indexOf('export const PALETTES');
  if (start < 0) {
    throw new Error(`Could not find "export const PALETTES" in ${PALETTES_TS}`);
  }
  const body = src.slice(start);

  const palettes = {};
  for (const phase of PHASES) {
    const block = new RegExp(`\\n  ${phase}: \\{([\\s\\S]*?)\\n  \\},`).exec(body);
    if (!block) {
      throw new Error(
        `Palette "${phase}" not found in ${PALETTES_TS}. This script's PHASES must match the exported PHASES tuple.`,
      );
    }
    const entries = parseEntries(block[1]);
    for (const token of REQUIRED_TOKENS) {
      if (!entries[token]) {
        throw new Error(`Palette "${phase}" is missing "${token}" in ${PALETTES_TS}`);
      }
    }
    if (luminance[phase] !== 'light' && luminance[phase] !== 'dark') {
      throw new Error(`LUMINANCE_CLASS has no light/dark entry for "${phase}" in ${PALETTES_TS}`);
    }
    palettes[phase] = { ...entries, colorScheme: luminance[phase] };
  }
  return { palettes, brand };
}

// ---------------------------------------------------------------------------
// Colour helpers. Working space is linear-light RGB as a plain [r, g, b] array.
// ---------------------------------------------------------------------------

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const srgbToLinear = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const linearToSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

/** Parses the two authored forms in palettes.ts: `#rrggbb` and `rgba(...)`. */
function parseColor(input) {
  const s = input.trim();
  if (s.startsWith('#')) {
    let hex = s.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length !== 6 && hex.length !== 8) throw new Error(`Bad hex: ${input}`);
    return {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
      a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
    };
  }
  const m = s.match(/^rgba?\(([^)]+)\)$/i);
  if (!m) throw new Error(`Bad colour: ${input}`);
  const parts = m[1].split(/[,\s/]+/).filter(Boolean);
  return {
    r: Number(parts[0]) / 255,
    g: Number(parts[1]) / 255,
    b: Number(parts[2]) / 255,
    a: parts[3] === undefined ? 1 : Number(parts[3]),
  };
}

/** Palette string to linear-light triple. Alpha, if any, is dropped. */
function lin(color) {
  const { r, g, b } = parseColor(color);
  return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
}

/**
 * Palette string to `{ rgb, a }`, for the two `rgba(...)` light washes.
 *
 * `lightWarm` and `lightCool` are the only tokens whose alpha carries meaning:
 * the site paints them as translucent layers over the sky, and their opacity is
 * how much of the hour's light reaches a surface.
 */
function linA(color) {
  const { r, g, b, a } = parseColor(color);
  return { rgb: [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)], a };
}

/**
 * Adds a translucent wash to an opaque linear colour as light, not as paint.
 *
 * The site composites these two tokens source-over, because there they sit on
 * top of a bright sky. Doing the same over dark ground washes it out to grey:
 * at night `lightCool` is four times brighter than the earth underneath it, so a
 * source-over blend pulls the whole nadir up to the wash's own colour and the
 * night looks foggy. Adding it keeps the earth's hue and lets the hour tint it,
 * which is what the wash is for. WASH_GAIN is the one taste constant in the
 * file: enough tint to read, not enough to lift the black point.
 */
const WASH_GAIN = 0.3;

function addWash(base, wash) {
  const k = wash.a * WASH_GAIN;
  return [base[0] + wash.rgb[0] * k, base[1] + wash.rgb[1] * k, base[2] + wash.rgb[2] * k];
}

/** Relative luminance of an already-linear triple. */
const lumLin = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** Palette string to opaque `#rrggbb`, for handing back to SVG. */
function hexOf(color) {
  const { r, g, b } = parseColor(color);
  const to255 = (v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0');
  return `#${to255(r)}${to255(g)}${to255(b)}`;
}

/** WCAG relative luminance of a palette string, for picking a readable ink. */
function luminanceOf(color) {
  const { r, g, b } = parseColor(color);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

const smoothstep = (x) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

/** Deterministic scalar hash, used for star placement and for dither. */
function hash2(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Seeded PRNG so re-running the script produces byte-identical output. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A band-limited periodic profile made of integer harmonics.
 *
 * Integer `k` is the entire seam guarantee: sin(k * yaw + p) has period 2*pi/k,
 * which divides the full turn exactly, so the profile is continuous where the
 * image wraps. Amplitudes are normalised so the result stays inside [-1, 1].
 */
function harmonicProfile(rng, ks, falloff = 1) {
  const terms = ks.map((k) => ({ k, amp: 1 / Math.pow(k, falloff), phase: rng() * Math.PI * 2 }));
  const total = terms.reduce((sum, t) => sum + t.amp, 0);
  for (const t of terms) t.amp /= total;
  return (yaw) => {
    let sum = 0;
    for (const t of terms) sum += t.amp * Math.sin(t.k * yaw + t.phase);
    return sum;
  };
}

// ---------------------------------------------------------------------------
// Per-phase colour scheme, derived entirely from the palettes
// ---------------------------------------------------------------------------

/**
 * Sun (or moon) elevation per phase, in degrees.
 *
 * Dawn and dusk sit just above the treeline, which is what puts the disc behind
 * the silhouettes and gives those two phases their long low light. Night is the
 * moon, high enough to be in frame from any node.
 */
const SUN_ELEVATION_DEG = { dawn: 8, noon: 63, dusk: 6, night: 38 };

/**
 * Amber in the windows, per phase.
 *
 * Night obviously. Dusk too, at lower strength: the palette's own note for that
 * phase is "lamps come on along the verandah", and a lit window against a
 * jaggery sky is the single cheapest way to make dusk look like dusk rather than
 * like a warm noon. Dawn and noon get nothing, because a lamp burning in
 * daylight reads as a rendering bug.
 */
const LAMP_STRENGTH = { dawn: 0, noon: 0, dusk: 0.9, night: 1.6 };

function buildPhaseColors(spec, brand, phase) {
  const light = spec.colorScheme === 'light';

  // The site's three sky stops become the sphere's three sky stops, in the same
  // order. Nothing is invented here and nothing needs tuning per phase: the
  // gradient that is correct behind the page is correct behind the world.
  const skyHigh = lin(spec.skyTop);
  const skyMid = lin(spec.skyMid);
  const skyLow = lin(spec.skyBottom);

  const warm = linA(spec.lightWarm);
  const cool = linA(spec.lightCool);
  const wash = (c) => addWash(addWash(c, warm), cool);

  // One scalar carries the whole day/night difference on the ground. It is read
  // off the sky's own luminance rather than hard-coded per phase, so retuning a
  // palette moves the light on the land with it. The floor of 0.18 is what stops
  // night collapsing to a black band with a visible horizon edge.
  const exposure = 0.18 + 0.9 * ((lumLin(skyHigh) + lumLin(skyMid) + lumLin(skyLow)) / 3);

  const paddy = lin(brand.paddy);
  const earth = mix(lin(brand.soil), lin(brand.laterite), 0.45);

  // Three ground stops, mirroring the three sky stops: planting out toward the
  // horizon, bare ground at your feet, and aerial haze pulling the far band
  // toward whatever colour the horizon sky happens to be this hour.
  const groundNadir = wash(scale(earth, exposure));
  const groundMid = wash(scale(mix(paddy, earth, 0.35), exposure));
  const groundFar = mix(wash(scale(paddy, exposure)), skyLow, light ? 0.42 : 0.3);

  const tree = scale(mix(paddy, lin(brand.soil), 0.6), exposure * 0.55);
  // Ridges sit behind the canopy, so they take more of the horizon haze. That
  // aerial perspective is the only cue separating the two silhouette bands.
  const hill = mix(tree, skyLow, light ? 0.58 : 0.46);
  // Warmer and darker than the canopy: a tiled roof, not another tree.
  const roof = scale(mix(lin(brand.soil), lin(brand.laterite), 0.55), exposure * 0.5);

  return {
    light,
    skyLow,
    skyMid,
    skyHigh,
    groundNadir,
    groundMid,
    groundFar,
    tree,
    hill,
    roof,
    /** Lit windows. Zero in the two daylight phases, which switches them off. */
    window: scale(lin(spec.accentFill), LAMP_STRENGTH[phase]),
    // The disc and its halo: the horizon stop pushed toward white, so it is warm
    // at dawn and dusk, pale at noon, and cool for the night moon, for free.
    sun: scale(mix(skyLow, [1, 1, 1], light ? 0.6 : 0.85), light ? 1.25 : 1.0),
    haloStrength: light ? 0.5 : 0.28,
    haloSigma: (light ? 20 : 11) * DEG,
    // Only actual night. Dusk is light-classed and its sky is still lit, and
    // stars over a jaggery-coloured dusk read as sensor noise.
    stars: phase === 'night',
  };
}

// ---------------------------------------------------------------------------
// The six nodes
// ---------------------------------------------------------------------------

/**
 * Node ids are the contract with `src/content/panoramas/index.ts` and with the
 * directory names under `public/panoramas`. All three must stay identical.
 *
 * `sunYaw` differs per node so that six otherwise similar placeholders are
 * instantly distinguishable while wiring the tour graph, and `heroYaw` is the
 * direction the flat still is shot in: the reason the node exists.
 *
 * `treeDeg` and `hillDeg` are [base, variation] in degrees of elevation. The
 * tree house nodes get a low treeline and tall ridges. That was drawn when the
 * house was believed to sit on higher ground with a view over the canopy, which
 * nothing confirms: its listing mentions a balcony and a terrace and says
 * nothing about an outlook. These are placeholders for a house nobody here has
 * seen, and the shapes carry no more weight than that.
 *
 * `roofs` are gabled silhouettes: `[yaw, halfWidthDeg, bodyDeg, gableDeg]`. They
 * carry the geography of the place, which is the part that actually needs
 * checking by eye. Grove entry sees both roofs at once, the verandah sees one
 * roof filling half the sky, and the tree house view sees a single roof below.
 */
const NODES = [
  {
    // The man-made pond. Open water, low bank, both roofs distant on the rise.
    id: 'pond',
    seed: 101,
    sunYaw: 0.55,
    heroYaw: 0.0,
    treeDeg: [3.6, 1.6],
    hillDeg: [5.0, 2.0],
    roofs: [
      [-0.42, 7, 2.6, 3.0],
      [0.68, 6, 2.3, 2.7],
    ],
  },
  {
    // Outside the tank house. The one shot where the stone wall and the
    // Mangalore-tiled roof read together, so the roof takes real width.
    id: 'tank-outside',
    seed: 202,
    sunYaw: 2.1,
    heroYaw: 1.55,
    treeDeg: [3.2, 1.4],
    hillDeg: [4.8, 1.6],
    roofs: [[1.55, 24, 6.0, 8.0]],
  },
  {
    // Standing inside the old tank. Walls close on every side, sky reduced to
    // the opening overhead, so the roofs are wide and high and the hills barely
    // clear them.
    id: 'tank-inside',
    seed: 303,
    sunYaw: -2.6,
    heroYaw: 2.95,
    treeDeg: [5.5, 2.0],
    hillDeg: [3.6, 1.2],
    roofs: [
      [2.95, 30, 7.5, 6.0],
      [-0.5, 28, 7.0, 5.5],
    ],
  },
  {
    // The infinity pool. The edge is the point, so the treeline drops away and
    // the far ridge carries the horizon.
    id: 'pool',
    seed: 404,
    sunYaw: 1.2,
    heroYaw: -1.9,
    treeDeg: [2.2, 1.1],
    hillDeg: [7.0, 2.2],
    roofs: [[-1.0, 9, 3.4, 3.0]],
  },
  {
    // The approach to the second house, still under trees, roof coming into view.
    id: 'tree-house-approach',
    seed: 505,
    sunYaw: -0.9,
    heroYaw: -0.55,
    treeDeg: [4.4, 2.0],
    hillDeg: [8.0, 2.4],
    roofs: [[2.6, 18, 4.6, 6.0]],
  },
  {
    // The payoff. Lowest treeline and tallest ridges on the property: this node
    // exists for the distance, and the one roof in it sits far below.
    id: 'tree-house-view',
    seed: 606,
    sunYaw: 2.9,
    heroYaw: 2.35,
    treeDeg: [1.4, 0.9],
    hillDeg: [10.0, 3.0],
    roofs: [[-2.2, 5, 1.7, 1.9]],
  },
];

/** The `_fallback/gradient-<phase>.webp` set: sky and ground only, no landmarks. */
const FALLBACK_NODE = {
  id: '_fallback',
  seed: 1,
  sunYaw: 0,
  heroYaw: 0,
  treeDeg: [0, 0],
  hillDeg: [0, 0],
  plain: true,
};

/** Builds the yaw-dependent terrain profiles for one node. */
function buildTerrain(node) {
  const rng = mulberry32(node.seed);
  return {
    // Low harmonics: distant ridges. High harmonics with a shallow falloff:
    // individual tree crowns, which need the fine detail to read as a canopy.
    hill: harmonicProfile(rng, [1, 2, 3, 5]),
    tree: harmonicProfile(rng, [3, 5, 8, 13, 21, 34, 55], 0.5),
    cloud: harmonicProfile(rng, [1, 2, 3, 5, 8]),
    ground: harmonicProfile(rng, [2, 3, 5, 7, 11]),
  };
}

// ---------------------------------------------------------------------------
// The spherical field function
// ---------------------------------------------------------------------------

/**
 * Writes a three-stop gradient sample into `out`, in place.
 *
 * `s` runs 0 at stop `a` to 1 at stop `c`, with `b` at the midpoint. Each half
 * is smoothstepped separately, which is what keeps the derivative zero at the
 * join: a plain linear pair would leave a slope break at the middle stop and
 * that shows up as a Mach band across a 1024 row sky.
 */
function stops3(out, a, b, c, s) {
  if (s < 0.5) {
    const u = smoothstep(s * 2);
    out[0] = a[0] + (b[0] - a[0]) * u;
    out[1] = a[1] + (b[1] - a[1]) * u;
    out[2] = a[2] + (b[2] - a[2]) * u;
  } else {
    const u = smoothstep(s * 2 - 1);
    out[0] = b[0] + (c[0] - b[0]) * u;
    out[1] = b[1] + (c[1] - b[1]) * u;
    out[2] = b[2] + (c[2] - b[2]) * u;
  }
}

/**
 * Colour of the sphere in direction (yaw, elev), as linear-light RGB.
 *
 * `out` is written in place so the render loops allocate nothing per pixel.
 */
function shade(out, ctx, yaw, elev, sinE, cosE) {
  const { colors, terrain, node, sunYaw, sinSun, cosSun } = ctx;

  // Angle to the light source. Computed from the cosine so the common case,
  // "am I inside the disc", needs no inverse trig.
  const cosAng = cosE * cosSun * Math.cos(yaw - sunYaw) + sinE * sinSun;

  if (elev >= 0) {
    // ---- sky -------------------------------------------------------------
    const t = elev / (Math.PI / 2); // 0 at horizon, 1 at zenith
    // The 0.55 exponent compresses the gradient toward the horizon, where the
    // interesting colour is. skyBottom, skyMid, skyTop, bottom to top.
    stops3(out, colors.skyLow, colors.skyMid, colors.skyHigh, smoothstep(Math.pow(t, 0.55)));

    if (!node.plain) {
      // Haze banding. The (1 - t)^2.2 term is what flattens the zenith row.
      const haze = terrain.cloud(yaw) * 0.09 * Math.pow(1 - t, 2.2);
      out[0] *= 1 + haze;
      out[1] *= 1 + haze;
      out[2] *= 1 + haze;

      // Halo, then the disc itself. Drawn before the terrain so a low sun is
      // correctly occluded by the ridge line.
      const ang = Math.acos(cosAng < -1 ? -1 : cosAng > 1 ? 1 : cosAng);
      const halo = Math.exp(-((ang / colors.haloSigma) ** 2)) * colors.haloStrength;
      out[0] += colors.sun[0] * halo;
      out[1] += colors.sun[1] * halo;
      out[2] += colors.sun[2] * halo;

      const disc = 1 - smoothstep((ang - 2.2 * DEG) / (0.9 * DEG));
      if (disc > 0) {
        out[0] += (colors.sun[0] - out[0]) * disc;
        out[1] += (colors.sun[1] - out[1]) * disc;
        out[2] += (colors.sun[2] - out[2]) * disc;
      }

      if (colors.stars) addStar(out, colors, yaw, elev);

      // Ridges behind, treeline in front. Both hug the horizon, so the visible
      // sky-to-ground boundary is still exactly elevation zero.
      const hillH = (node.hillDeg[0] + node.hillDeg[1] * terrain.hill(yaw)) * DEG;
      const hillA = 1 - smoothstep((elev - hillH) / (0.7 * DEG));
      if (hillA > 0) {
        out[0] += (colors.hill[0] - out[0]) * hillA;
        out[1] += (colors.hill[1] - out[1]) * hillA;
        out[2] += (colors.hill[2] - out[2]) * hillA;
      }
      const treeH = (node.treeDeg[0] + node.treeDeg[1] * terrain.tree(yaw)) * DEG;
      const treeA = 1 - smoothstep((elev - treeH) / (0.45 * DEG));
      if (treeA > 0) {
        out[0] += (colors.tree[0] - out[0]) * treeA;
        out[1] += (colors.tree[1] - out[1]) * treeA;
        out[2] += (colors.tree[2] - out[2]) * treeA;
      }

      if (node.roofs) addRoofs(out, colors, node, yaw, elev);
    }
    return;
  }

  // ---- ground ------------------------------------------------------------
  const d = -elev / (Math.PI / 2); // 0 at horizon, 1 straight down
  // Same three-stop shape as the sky, inverted: hazed planting at the horizon,
  // bare ground at the nadir. The square root spends most of the image on the
  // near ground, which is what a camera at 1.5m actually sees.
  stops3(out, colors.groundFar, colors.groundMid, colors.groundNadir, smoothstep(Math.pow(d, 0.5)));

  if (!node.plain) {
    // Fades to nothing at the nadir, which keeps the bottom pole flat.
    const tex = terrain.ground(yaw) * 0.13 * Math.pow(1 - d, 1.8);
    out[0] *= 1 + tex;
    out[1] *= 1 + tex;
    out[2] *= 1 + tex;

    // Light pooling on the ground under the sun's azimuth.
    const pool = Math.max(0, cosAng) ** 3 * 0.16 * Math.pow(1 - d, 2);
    out[0] += colors.sun[0] * pool;
    out[1] += colors.sun[1] * pool;
    out[2] += colors.sun[2] * pool;
  }
}

/** Shortest signed angle from `b` to `a`, wrapped into [-pi, pi]. */
function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Gabled roof silhouettes: a rectangular body with a triangular roof on top.
 *
 * Kept as pure silhouette rather than a shaded building. A flat mass against the
 * sky is what a house actually looks like from across a field at these four
 * times of day, and it makes no promises about a building nobody has photographed.
 */
function addRoofs(out, colors, node, yaw, elev) {
  for (const [rYaw, halfDeg, bodyDeg, gableDeg] of node.roofs) {
    const dy = angleDelta(yaw, rYaw);
    const half = halfDeg * DEG;
    const across = Math.abs(dy) / half;
    if (across > 1.2) continue;

    const h = (bodyDeg + gableDeg * Math.max(0, 1 - across)) * DEG;
    const a =
      (1 - smoothstep((elev - h) / (0.25 * DEG))) *
      (1 - smoothstep((Math.abs(dy) - half) / (0.25 * DEG)));
    if (a <= 0) continue;

    out[0] += (colors.roof[0] - out[0]) * a;
    out[1] += (colors.roof[1] - out[1]) * a;
    out[2] += (colors.roof[2] - out[2]) * a;

    // Lit windows in the dark phases. A regular grid in angle, which is close
    // enough to a regular grid on a facade at this distance.
    if (colors.window[0] > 0 && elev < bodyDeg * DEG * 0.8) {
      const cx = Math.floor((dy / DEG) / 2.4);
      const cy = Math.floor((elev / DEG) / 1.5);
      if (hash2(cx + 97, cy + 13) > 0.55) {
        const fx = 1 - smoothstep(Math.abs(((dy / DEG) / 2.4 - cx) * 2 - 1) * 1.9);
        const fy = 1 - smoothstep(Math.abs(((elev / DEG) / 1.5 - cy) * 2 - 1) * 1.9);
        const lit = fx * fy * a * 0.85;
        out[0] += (colors.window[0] - out[0]) * lit;
        out[1] += (colors.window[1] - out[1]) * lit;
        out[2] += (colors.window[2] - out[2]) * lit;
      }
    }
  }
}

// Star grid. The yaw division is an integer over a full turn, so the star field
// wraps as cleanly as everything else.
const STAR_YAW_CELLS = 1800;
const STAR_ELEV_CELLS = 450;
const STAR_SIGMA = 0.0013;

function addStar(out, colors, yaw, elev) {
  // Sparse near the horizon (haze) and near the zenith (keeps the pole flat).
  const fade = smoothstep((elev - 4 * DEG) / (16 * DEG)) * (1 - smoothstep((elev - 74 * DEG) / (14 * DEG)));
  if (fade <= 0) return;

  const u = (yaw / (Math.PI * 2) + 0.5) * STAR_YAW_CELLS;
  const v = (elev / Math.PI + 0.5) * STAR_ELEV_CELLS;
  const ci = Math.floor(u);
  const cj = Math.floor(v);
  const r = hash2(ci, cj);
  if (r < 0.9975) return;

  const cYaw = ((ci + 0.5) / STAR_YAW_CELLS - 0.5) * Math.PI * 2;
  const cElev = ((cj + 0.5) / STAR_ELEV_CELLS - 0.5) * Math.PI;
  const dy = (yaw - cYaw) * Math.cos(elev);
  const de = elev - cElev;
  const bright = Math.exp(-((dy * dy + de * de) / (STAR_SIGMA * STAR_SIGMA))) * fade * (0.4 + 4 * (r - 0.9975) * 100);

  out[0] += colors.sun[0] * bright;
  out[1] += colors.sun[1] * bright;
  out[2] += colors.sun[2] * bright;
}

// ---------------------------------------------------------------------------
// Renderers
// ---------------------------------------------------------------------------

function makeContext(node, phase, theme) {
  const colors = buildPhaseColors(theme.palettes[phase], theme.brand, phase);
  const sunElev = SUN_ELEVATION_DEG[phase] * DEG;
  return {
    node,
    colors,
    terrain: buildTerrain(node),
    sunYaw: node.sunYaw,
    sinSun: Math.sin(sunElev),
    cosSun: Math.cos(sunElev),
  };
}

/** Writes a linear triple to a byte buffer with a touch of dither. */
function writePixel(buf, o, rgb, x, y) {
  // One quantisation step of ordered-ish noise. Smooth gradients across 1024
  // rows would otherwise band visibly once WebP has had its way with them.
  // The trailing 0.5 is the rounding: writing to a Buffer truncates.
  const n = (hash2(x, y) - 0.5) * 1.1;
  buf[o] = clamp01(linearToSrgb(clamp01(rgb[0])) + n / 255) * 255 + 0.5;
  buf[o + 1] = clamp01(linearToSrgb(clamp01(rgb[1])) + n / 255) * 255 + 0.5;
  buf[o + 2] = clamp01(linearToSrgb(clamp01(rgb[2])) + n / 255) * 255 + 0.5;
}

function renderEquirect(ctx, width, height) {
  const buf = Buffer.allocUnsafe(width * height * 3);
  const rgb = [0, 0, 0];

  // Column and row tables: the trig for a pixel's direction depends only on its
  // x or its y, so it is computed width + height times rather than width * height.
  const yaws = new Float64Array(width);
  for (let x = 0; x < width; x++) yaws[x] = ((x + 0.5) / width - 0.5) * Math.PI * 2;

  const elevs = new Float64Array(height);
  const sinE = new Float64Array(height);
  const cosE = new Float64Array(height);
  for (let y = 0; y < height; y++) {
    // Row centres, so elevation 0 falls exactly on the midpoint boundary.
    elevs[y] = (0.5 - (y + 0.5) / height) * Math.PI;
    sinE[y] = Math.sin(elevs[y]);
    cosE[y] = Math.cos(elevs[y]);
  }

  let o = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++, o += 3) {
      shade(rgb, ctx, yaws[x], elevs[y], sinE[y], cosE[y]);
      writePixel(buf, o, rgb, x, y);
    }
  }
  return buf;
}

/**
 * Flat rectilinear view down the node's hero yaw, level with the horizon.
 *
 * A straight crop of the equirect would carry the projection's vertical stretch
 * into what is meant to read as an ordinary photograph, so the still gets a real
 * gnomonic camera instead. Same field function, different sampling.
 */
function renderStill(ctx, width, height) {
  const buf = Buffer.allocUnsafe(width * height * 3);
  const rgb = [0, 0, 0];
  const f = width / 2 / Math.tan((STILL_FOV_DEG * DEG) / 2);
  const heroYaw = ctx.node.heroYaw;

  let o = 0;
  for (let j = 0; j < height; j++) {
    const Y = j + 0.5 - height / 2;
    for (let i = 0; i < width; i++, o += 3) {
      const X = i + 0.5 - width / 2;
      const len = Math.sqrt(X * X + Y * Y + f * f);
      const elev = Math.asin(-Y / len);
      const yaw = heroYaw + Math.atan2(X, f);
      shade(rgb, ctx, yaw, elev, Math.sin(elev), Math.cos(elev));
      writePixel(buf, o, rgb, i, j);
    }
  }
  return buf;
}

// ---------------------------------------------------------------------------
// Burned-in label
// ---------------------------------------------------------------------------

/**
 * The node id, rendered near the horizon.
 *
 * Without it every placeholder looks like every other placeholder from inside
 * the viewer, and the tour graph is impossible to check by eye. It is also an
 * unmissable signal that this is not real photography.
 *
 * SVG is used only for the text. The gradient itself is written as raw bytes:
 * rasterising a 2048x1024 SVG gradient is slow and gains nothing, whereas text
 * is the one thing SVG is genuinely the right tool for here.
 */
function labelSvg({ width, height, id, phase, spec, anchors, sizePx }) {
  const scrim = parseColor(spec.scrim);
  const scrimHex = hexOf(spec.scrim);
  const font = 'Segoe UI, Noto Sans, DejaVu Sans, Arial, sans-serif';

  // All four scrims are near-black, so the phase's own `ink` token is the wrong
  // ink three times out of four: on the light phases it is a dark brown that
  // disappears into the plate. Pick whichever of the phase's ink and papers
  // actually contrasts against the scrim instead of assuming.
  const plate = luminanceOf(spec.scrim);
  const ink = [spec.ink, spec.paper, spec.paperRaised].reduce((best, c) =>
    Math.abs(luminanceOf(c) - plate) > Math.abs(luminanceOf(best) - plate) ? c : best,
  );
  const title = hexOf(ink);

  const subSize = Math.round(sizePx * 0.5);
  const plateW = Math.round(Math.max(id.length * sizePx * 0.66, 260));
  const plateH = Math.round(sizePx * 2.5);
  const top = Math.round(height / 2 + sizePx * 0.9);

  const blocks = anchors
    .map((a) => {
      const cx = Math.round(width * a);
      return `
    <rect x="${cx - plateW / 2}" y="${top}" width="${plateW}" height="${plateH}" rx="${Math.round(sizePx * 0.3)}"
          fill="${scrimHex}" fill-opacity="${scrim.a.toFixed(3)}"/>
    <text x="${cx}" y="${top + sizePx * 1.15}" text-anchor="middle" font-family="${font}"
          font-size="${sizePx}" letter-spacing="${(sizePx * 0.04).toFixed(2)}" fill="${title}">${id}</text>
    <text x="${cx}" y="${top + sizePx * 1.95}" text-anchor="middle" font-family="${font}"
          font-size="${subSize}" letter-spacing="${(subSize * 0.12).toFixed(2)}" fill="${title}"
          fill-opacity="0.72">${phase} · placeholder</text>`;
    })
    .join('');

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${blocks}\n</svg>`,
  );
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

const WEBP = { quality: 80, effort: 5, smartSubsample: true };

const written = [];

async function emit(path, pipeline) {
  await pipeline.toFile(path);
  const info = await stat(path);
  const meta = await sharp(path).metadata();
  written.push({
    path: relative(ROOT, path).replace(/\\/g, '/'),
    bytes: info.size,
    width: meta.width,
    height: meta.height,
  });
}

function fromRaw(buf, width, height) {
  return sharp(buf, { raw: { width, height, channels: 3 } });
}

async function generateNode(node, theme) {
  const dir = join(OUT_ROOT, node.id);
  await mkdir(dir, { recursive: true });

  /** @type {Buffer | null} */
  let defaultRaw = null;

  for (const phase of PHASES) {
    const ctx = makeContext(node, phase, theme);
    const raw = renderEquirect(ctx, EQUI_W, EQUI_H);
    if (phase === DEFAULT_PHASE) defaultRaw = raw;

    const svg = labelSvg({
      width: EQUI_W,
      height: EQUI_H,
      id: node.id,
      phase,
      spec: theme.palettes[phase],
      anchors: [0.25, 0.75],
      sizePx: 40,
    });

    await emit(
      join(dir, `${phase}.webp`),
      fromRaw(raw, EQUI_W, EQUI_H).composite([{ input: svg }]).webp(WEBP),
    );
  }

  // `default.webp` is a second encode of the default phase rather than a copy of
  // the file, so a future change to per-phase encode settings cannot desync them.
  const defaultSvg = labelSvg({
    width: EQUI_W,
    height: EQUI_H,
    id: node.id,
    phase: DEFAULT_PHASE,
    spec: theme.palettes[DEFAULT_PHASE],
    anchors: [0.25, 0.75],
    sizePx: 40,
  });
  const composed = await fromRaw(defaultRaw, EQUI_W, EQUI_H)
    .composite([{ input: defaultSvg }])
    .png()
    .toBuffer();

  await emit(join(dir, 'default.webp'), sharp(composed).webp(WEBP));

  // LQIP. Blurred at 32x16 so it survives being stretched over a full viewport
  // as a background while the real texture downloads.
  await emit(
    join(dir, 'poster.jpg'),
    sharp(composed)
      .resize(POSTER_W, POSTER_H, { fit: 'fill' })
      .blur(1.6)
      .jpeg({ quality: 62, chromaSubsampling: '4:2:0' }),
  );

  // The no-WebGL fallback and the OG source.
  const stillCtx = makeContext(node, DEFAULT_PHASE, theme);
  const stillRaw = renderStill(stillCtx, STILL_W, STILL_H);
  await emit(
    join(dir, 'still.webp'),
    fromRaw(stillRaw, STILL_W, STILL_H)
      .composite([
        {
          input: labelSvg({
            width: STILL_W,
            height: STILL_H,
            id: node.id,
            phase: DEFAULT_PHASE,
            spec: theme.palettes[DEFAULT_PHASE],
            anchors: [0.5],
            sizePx: 44,
          }),
        },
      ])
      .webp(WEBP),
  );
}

async function generateFallbacks(theme) {
  const dir = join(OUT_ROOT, '_fallback');
  await mkdir(dir, { recursive: true });
  for (const phase of PHASES) {
    const ctx = makeContext(FALLBACK_NODE, phase, theme);
    const raw = renderEquirect(ctx, EQUI_W, EQUI_H);
    await emit(join(dir, `gradient-${phase}.webp`), fromRaw(raw, EQUI_W, EQUI_H).webp({ ...WEBP, quality: 84 }));
  }
}

/**
 * Removes files this run did not write.
 *
 * The phase names changed once already (morning/evening became dawn/dusk) and
 * the orphaned `morning.webp` and `evening.webp` files sat in `public/` looking
 * exactly like current output. Nothing references them, nothing fails, and they
 * ship to production anyway. Anything in a generated directory that is not on
 * this run's manifest is by definition stale, so delete it rather than trusting
 * anyone to remember. Unknown *directories* are left alone: a node id this
 * script does not know about is likelier to be real photography that has
 * arrived than a mistake.
 */
async function pruneStale() {
  const keep = new Set(written.map((f) => f.path));
  const dirs = [...NODES.map((n) => n.id), '_fallback'];
  const removed = [];

  for (const id of dirs) {
    const dir = join(OUT_ROOT, id);
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const rel = `public/panoramas/${id}/${entry.name}`;
      if (keep.has(rel)) continue;
      await rm(join(dir, entry.name));
      removed.push(rel);
    }
  }
  return removed;
}

async function main() {
  const theme = await readTheme();
  const started = Date.now();

  await mkdir(OUT_ROOT, { recursive: true });
  for (const node of NODES) {
    process.stdout.write(`  ${node.id} ... `);
    const t = Date.now();
    await generateNode(node, theme);
    process.stdout.write(`${Date.now() - t}ms\n`);
  }
  process.stdout.write('  _fallback ... ');
  const t = Date.now();
  await generateFallbacks(theme);
  process.stdout.write(`${Date.now() - t}ms\n`);

  for (const rel of await pruneStale()) {
    process.stdout.write(`  removed stale ${rel}\n`);
  }

  // Every file is read back through sharp so a silently wrong encode cannot
  // reach the site. 2:1 is asserted on the sphere maps specifically: the viewer
  // maps the texture straight onto a sphere and any other ratio skews the world.
  let total = 0;
  const problems = [];
  for (const f of written) {
    total += f.bytes;
    const isSphere = /\.webp$/.test(f.path) && !f.path.endsWith('still.webp');
    if (isSphere && f.width !== f.height * 2) {
      problems.push(`${f.path} is ${f.width}x${f.height}, expected strictly 2:1`);
    }
    if (f.bytes === 0) problems.push(`${f.path} is empty`);
    process.stdout.write(
      `    ${f.path.padEnd(48)} ${String(f.width).padStart(5)}x${String(f.height).padEnd(5)} ${(f.bytes / 1024).toFixed(1)} kB\n`,
    );
  }

  process.stdout.write(
    `\n  ${written.length} files, ${(total / 1024 / 1024).toFixed(2)} MB, ${((Date.now() - started) / 1000).toFixed(1)}s\n`,
  );

  if (problems.length) {
    for (const p of problems) process.stderr.write(`  FAIL ${p}\n`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  process.stderr.write(`${err.stack || err}\n`);
  process.exitCode = 1;
});
