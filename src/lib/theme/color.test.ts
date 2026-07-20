/**
 * Colour maths gate.
 *
 * `color.ts` is the layer everything else trusts. The contrast guarantee in
 * `palettes.test.ts` only samples 400 points; what makes those 400 points
 * sufficient is the claim that OKLab interpolation moves lightness monotonically
 * between two anchors, so nothing can dip below the worse endpoint in between.
 * That claim is a property of this module, and `monotone lightness` below is the
 * test of it. If that one goes red, the sampling density in the contrast gate
 * stops being an argument and the whole guarantee is only as good as its grid.
 *
 * The rest is round trips and parsing. Parsing matters more than it looks: the
 * light washes and all four scrims are authored as `rgba()` while everything
 * else is hex, and both forms go through the same interpolator.
 */

import { describe, expect, it } from 'vitest';

import {
  contrastRatio,
  flatten,
  formatColor,
  mixColor,
  okLabToRgb,
  parseColor,
  relativeLuminance,
  rgbToOkLab,
  type Rgb,
} from '@/lib/theme/color';
import { BRAND, COLOR_TOKENS, PALETTES, PHASES } from '@/lib/theme/palettes';

/** One 8-bit step is 1/255. Anything under half of that cannot change a byte. */
const CHANNEL_EPSILON = 1 / 512;

/** OKLab L runs roughly 0 to 1, and one 8-bit step is about 0.003 of it. */
const OKLAB_L_EPSILON = 0.004;

function expectChannelsClose(actual: Rgb, expected: Rgb, label: string) {
  for (const key of ['r', 'g', 'b', 'a'] as const) {
    expect(
      Math.abs(actual[key] - expected[key]),
      `${label}: channel ${key} drifted from ${expected[key]} to ${actual[key]}`,
    ).toBeLessThan(CHANNEL_EPSILON);
  }
}

describe('parseColor', () => {
  it('reads 3 digit hex by doubling each nibble', () => {
    expectChannelsClose(
      parseColor('#abc'),
      { r: 0xaa / 255, g: 0xbb / 255, b: 0xcc / 255, a: 1 },
      '#abc',
    );
  });

  it('reads 4 digit hex, including its alpha nibble', () => {
    expectChannelsClose(
      parseColor('#abcd'),
      { r: 0xaa / 255, g: 0xbb / 255, b: 0xcc / 255, a: 0xdd / 255 },
      '#abcd',
    );
  });

  it('reads 6 digit hex', () => {
    expectChannelsClose(
      parseColor('#c8871e'),
      { r: 0xc8 / 255, g: 0x87 / 255, b: 0x1e / 255, a: 1 },
      'turmeric',
    );
  });

  it('reads 8 digit hex as rgb plus alpha', () => {
    expectChannelsClose(
      parseColor('#c8871e80'),
      { r: 0xc8 / 255, g: 0x87 / 255, b: 0x1e / 255, a: 0x80 / 255 },
      'turmeric at half alpha',
    );
  });

  it('is case insensitive and tolerates surrounding whitespace', () => {
    expectChannelsClose(parseColor('  #C8871E  '), parseColor('#c8871e'), 'case');
  });

  it('reads rgba(), which is how every scrim and wash is authored', () => {
    expectChannelsClose(
      parseColor('rgba(28, 20, 14, 0.72)'),
      { r: 28 / 255, g: 20 / 255, b: 14 / 255, a: 0.72 },
      'dawn scrim',
    );
  });

  it('reads rgb() with no alpha as fully opaque', () => {
    expectChannelsClose(
      parseColor('rgb(62, 92, 99)'),
      { r: 62 / 255, g: 92 / 255, b: 99 / 255, a: 1 },
      'tank blue as rgb()',
    );
  });

  it('reads percentage channels and slash separated alpha', () => {
    expectChannelsClose(
      parseColor('rgb(100% 0% 0% / 0.5)'),
      { r: 1, g: 0, b: 0, a: 0.5 },
      'modern rgb syntax',
    );
  });

  it('throws rather than guessing on garbage', () => {
    // Silently returning black here would produce a plausible looking palette
    // with one wrong token, which is the hardest kind of bug to see.
    expect(() => parseColor('turmeric')).toThrow();
    expect(() => parseColor('#12345')).toThrow();
    expect(() => parseColor('rgb(1, 2)')).toThrow();
  });

  it('parses every literal in every palette', () => {
    for (const phase of PHASES) {
      for (const token of COLOR_TOKENS) {
        const value = PALETTES[phase][token];
        expect(() => parseColor(value), `${phase}.${token} = ${value}`).not.toThrow();
      }
    }
    for (const [name, value] of Object.entries(BRAND)) {
      expect(() => parseColor(value), `BRAND.${name} = ${value}`).not.toThrow();
    }
  });
});

describe('formatColor', () => {
  it('emits compact hex when opaque', () => {
    expect(formatColor({ r: 1, g: 0, b: 0, a: 1 })).toBe('#ff0000');
  });

  it('emits rgba() when translucent, because hex alpha is not universal in CSS', () => {
    expect(formatColor({ r: 0, g: 0, b: 0, a: 0.5 })).toBe('rgba(0, 0, 0, 0.5)');
  });

  it('round trips through parseColor for every palette literal', () => {
    for (const phase of PHASES) {
      for (const token of COLOR_TOKENS) {
        const value = PALETTES[phase][token];
        const parsed = parseColor(value);
        expectChannelsClose(
          parseColor(formatColor(parsed)),
          parsed,
          `${phase}.${token}`,
        );
      }
    }
  });
});

describe('OKLab round trip', () => {
  it('returns every palette literal unchanged within an 8-bit step', () => {
    for (const phase of PHASES) {
      for (const token of COLOR_TOKENS) {
        const value = PALETTES[phase][token];
        const rgb = parseColor(value);
        expectChannelsClose(
          okLabToRgb(rgbToOkLab(rgb)),
          rgb,
          `${phase}.${token} = ${value}`,
        );
      }
    }
  });

  it('returns an sRGB grid unchanged', () => {
    // The palettes are all mid-chroma earth tones. A coarse grid covers the
    // saturated corners and the near-black end where the toLinear/toGamma
    // piecewise split lives, which is where a sign error would hide.
    for (let r = 0; r <= 255; r += 51) {
      for (let g = 0; g <= 255; g += 51) {
        for (let b = 0; b <= 255; b += 51) {
          const rgb: Rgb = { r: r / 255, g: g / 255, b: b / 255, a: 1 };
          expectChannelsClose(okLabToRgb(rgbToOkLab(rgb)), rgb, `rgb(${r},${g},${b})`);
        }
      }
    }
  });

  it('preserves alpha across the transform', () => {
    const rgb = parseColor('rgba(28, 20, 14, 0.72)');
    expect(rgbToOkLab(rgb).alpha).toBeCloseTo(0.72, 10);
    expect(okLabToRgb(rgbToOkLab(rgb)).a).toBeCloseTo(0.72, 10);
  });
});

describe('mixColor', () => {
  const from = PALETTES.dawn.paper;
  const to = PALETTES.noon.paper;

  it('returns the endpoints exactly, with no round trip loss', () => {
    // Exact string identity, not approximate colour equality. The rAF loop hits
    // t = 0 and t = 1 on the hold either side of every ramp, so if those went
    // through the transform the palette would shimmer by a byte while sitting
    // still.
    expect(mixColor(from, to, 0)).toBe(from);
    expect(mixColor(from, to, 1)).toBe(to);
  });

  it('clamps outside the unit interval to the endpoints', () => {
    expect(mixColor(from, to, -3)).toBe(from);
    expect(mixColor(from, to, 4)).toBe(to);
  });

  it('interpolates alpha, which the washes and scrims depend on', () => {
    const mixed = parseColor(
      mixColor('rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 1)', 0.5),
    );
    expect(mixed.a).toBeCloseTo(0.5, 2);
  });

  it('blends perceptually, not in sRGB', () => {
    /*
     * The reason the module works in OKLab at all. Halfway from dawn's paper to
     * night's paper, a naive sRGB average lands at the arithmetic mean of the
     * two channel sets. OKLab does not: it holds more perceived lightness,
     * because sRGB's gamma curve is not perceptual. Asserting the two differ
     * pins that the conversion is actually running and has not been quietly
     * replaced by a channel lerp during some refactor.
     */
    const a = PALETTES.dawn.paper;
    const b = PALETTES.night.paper;
    const okMid = parseColor(mixColor(a, b, 0.5));
    const srgbMid = {
      r: (parseColor(a).r + parseColor(b).r) / 2,
      g: (parseColor(a).g + parseColor(b).g) / 2,
      b: (parseColor(a).b + parseColor(b).b) / 2,
    };
    const drift =
      Math.abs(okMid.r - srgbMid.r) +
      Math.abs(okMid.g - srgbMid.g) +
      Math.abs(okMid.b - srgbMid.b);
    expect(drift).toBeGreaterThan(0.02);
  });
});

describe('monotone lightness', () => {
  /*
   * THE PROPERTY THE CONTRAST GUARANTEE RESTS ON.
   *
   * dawn to noon to dusk is the run of three light phases the cycle spends most
   * of its time inside, and it is the run that is interpolated rather than cut.
   * If OKLab L moves monotonically from one anchor to the next then the worst
   * contrast on the segment is at one of its ends, both of which are asserted
   * directly in palettes.test.ts. If it does not, an interior dip exists that a
   * 400 point sample can miss.
   */
  const CHAIN = ['dawn', 'noon', 'dusk'] as const;
  const TESTED = ['ink', 'inkMuted', 'paper', 'paperRaised', 'hairline'] as const;

  const lightness = (c: string) => rgbToOkLab(parseColor(c)).L;

  for (const token of TESTED) {
    it(`moves ${token} monotonically across dawn, noon and dusk`, () => {
      const series: number[] = [];

      for (let leg = 0; leg < CHAIN.length - 1; leg += 1) {
        const a = PALETTES[CHAIN[leg]][token];
        const b = PALETTES[CHAIN[leg + 1]][token];
        for (let i = 0; i <= 50; i += 1) {
          series.push(lightness(mixColor(a, b, i / 50)));
        }
      }

      // Direction is taken from the anchors rather than assumed, so this test
      // still means something if a future palette lightens towards dusk.
      const rising = series[series.length - 1] >= series[0];
      for (let i = 1; i < series.length; i += 1) {
        const delta = series[i] - series[i - 1];
        expect(
          rising ? delta : -delta,
          `${token} reversed direction at sample ${i}: ` +
            `L went ${series[i - 1].toFixed(5)} to ${series[i].toFixed(5)} ` +
            `on a ${rising ? 'rising' : 'falling'} chain`,
        ).toBeGreaterThan(-OKLAB_L_EPSILON);
      }
    });
  }
});

describe('contrastRatio', () => {
  it('is 21 for white on black', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 10);
  });

  it('is 1 for a colour against itself', () => {
    expect(contrastRatio(BRAND.turmeric, BRAND.turmeric)).toBeCloseTo(1, 10);
  });

  it('is symmetric', () => {
    expect(contrastRatio(BRAND.soil, BRAND.mist)).toBeCloseTo(
      contrastRatio(BRAND.mist, BRAND.soil),
      10,
    );
  });

  it('reproduces the two accessibility fixes the palette was corrected for', () => {
    // Raw brand turmeric as accent TEXT on the light papers was the first bug.
    expect(contrastRatio(BRAND.turmeric, PALETTES.dawn.paper)).toBeLessThan(4.5);
    // The darkened same-hue value is the fix.
    expect(contrastRatio(PALETTES.dawn.accent, PALETTES.dawn.paper)).toBeGreaterThanOrEqual(4.5);
    // Soil on a turmeric fill was the second bug: 4.27, just under AA.
    expect(contrastRatio(BRAND.soil, BRAND.turmeric)).toBeLessThan(4.5);
    // accentText is the fix.
    expect(
      contrastRatio(PALETTES.dawn.accentText, PALETTES.dawn.accentFill),
    ).toBeGreaterThanOrEqual(4.5);
  });
});

describe('relativeLuminance and flatten', () => {
  it('anchors luminance at the ends of the range', () => {
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 10);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 10);
  });

  it('returns the backdrop when the overlay is fully transparent', () => {
    expect(flatten('rgba(0, 0, 0, 0)', '#c8871e')).toBe('#c8871e');
  });

  it('returns the overlay when it is fully opaque', () => {
    expect(flatten('rgba(200, 135, 30, 1)', '#ffffff')).toBe('#c8871e');
  });

  it('produces an opaque result, since contrast against alpha is undefined', () => {
    expect(parseColor(flatten(PALETTES.dawn.scrim, '#ffffff')).a).toBe(1);
  });
});
