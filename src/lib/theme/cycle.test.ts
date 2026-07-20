/**
 * Gate on the cycle: where the phases sit, where the hard cut fires, and
 * that nothing jumps anywhere else.
 *
 * `isInversionSegment` gets an unusually pointed test because its correct answer
 * is NOT the obvious one. Four phases and a light/dark split invite the
 * assumption of an alternating pattern, and an implementation that alternated
 * would still look plausible in a code review and would still produce a
 * transition on every segment. It would just do the wrong thing on two of them:
 * blending across dusk to night (which must cut, because contrast passes through
 * 1:1 in the middle) and cutting across dawn to noon (which must blend, because
 * a flash between two nearly identical creams reads as a rendering bug).
 *
 * Only ONE of the four phases is dark, so only two of the four segments invert:
 * index 2, dusk to night, and index 3, night to dawn. The site spends half its
 * loop drifting through dawn, noon and dusk without a single discontinuity.
 */

import { describe, expect, it } from 'vitest';

import { parseColor } from '@/lib/theme/color';
import {
  DAY_MS,
  SEGMENT_MS,
  cycleForPhase,
  cycleToMs,
  isInversionSegment,
  msToCycle,
  phaseIndexOf,
  phaseOf,
  resolveTheme,
  wrapCycle,
} from '@/lib/theme/cycle';
import { COLOR_TOKENS, LUMINANCE_CLASS, PHASES } from '@/lib/theme/palettes';

describe('timing constants', () => {
  it('keeps the nine second segment the original site used', () => {
    // AUTO_CYCLE_MS in the snapshot. Changing it changes the pace of the whole
    // site, and the boot script's phase arithmetic is derived from it.
    expect(SEGMENT_MS).toBe(9_000);
    expect(DAY_MS).toBe(SEGMENT_MS * PHASES.length);
  });

  it('round trips cycle through milliseconds', () => {
    for (const phase of PHASES) {
      const cycle = cycleForPhase(phase);
      expect(msToCycle(cycleToMs(cycle))).toBeCloseTo(cycle, 12);
    }
  });

  it('wraps milliseconds past a full day', () => {
    expect(msToCycle(DAY_MS)).toBeCloseTo(0, 12);
    expect(msToCycle(DAY_MS * 2.5)).toBeCloseTo(0.5, 12);
  });
});

describe('wrapCycle', () => {
  it('leaves values already in range alone', () => {
    expect(wrapCycle(0)).toBe(0);
    expect(wrapCycle(0.25)).toBe(0.25);
    expect(wrapCycle(0.999)).toBeCloseTo(0.999, 12);
  });

  it('wraps values at or above 1 back to the bottom', () => {
    expect(wrapCycle(1)).toBe(0);
    expect(wrapCycle(1.25)).toBeCloseTo(0.25, 12);
    expect(wrapCycle(7.5)).toBeCloseTo(0.5, 12);
  });

  it('wraps negatives forward rather than clamping', () => {
    // The time control can be dragged backwards past midnight, and the store
    // subtracts elapsed time from a stored cycle. A clamp here would stick the
    // site on dawn for anyone who scrubbed left.
    expect(wrapCycle(-0.25)).toBeCloseTo(0.75, 12);
    expect(wrapCycle(-1)).toBe(0);
    expect(wrapCycle(-1.1)).toBeCloseTo(0.9, 12);
    expect(wrapCycle(-3.75)).toBeCloseTo(0.25, 12);
  });

  it('always returns a value in [0, 1)', () => {
    for (let i = -40; i <= 40; i += 1) {
      const wrapped = wrapCycle(i / 7);
      expect(wrapped, `wrapCycle(${i / 7})`).toBeGreaterThanOrEqual(0);
      expect(wrapped, `wrapCycle(${i / 7})`).toBeLessThan(1);
    }
  });
});

describe('phaseOf', () => {
  it('names each anchor', () => {
    expect(phaseOf(0)).toBe('dawn');
    expect(phaseOf(0.25)).toBe('noon');
    expect(phaseOf(0.5)).toBe('dusk');
    expect(phaseOf(0.75)).toBe('night');
  });

  it('agrees with cycleForPhase in both directions', () => {
    for (const phase of PHASES) {
      expect(phaseOf(cycleForPhase(phase))).toBe(phase);
    }
    expect(cycleForPhase('dawn')).toBe(0);
    expect(cycleForPhase('noon')).toBe(0.25);
    expect(cycleForPhase('dusk')).toBe(0.5);
    expect(cycleForPhase('night')).toBe(0.75);
  });

  it('holds the anchor for the whole segment that follows it', () => {
    // phaseOf is the floor of the position, not the nearest anchor. The nearest
    // anchor question is resolveTheme's, and it answers it differently: it flips
    // at the midpoint of the ramp, not at the segment boundary.
    expect(phaseOf(0.24)).toBe('dawn');
    expect(phaseOf(0.26)).toBe('noon');
    expect(phaseOf(0.749)).toBe('dusk');
    expect(phaseOf(0.999)).toBe('night');
  });

  it('wraps like wrapCycle does', () => {
    expect(phaseOf(1)).toBe('dawn');
    expect(phaseOf(1.5)).toBe('dusk');
    expect(phaseOf(-0.25)).toBe('night');
    expect(phaseIndexOf(-0.25)).toBe(3);
  });
});

describe('isInversionSegment', () => {
  it('is true for exactly the two segments that cross the light/dark divide', () => {
    /*
     * The load bearing assertion of this file. Segment i runs from PHASES[i] to
     * PHASES[i+1]:
     *   0  dawn  to noon   light to light   blend
     *   1  noon  to dusk   light to light   blend
     *   2  dusk  to night  light to DARK    cut
     *   3  night to dawn   DARK  to light   cut
     * Note that this is not an alternating pattern, which is the mistake this
     * test exists to catch.
     */
    expect(isInversionSegment(0)).toBe(false);
    expect(isInversionSegment(1)).toBe(false);
    expect(isInversionSegment(2)).toBe(true);
    expect(isInversionSegment(3)).toBe(true);
  });

  it('derives that from LUMINANCE_CLASS rather than from a hard coded list', () => {
    // Re-deriving the expected answer from the source of truth means this still
    // passes if a future palette adds a second dark phase, and fails only if the
    // implementation stops agreeing with the classes.
    for (let i = 0; i < PHASES.length; i += 1) {
      const from = PHASES[i];
      const to = PHASES[(i + 1) % PHASES.length];
      expect(isInversionSegment(i), `segment ${i}: ${from} to ${to}`).toBe(
        LUMINANCE_CLASS[from] !== LUMINANCE_CLASS[to],
      );
    }
  });

  it('wraps its index, so the loop closes', () => {
    expect(isInversionSegment(4)).toBe(isInversionSegment(0));
    expect(isInversionSegment(6)).toBe(isInversionSegment(2));
  });
});

/**
 * Largest per-channel distance between two palettes, alpha included.
 *
 * Alpha matters: the two light washes and the scrim change opacity across a
 * ramp, and a discontinuity in a wash's alpha is just as visible as one in its
 * hue.
 */
function paletteDistance(
  a: Record<string, string>,
  b: Record<string, string>,
): { distance: number; token: string } {
  let worst = 0;
  let token = '';
  for (const key of COLOR_TOKENS) {
    const x = parseColor(a[key]);
    const y = parseColor(b[key]);
    const d = Math.max(
      Math.abs(x.r - y.r),
      Math.abs(x.g - y.g),
      Math.abs(x.b - y.b),
      Math.abs(x.a - y.a),
    );
    if (d > worst) {
      worst = d;
      token = key;
    }
  }
  return { distance: worst, token };
}

describe('resolveTheme continuity', () => {
  /**
   * Step size for the continuity walk. 4000 steps is ten times the contrast
   * gate's density, because here we are looking for a jump rather than a dip and
   * a jump can be one sample wide.
   */
  const STEPS = 4000;

  /**
   * Anything above this counts as a discontinuity. Values are 0 to 1 per
   * channel, so 0.06 is about fifteen 8-bit steps: far above the roughly one
   * step of quantisation noise a smooth ramp produces per sample, and far below
   * the swing at an inversion (dusk paper to night paper is over 0.7).
   */
  const JUMP = 0.06;

  it('never jumps inside a non-inverting segment', () => {
    // Segments 0 and 1 cover dawn to dusk, half the loop. Every token there is
    // an OKLab blend, so consecutive samples must differ only by rounding.
    for (let i = 1; i <= STEPS / 2; i += 1) {
      const prev = (i - 1) / STEPS;
      const here = i / STEPS;
      if (here > 0.5) break;
      const { distance, token } = paletteDistance(
        resolveTheme(prev).palette,
        resolveTheme(here).palette,
      );
      expect(
        distance,
        `discontinuity in ${token} between cycle ${prev.toFixed(5)} and ` +
          `${here.toFixed(5)}, both inside a light-to-light segment. ` +
          `Measured ${distance.toFixed(4)}.`,
      ).toBeLessThan(JUMP);
    }
  });

  it('jumps exactly once per inversion segment, and nowhere else', () => {
    const jumps: number[] = [];

    // Starts at the wrap point so the seam at cycle 0 (end of the night to dawn
    // segment) is walked like any other, not skipped.
    for (let i = 1; i <= STEPS; i += 1) {
      const prev = wrapCycle((i - 1) / STEPS);
      const here = wrapCycle(i / STEPS);
      const { distance } = paletteDistance(
        resolveTheme(prev).palette,
        resolveTheme(here).palette,
      );
      if (distance >= JUMP) jumps.push(here);
    }

    expect(
      jumps.length,
      `expected 2 discontinuities (one per inversion segment), found ` +
        `${jumps.length} at cycles ${jumps.map((c) => c.toFixed(5)).join(', ')}`,
    ).toBe(2);

    // HOLD is 0.6 and the phase flips at smoothstep t = 0.5, which is linear t
    // = 0.5, so the swap sits at local 0.8 of each inverting segment: cycle 0.7
    // in dusk to night, and 0.95 in night to dawn.
    expect(jumps[0]).toBeGreaterThan(0.5);
    expect(jumps[0]).toBeLessThanOrEqual(0.75);
    expect(jumps[1]).toBeGreaterThan(0.75);
    expect(jumps[1]).toBeLessThan(1);
  });

  it('is continuous across every segment boundary', () => {
    // Boundaries are where an off-by-one in the index maths would show: the end
    // of segment i must resolve to the same palette as the start of segment i+1.
    for (let i = 0; i < PHASES.length; i += 1) {
      const boundary = i / PHASES.length;
      const before = resolveTheme(boundary - 1e-9);
      const after = resolveTheme(boundary);
      const { distance, token } = paletteDistance(before.palette, after.palette);
      expect(
        distance,
        `palette jumps at the ${PHASES[i]} anchor (cycle ${boundary}) in ${token}`,
      ).toBeLessThan(JUMP);
    }
  });
});

describe('resolveTheme veil and scheme', () => {
  it('raises the veil only while inverting, and returns it to zero', () => {
    for (let i = 0; i < 800; i += 1) {
      const cycle = i / 800;
      const { veil } = resolveTheme(cycle);
      const inverting = isInversionSegment(phaseIndexOf(cycle));
      expect(veil, `cycle ${cycle.toFixed(5)}`).toBeGreaterThanOrEqual(0);
      expect(veil, `cycle ${cycle.toFixed(5)}`).toBeLessThanOrEqual(1);
      if (!inverting) {
        expect(veil, `veil raised on a blending segment at ${cycle.toFixed(5)}`).toBe(0);
      }
    }
  });

  it('peaks at VEIL_PEAK, not full opacity, at each swap', () => {
    // The veil is deliberately capped below 1 (VEIL_PEAK) so the hard cut it
    // covers reads as a dimming rather than a blackout. 0.7 and 0.95 are the
    // exact swap midpoints (HOLD 0.6, then t=0.5 through the remaining 0.4 of
    // segments 2 and 3), so both should land on the same peak.
    const first = resolveTheme(0.7).veil;
    const second = resolveTheme(0.95).veil;
    expect(first).toBeGreaterThan(0.4);
    expect(first).toBeLessThan(1);
    expect(second).toBeCloseTo(first, 6);
  });

  it('rests on the anchors with no veil and no motion', () => {
    // HOLD is 0.6, so the first 60 percent of every segment is dead still. This
    // is what makes the site read as weather rather than as a broken animation.
    for (const phase of PHASES) {
      const anchor = cycleForPhase(phase);
      expect(resolveTheme(anchor).veil, `${phase} anchor`).toBe(0);
      expect(resolveTheme(anchor).phase, `${phase} anchor`).toBe(phase);
      const { distance } = paletteDistance(
        resolveTheme(anchor).palette,
        resolveTheme(anchor + 0.1).palette,
      );
      expect(distance, `${phase} does not hold still through HOLD`).toBe(0);
    }
  });

  it('reports a colorScheme that matches the phase it reports', () => {
    for (let i = 0; i < 800; i += 1) {
      const cycle = i / 800;
      const { phase, colorScheme } = resolveTheme(cycle);
      expect(colorScheme, `cycle ${cycle.toFixed(5)} says phase ${phase}`).toBe(
        LUMINANCE_CLASS[phase],
      );
    }
  });

  it('accepts out of range input by wrapping it', () => {
    const at = resolveTheme(0.3);
    for (const offset of [-2, -1, 1, 5]) {
      expect(resolveTheme(0.3 + offset).palette).toEqual(at.palette);
    }
  });
});
