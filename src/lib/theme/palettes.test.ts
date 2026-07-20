/**
 * THE CONTRAST GATE.
 *
 * The day cycle recolours every surface on the site sixty times a second. That
 * is a lot of palettes, and only four of them were ever chosen by a human. This
 * suite walks the whole loop and proves that the ones nobody looked at are
 * readable too.
 *
 * WHAT IS TESTED AND WHAT IS NOT
 *
 * Every pair in `CONTRAST_FLOORS` is checked at 400 evenly spaced points around
 * the cycle. Those are the pairs where words sit on a surface: ink and inkMuted
 * on both papers, accent on both papers, and the button label on its fill.
 * `hairline` is in the list at a 1.2 floor, which is not a text threshold at all
 * but a visibility one: a rule that measures 1.05 against the paper behind it is
 * not a rule, it is a rumour.
 *
 * `skyTop`, `skyMid`, `skyBottom`, `lightWarm` and `lightCool` are DELIBERATELY
 * absent, and `omits the backdrop tokens on purpose` below asserts that absence
 * so it reads as a decision rather than an oversight. Those five are the
 * gradient and the washes behind everything. No text is ever placed directly on
 * them: copy sits on `paper` or `paperRaised`, and anything laid over a
 * photograph gets `scrim` first. Holding a sky stop to 4.5 against ink would
 * force the whole gradient grey and destroy the one effect the site is built on.
 *
 * The scrim is audited separately, and against its own worst case rather than
 * against a palette token. See `scrim keeps overlay text readable` for why the
 * foreground there is the night ink and not the phase's own.
 */

import { describe, expect, it } from 'vitest';

import { contrastRatio, flatten } from '@/lib/theme/color';
import { resolveTheme } from '@/lib/theme/cycle';
import {
  COLOR_TOKENS,
  CONTRAST_FLOORS,
  LUMINANCE_CLASS,
  PALETTES,
  PHASES,
  type ColorToken,
  type Palette,
} from '@/lib/theme/palettes';

/**
 * 400 samples is 100 per segment, so roughly one every 90ms of wall clock at the
 * 9s segment. Fine enough that a dip would have to be narrower than a frame to
 * hide from it, cheap enough that the suite still runs in well under a second.
 */
const SAMPLES = 400;

type Pair = {
  /** Key into CONTRAST_FLOORS, so the floor and the pair cannot drift apart. */
  readonly floor: keyof typeof CONTRAST_FLOORS;
  readonly fg: ColorToken;
  readonly bg: ColorToken;
};

const PAIRS: readonly Pair[] = [
  { floor: 'inkOnPaper', fg: 'ink', bg: 'paper' },
  { floor: 'inkOnPaperRaised', fg: 'ink', bg: 'paperRaised' },
  { floor: 'inkMutedOnPaper', fg: 'inkMuted', bg: 'paper' },
  { floor: 'inkMutedOnPaperRaised', fg: 'inkMuted', bg: 'paperRaised' },
  { floor: 'accentOnPaper', fg: 'accent', bg: 'paper' },
  { floor: 'accentOnPaperRaised', fg: 'accent', bg: 'paperRaised' },
  { floor: 'accentTextOnAccentFill', fg: 'accentText', bg: 'accentFill' },
  { floor: 'hairlineOnPaper', fg: 'hairline', bg: 'paper' },
];

/**
 * Returns a failure line, or null. A string rather than a thrown error because
 * the sweep collects every failure before reporting: if a colour edit breaks the
 * loop you want to see the whole broken arc, not just its first sample.
 */
function checkPair(palette: Palette, pair: Pair, where: string): string | null {
  const floor = CONTRAST_FLOORS[pair.floor];
  const fg = palette[pair.fg];
  const bg = palette[pair.bg];
  const ratio = contrastRatio(fg, bg);
  if (ratio >= floor) return null;
  return (
    `${where}: ${pair.fg} (${fg}) on ${pair.bg} (${bg}) ` +
    `measured ${ratio.toFixed(3)}, floor ${floor.toFixed(2)}`
  );
}

/** The five tokens that sit behind everything and carry no text of their own. */
const BACKDROP_TOKENS: readonly ColorToken[] = [
  'skyTop',
  'skyMid',
  'skyBottom',
  'lightWarm',
  'lightCool',
];

describe('contrast around the whole cycle', () => {
  it('holds every floor at 400 evenly spaced points', () => {
    const failures: string[] = [];

    for (let i = 0; i < SAMPLES; i += 1) {
      const cycle = i / SAMPLES;
      const { palette } = resolveTheme(cycle);
      for (const pair of PAIRS) {
        const failure = checkPair(palette, pair, `cycle ${cycle.toFixed(5)}`);
        if (failure) failures.push(failure);
      }
    }

    expect(
      failures,
      `${failures.length} contrast floor violations around the cycle:\n` +
        failures.join('\n'),
    ).toEqual([]);
  });

  it('holds every floor at each of the four anchors', () => {
    // The anchors are the only palettes a human chose, so they get their own
    // assertion: a failure here is a bad hex in palettes.ts, whereas a failure
    // in the sweep above and not here is a bad interpolation in cycle.ts.
    const failures: string[] = [];

    for (const phase of PHASES) {
      const spec = PALETTES[phase];
      for (const pair of PAIRS) {
        const failure = checkPair(spec, pair, `anchor ${phase}`);
        if (failure) failures.push(failure);
      }
    }

    expect(failures, failures.join('\n')).toEqual([]);
  });

  it('omits the backdrop tokens on purpose', () => {
    // Executable version of the comment at the top of this file. If somebody
    // later adds a floor for a sky stop, this fails and they have to come here
    // and read why that is the wrong instinct.
    const guarded = new Set<string>();
    for (const pair of PAIRS) {
      guarded.add(pair.fg);
      guarded.add(pair.bg);
    }
    for (const token of BACKDROP_TOKENS) {
      expect(
        guarded.has(token),
        `${token} is a backdrop behind the scrim and must not be held to a text ` +
          'contrast floor. Adding one here would flatten the sky gradient.',
      ).toBe(false);
    }
  });
});

describe('the light/dark hard cut', () => {
  it('shows only exact anchor palettes while the veil is up', () => {
    /*
     * This is the assertion that proves the inversion is a cut and not a quiet
     * interpolation. Crossing from dark-ink-on-light to light-ink-on-dark by
     * blending drives contrast through 1:1 somewhere in the middle, and the
     * midpoint of such a blend is a perfectly plausible looking palette that is
     * completely unreadable. So during an inversion the palette must be one of
     * the four authored anchors, byte for byte, with the veil covering the
     * single frame where it swaps.
     */
    const anchors = PHASES.map((phase) => ({ phase, spec: PALETTES[phase] }));
    let veiledSamples = 0;

    for (let i = 0; i < SAMPLES; i += 1) {
      const cycle = i / SAMPLES;
      const { palette, veil } = resolveTheme(cycle);
      if (veil <= 0) continue;
      veiledSamples += 1;

      const match = anchors.find(({ spec }) =>
        COLOR_TOKENS.every((token) => palette[token] === spec[token]),
      );

      expect(
        match?.phase,
        `cycle ${cycle.toFixed(5)} has veil ${veil.toFixed(3)} but its palette is ` +
          'not exactly one of the four anchors. The inversion is interpolating ' +
          'when it must hard cut. Offending palette: ' +
          JSON.stringify(palette, null, 2),
      ).toBeDefined();
    }

    // Guards against the test passing because nothing was ever veiled.
    expect(veiledSamples).toBeGreaterThan(0);
  });

  it('raises the veil only on the two inversion segments', () => {
    for (let i = 0; i < SAMPLES; i += 1) {
      const cycle = i / SAMPLES;
      const { veil } = resolveTheme(cycle);
      if (veil <= 0) continue;
      // Segments 2 (dusk to night) and 3 (night to dawn) are the inversions.
      expect(cycle, `veil ${veil.toFixed(3)} raised outside an inversion`).
        toBeGreaterThanOrEqual(0.5);
    }
  });
});

describe('scrim', () => {
  it('keeps overlay text readable over the worst case backdrop', () => {
    /*
     * A scrim is a translucent panel dropped over a panorama so a caption can be
     * read against it. Contrast against a photograph is undefined, so the audit
     * uses the worst case a photograph can present: pure white. A blown-out sky
     * is exactly that, and it is the case where the least of the scrim's own
     * darkness survives.
     *
     * NOTE ON THE FOREGROUND TOKEN. Every scrim in the palette is dark (all four
     * flatten to somewhere around 30 percent luminance over white), so the text
     * on top of one is always LIGHT text. The system has exactly one light ink,
     * `PALETTES.night.ink`, and that is what overlay copy uses in every phase.
     * Asserting a light phase's own dark ink here would be asserting a
     * combination the design never produces: dawn ink over the dawn scrim
     * measures 1.79, dusk 2.22, because it is dark on dark. The floor stays at
     * 4.5; only the foreground is the one actually used.
     */
    const OVERLAY_INK = PALETTES.night.ink;

    for (const phase of PHASES) {
      const spec = PALETTES[phase];
      const flattened = flatten(spec.scrim, '#ffffff');
      const ratio = contrastRatio(OVERLAY_INK, flattened);
      expect(
        ratio,
        `${phase}: overlay ink ${OVERLAY_INK} on scrim ${spec.scrim} over white ` +
          `(${flattened}) measured ${ratio.toFixed(3)}, floor 4.50`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('is translucent in every phase', () => {
    // A fully opaque scrim would hide the panorama it is supposed to sit on, and
    // would also make the flatten() audit above meaningless.
    for (const phase of PHASES) {
      const scrim = PALETTES[phase].scrim;
      expect(scrim, `${phase} scrim ${scrim} is not translucent`).toMatch(/^rgba\(/);
    }
  });
});

describe('palette shape', () => {
  it('defines every colour token for every phase', () => {
    for (const phase of PHASES) {
      for (const token of COLOR_TOKENS) {
        const value = PALETTES[phase][token];
        expect(typeof value, `${phase}.${token}`).toBe('string');
        expect(value.length, `${phase}.${token} is empty`).toBeGreaterThan(0);
      }
    }
  });

  it('gives every phase a bilingual label', () => {
    // The original site labelled the time control in English over Kannada. The
    // farm is in Karnataka; this is not decoration.
    for (const phase of PHASES) {
      const spec = PALETTES[phase];
      expect(spec.label.length, `${phase} label`).toBeGreaterThan(0);
      expect(spec.kannada, `${phase} kannada`).toMatch(/[ಀ-೿]/);
    }
  });

  it('agrees with LUMINANCE_CLASS about colorScheme', () => {
    // `colorScheme` reaches the browser as the CSS color-scheme property, which
    // decides scrollbar and form control rendering. If it disagreed with
    // LUMINANCE_CLASS the native chrome would fight the palette, and the hard cut
    // in cycle.ts (which keys off LUMINANCE_CLASS) would fire on a different
    // boundary than the one the browser thinks it is on.
    for (const phase of PHASES) {
      expect(PALETTES[phase].colorScheme, phase).toBe(LUMINANCE_CLASS[phase]);
    }
  });

  it('has exactly one dark phase, which is what makes the cut rare', () => {
    const dark = PHASES.filter((p) => LUMINANCE_CLASS[p] === 'dark');
    expect(dark).toEqual(['night']);
  });
});
