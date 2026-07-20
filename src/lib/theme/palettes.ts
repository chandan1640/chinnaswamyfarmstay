/**
 * The four hours of the day, and the colours the site wears in each.
 *
 * This is a faithful port of the original site's theme, recovered from the
 * codebase snapshot in `data/content.md`. The concept is "The Land at Every
 * Hour": the sky behind the page moves through dawn, noon, dusk and night, and
 * the paper and ink move with it.
 *
 * Two groups of colour, and the distinction matters:
 *
 *   BRAND tokens are constant. Soil, paddy, turmeric, mist, tank blue and
 *   laterite are the farm's palette and do not change with the hour. They are
 *   named after the things they came from, which is why `paddy` is a green and
 *   `laterite` is a red.
 *
 *   PHASE tokens change. The three sky stops, the two light washes, and the
 *   ink/paper pair are re-set on `:root` whenever the hour changes.
 *
 * Two deliberate departures from the original, both accessibility fixes that
 * the contrast gate in `palettes.test.ts` catches automatically:
 *
 *   `accent` is not raw turmeric on the light phases. Brand turmeric `#c8871e`
 *   measures 2.18 to 2.58 against the three light papers, so the original's
 *   turmeric eyebrows and small labels were failing AA badly. `#825814` is the
 *   same hue darkened until it clears 4.5 (5.33 / 5.08 / 4.52). On the night
 *   paper the brand value already clears at 5.2, so night keeps it.
 *
 *   `accentText` is `#2c231f`, not soil. Soil on a turmeric fill measures 4.27,
 *   which fails AA for the button labels it was being used for. This clears at
 *   5.08 and is visually indistinguishable at label sizes.
 *
 * Raw `turmeric` is still exported and still used for fills, rules and display
 * type, where the 3:1 large-text threshold applies and it passes comfortably.
 */

export const PHASES = ['dawn', 'noon', 'dusk', 'night'] as const;
export type Phase = (typeof PHASES)[number];

/**
 * Which side of the light/dark divide a phase sits on.
 *
 * Dawn, noon and dusk are dark ink on light paper; night inverts. Blending
 * continuously across that divide drives contrast through 1:1, so tokens only
 * interpolate within a class and hard-cut behind a veil between them. Note that
 * this makes dusk-to-night the only inversion going forward, and night-to-dawn
 * the only one coming back, so the site spends most of the loop drifting.
 */
export const LUMINANCE_CLASS: Record<Phase, 'light' | 'dark'> = {
  dawn: 'light',
  noon: 'light',
  dusk: 'light',
  night: 'dark',
};

/**
 * The farm's own colours. Constant across the day.
 *
 * These are the only hard-coded colour literals allowed anywhere in the project
 * outside this file, and even here they are named for what they are rather than
 * where they are used, so that a component asking for `paddy` is asking for the
 * green of a rice field rather than for "the secondary colour".
 */
export const BRAND = {
  /** Deep earth. The default ink on every light phase. */
  soil: '#3b2f2a',
  /** Rice green. Fields, and the land shapes in the hero. */
  paddy: '#6b7a3a',
  /** Harvest gold. Calls to action, rules, and the display accent. */
  turmeric: '#c8871e',
  /** Morning haze. The lightest paper. */
  mist: '#ede7d9',
  /** Irrigation teal. The cool accent, and the far water. */
  tankBlue: '#3e5c63',
  /** Red soil. Highlights and errors. */
  laterite: '#9c4a2f',
} as const;

export type ColorToken =
  | 'skyTop'
  | 'skyMid'
  | 'skyBottom'
  | 'lightWarm'
  | 'lightCool'
  | 'ink'
  | 'inkMuted'
  | 'paper'
  | 'paperRaised'
  | 'accent'
  | 'accentFill'
  | 'accentText'
  | 'hairline'
  | 'scrim';

export type Palette = Record<ColorToken, string>;

export type PaletteSpec = Palette & {
  /** Shown in the time control and in section markers. */
  label: string;
  /** The same word in Kannada. The farm is in Karnataka and the original said both. */
  kannada: string;
  colorScheme: 'light' | 'dark';
};

export const PALETTES: Record<Phase, PaletteSpec> = {
  /** Grey glass on the paddy, herons standing in it, the pump-house starting up. */
  dawn: {
    label: 'Dawn',
    kannada: 'ಮುಂಜಾನೆ',
    colorScheme: 'light',
    skyTop: '#5f6f86',
    skyMid: '#c69b6d',
    skyBottom: '#f0d9b8',
    lightWarm: 'rgba(200, 135, 30, 0.18)',
    lightCool: 'rgba(62, 92, 99, 0.14)',
    ink: '#3b2f2a',
    inkMuted: '#6a5850',
    paper: '#f4ecdd',
    paperRaised: '#fbf5ea',
    accent: '#825814',
    accentFill: '#c8871e',
    accentText: '#2c231f',
    hairline: '#d9cbb4',
    scrim: 'rgba(28, 20, 14, 0.72)',
  },

  /** Nothing moving but the heat off the yard. The flattest, brightest hour. */
  noon: {
    label: 'Noon',
    kannada: 'ಮಧ್ಯಾಹ್ನ',
    colorScheme: 'light',
    skyTop: '#8fb2c4',
    skyMid: '#c8d6cf',
    skyBottom: '#ede7d9',
    lightWarm: 'rgba(200, 135, 30, 0.05)',
    lightCool: 'rgba(62, 92, 99, 0.04)',
    ink: '#3b2f2a',
    inkMuted: '#665750',
    paper: '#ede7d9',
    paperRaised: '#f8f4ea',
    accent: '#825814',
    accentFill: '#c8871e',
    accentText: '#2c231f',
    hairline: '#d2c8b4',
    scrim: 'rgba(24, 26, 20, 0.72)',
  },

  /** Light goes copper, then blue. Lamps come on along the verandah. */
  dusk: {
    label: 'Dusk',
    kannada: 'ಸಂಜೆ',
    colorScheme: 'light',
    skyTop: '#3a3550',
    skyMid: '#9c4a2f',
    skyBottom: '#c8871e',
    lightWarm: 'rgba(200, 135, 30, 0.24)',
    lightCool: 'rgba(62, 92, 99, 0.2)',
    ink: '#2c231f',
    inkMuted: '#5d4a3f',
    paper: '#e8d9c4',
    paperRaised: '#f2e7d6',
    accent: '#825814',
    accentFill: '#c8871e',
    accentText: '#2c231f',
    hairline: '#cbb99e',
    scrim: 'rgba(30, 16, 8, 0.7)',
  },

  /**
   * The one inverted phase. Deep indigo over the hills, lamp amber in the house.
   * Deliberately not grey: this is a farm at night, not a dark-mode toggle.
   */
  night: {
    label: 'Night',
    kannada: 'ರಾತ್ರಿ',
    colorScheme: 'dark',
    skyTop: '#141a26',
    skyMid: '#25303a',
    skyBottom: '#3e5c63',
    lightWarm: 'rgba(200, 135, 30, 0.1)',
    lightCool: 'rgba(62, 92, 99, 0.28)',
    ink: '#ece4d3',
    inkMuted: '#a99f8d',
    paper: '#1c232b',
    paperRaised: '#232b34',
    // Brand turmeric already clears 4.5 against this paper, so night keeps it.
    accent: '#c8871e',
    accentFill: '#c8871e',
    accentText: '#2c231f',
    hairline: '#3a4552',
    scrim: 'rgba(6, 10, 16, 0.74)',
  },
};

/** Tokens that are interpolated between phases. */
export const COLOR_TOKENS: readonly ColorToken[] = [
  'skyTop',
  'skyMid',
  'skyBottom',
  'lightWarm',
  'lightCool',
  'ink',
  'inkMuted',
  'paper',
  'paperRaised',
  'accent',
  'accentFill',
  'accentText',
  'hairline',
  'scrim',
];

/** CSS custom property name for a token. `skyTop` becomes `--sky-top`. */
export function cssVarName(token: ColorToken): string {
  return '--' + token.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
}

/**
 * Minimum contrast ratios asserted at every sampled point around the loop.
 *
 * The sky stops and the two light washes are excluded on purpose: they are
 * backdrops behind a scrim, never a surface text sits directly on. Anything that
 * carries words sits on `paper` or `paperRaised`, and those are both tested.
 */
export const CONTRAST_FLOORS = {
  inkOnPaper: 4.5,
  inkOnPaperRaised: 4.5,
  inkMutedOnPaper: 4.5,
  inkMutedOnPaperRaised: 4.5,
  accentOnPaper: 4.5,
  accentOnPaperRaised: 4.5,
  accentTextOnAccentFill: 4.5,
  hairlineOnPaper: 1.2,
} as const;
