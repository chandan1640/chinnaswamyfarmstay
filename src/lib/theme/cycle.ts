/**
 * Turns a position in the day into a concrete palette.
 *
 * The cycle is a float in [0, 1) around a loop, with the four phases anchored at
 * 0.00, 0.25, 0.50 and 0.75. One segment is nine seconds, matching the original
 * site's AUTO_CYCLE_MS, so a full day is thirty-six.
 *
 * Two rules govern what happens between anchors:
 *
 *   Within a luminance class (dawn to noon to dusk) every token
 *   blends continuously in OKLab. Lightness moves monotonically, so contrast
 *   never dips below the worse of the two endpoints.
 *
 *   Across an inversion (dusk to night, night to dawn) nothing blends. The
 *   palette holds on the outgoing anchor, swaps in a single frame, and holds on
 *   the incoming one. A full-viewport veil is faded in and out over the swap,
 *   eased rather than linear and capped below full opacity (`VEIL_PEAK`), so it
 *   reads as a dimming of the light over the whole property rather than a
 *   blackout. This is the only way to cross from dark-ink-on-light to
 *   light-ink-on-dark without passing through an unreadable middle.
 */

import { contrastRatio, mixColor } from './color';
import {
  COLOR_TOKENS,
  LUMINANCE_CLASS,
  PALETTES,
  PHASES,
  type Palette,
  type Phase,
} from './palettes';

export const SEGMENT_MS = 9_000;
export const DAY_MS = SEGMENT_MS * PHASES.length;

/**
 * Ceiling on the veil's opacity. The swap underneath still happens in one
 * frame, but a veil that never goes fully opaque reads as a dimming of the
 * scene rather than a blackout, which is what a viewer actually means by "the
 * light changed" rather than "the page flashed."
 */
const VEIL_PEAK = 0.55;

/**
 * Fraction of a segment spent holding the outgoing phase before the transition
 * starts. At a nine second segment that is 5.4s settled and 3.6s moving. A
 * constantly-drifting page reads as broken; one that rests and then changes
 * reads as weather.
 */
const HOLD = 0.6;

export type ResolvedTheme = {
  palette: Palette;
  /** Nearest phase. Drives `data-phase`, flipping at the midpoint of a ramp. */
  phase: Phase;
  colorScheme: 'light' | 'dark';
  /** Veil opacity, 0 to 1. Non-zero only while crossing an inversion. */
  veil: number;
  /** The colour the veil paints, meaningful only when `veil` is above 0. */
  veilColor: string;
};

const smoothstep = (x: number) => {
  const c = x < 0 ? 0 : x > 1 ? 1 : x;
  return c * c * (3 - 2 * c);
};

/** Wraps any float into [0, 1), including negatives. */
export const wrapCycle = (cycle: number) => ((cycle % 1) + 1) % 1;

export function phaseIndexOf(cycle: number): number {
  return Math.floor(wrapCycle(cycle) * PHASES.length) % PHASES.length;
}

export function phaseOf(cycle: number): Phase {
  return PHASES[phaseIndexOf(cycle)];
}

/** The cycle value that sits exactly on a phase anchor. */
export function cycleForPhase(phase: Phase): number {
  return PHASES.indexOf(phase) / PHASES.length;
}

/** True where the segment starting at `index` crosses the light/dark divide. */
export function isInversionSegment(index: number): boolean {
  const from = PHASES[index % PHASES.length];
  const to = PHASES[(index + 1) % PHASES.length];
  return LUMINANCE_CLASS[from] !== LUMINANCE_CLASS[to];
}

/**
 * Guards the one pair that a blend could still break.
 *
 * `accentFill` is brand turmeric in every phase, so interpolating it is a no-op
 * and its ink is safe by construction. This stays as a cheap assertion of that
 * invariant: if someone ever gives one phase a different fill, the blended
 * midpoint gets checked against both candidate inks rather than silently
 * carrying an unreadable label.
 */
function resolveAccentText(fill: string, candidate: string, fallback: string): string {
  return contrastRatio(candidate, fill) >= contrastRatio(fallback, fill)
    ? candidate
    : fallback;
}

export function resolveTheme(cycle: number): ResolvedTheme {
  const c = wrapCycle(cycle);
  const index = phaseIndexOf(c);
  const local = c * PHASES.length - index;

  const from = PHASES[index];
  const to = PHASES[(index + 1) % PHASES.length];
  const fromSpec = PALETTES[from];
  const toSpec = PALETTES[to];

  // 0 while holding, then eased 0 to 1 across the back of the segment.
  const t = smoothstep((local - HOLD) / (1 - HOLD));
  const pastMidpoint = t >= 0.5;
  const phase = pastMidpoint ? to : from;

  if (isInversionSegment(index)) {
    const spec = pastMidpoint ? toSpec : fromSpec;
    const palette = {} as Palette;
    for (const token of COLOR_TOKENS) palette[token] = spec[token];
    palette.accentText = resolveAccentText(
      spec.accentFill,
      spec.accentText,
      PALETTES.night.ink,
    );

    // A tent, transparent at the edges of the ramp and at its fullest right
    // at the swap, but eased through `smoothstep` rather than a linear peak
    // (which had a sharp corner exactly where the palette cuts) and capped
    // below full opacity so the swap is dimmed rather than blacked out.
    const tent = t <= 0 || t >= 1 ? 0 : 1 - Math.abs(2 * t - 1);

    return {
      palette,
      phase,
      colorScheme: spec.colorScheme,
      veil: smoothstep(tent) * VEIL_PEAK,
      // Cross-fades from the outgoing to the incoming paper across the ramp,
      // so the wash itself drifts in colour instead of snapping to the new
      // phase's tone the instant the veil appears.
      veilColor: mixColor(fromSpec.paper, toSpec.paper, t),
    };
  }

  const palette = {} as Palette;
  for (const token of COLOR_TOKENS) {
    palette[token] = mixColor(fromSpec[token], toSpec[token], t);
  }
  palette.accentText = resolveAccentText(
    palette.accentFill,
    palette.accentText,
    PALETTES.night.ink,
  );

  return {
    palette,
    phase,
    // Both ends of a non-inversion segment share a class, so this is unambiguous.
    colorScheme: fromSpec.colorScheme,
    veil: 0,
    veilColor: toSpec.paper,
  };
}

/** Milliseconds elapsed since the start of the day, for a cycle position. */
export const cycleToMs = (cycle: number) => wrapCycle(cycle) * DAY_MS;

/** Inverse of {@link cycleToMs}. */
export const msToCycle = (ms: number) => wrapCycle(ms / DAY_MS);
