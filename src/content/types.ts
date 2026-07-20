/**
 * The shape of everything written on this site.
 *
 * Copy lives in typed TypeScript modules rather than MDX or a CMS. The layouts
 * here are bespoke (a four-phase ambient theme, a 360 tour), so an MDX author
 * would end up writing JSX invocations anyway, and a mistyped component name
 * fails the production build with an error a non-developer cannot read. A typed
 * object gives you quoted strings inside a file whose shape cannot drift, plus a
 * build error that names the exact missing field and its line.
 *
 * THE ONE RULE THIS FILE ENFORCES. Anything that asserts something about the
 * real property is typed `Fact<string>`, never `string`. That is not decoration:
 * the previous rebuild ran on a recovered content file whose invented address,
 * acreage and founding year were indistinguishable from real ones, and it got
 * three quarters of the way to launch before anyone noticed. A `Fact` cannot be
 * written without naming a source or admitting it is a placeholder, and
 * `scripts/list-placeholders.mjs` prints every admission.
 *
 * Plain `string` survives in exactly three places, all of them non-factual:
 * headline and label copy (`heroCopy.line1`, CTA labels), the Kannada season
 * words, and SEO strings. See the note on `Seo` for why the last one is
 * deliberately not a `Fact`.
 */

import type { Fact } from '@/content/facts';
import type { Phase } from '@/lib/theme/palettes';

export type { Phase };

/** Copy that rewrites itself as the light changes. Keyed by the four phases. */
export type PhaseText = Record<Phase, string>;

/**
 * Every route on the site. A union rather than `string`, so a typo in a nav
 * entry or a CTA target fails typecheck instead of shipping a 404.
 */
export type Route = '/' | '/farm' | '/stay' | '/story' | '/visit';

/** One entry in the primary nav. See `content/nav`. */
export type NavItem = {
  readonly href: Route;
  readonly label: string;
};

/**
 * Title and description for the document head.
 *
 * Deliberately plain strings, not `Fact`s, and the rule that comes with that:
 * NOTHING UNVERIFIED MAY APPEAR HERE. A search result is read by people who
 * cannot see the provisional badge, cannot see the page, and will act on the
 * snippet alone. If a fact is not confirmed, leave it out of the description
 * rather than writing it here with a caveat that Google will strip.
 */
export type Seo = {
  /** Plain and factual, in the words people actually search. Not the poetic H1. */
  title: string;
  description: string;
};

/**
 * The small bilingual rule that opens a section, ported from the original's
 * `SectionMarker`: a phase or season word in English over its Kannada.
 */
export type SectionMarker = {
  /** DAWN, NOON, HARVEST. Uppercase in the design, so uppercase here. */
  code: string;
  /** Kannada for the same word. Rendered with `lang="kn"`. */
  kannada: string;
  title: string;
};

/** A farm-stay experience or package. */
export type Experience = {
  id: string;
  name: Fact<string>;
  /** "Full day, 8 hrs". Free text, because the shapes differ per experience. */
  duration: Fact<string>;
  /** Never write a rupee figure nobody has confirmed. */
  priceFrom: Fact<string>;
  blurb: Fact<string>;
  includes: Fact<string[]>;
};

/**
 * The four seasonal keys, ported verbatim from the original along with their
 * Kannada. These four words are the spine of the home page's rhythm strip and
 * the story page's timeline, and they are correct Kannada, so they carry over
 * unchanged. Everything written underneath them does not.
 */
export type SeasonKey = 'DAWN' | 'MONSOON' | 'HARVEST' | 'DUSK';

export type SeasonStep = {
  key: SeasonKey;
  /** Kannada for the key. Design, not fact. */
  kannada: string;
  title: Fact<string>;
  body: Fact<string>;
};

export type Faq = {
  /**
   * The question. A plain string: a question asserts nothing, and these are the
   * questions guests actually ask.
   */
  q: string;
  a: Fact<string>;
};

/** One of the three cards under the story. */
export type ValueCard = {
  title: Fact<string>;
  body: Fact<string>;
};

export type HouseId = 'chinnaswamy' | 'prakruthi-nilaya';

/**
 * One line in a house's fact list.
 *
 * The old model carried a separate `confirm?: boolean`. It is gone, because two
 * fields expressing the same thing eventually disagree: `isPlaceholder(value)`
 * IS the confirm flag now, and it cannot drift from the value it describes.
 * Renderers should show unconfirmed lines as visibly provisional rather than
 * hiding them, so the owner sees what is outstanding on the live page.
 */
export type HouseFact = {
  label: string;
  value: Fact<string>;
};

export type HouseContent = {
  id: HouseId;
  /** The name as it appears on Airbnb. */
  name: Fact<string>;
  /** For nav, buttons and anywhere the full name will not fit. */
  shortName: string;
  /** One line, the house in its own words. */
  epithet: Fact<string>;
  /** The heading over this house's block on `/stay`. */
  headline: Fact<string>;
  /** Body copy, one entry per paragraph. */
  body: Fact<string>[];
  /** Short factual lines, shown as a list. */
  facts: HouseFact[];
  /** Viewpoints in `content/panoramas` that belong to this house. */
  panoramaNodeIds: string[];
  /** Which panorama the tour opens on for this house. */
  startNodeId: string;
  /** Key into `SITE.airbnb`. The URL itself lives in exactly one file. */
  airbnb: HouseId;
};

/** A single 360 viewpoint. */
export type PanoNode = {
  /** Also the directory name under `public/panoramas`. Keep them identical. */
  id: string;
  /** Which house this viewpoint belongs to, or the land that holds both. */
  house: HouseId | 'land';
  /** Shown in the viewer chrome and announced to screen readers. */
  name: string;
  /**
   * Describes the view for anyone who cannot see it. Never decorative.
   *
   * Every one of these currently describes an image that has not been taken:
   * the files under `public/panoramas` are generated placeholders. So the alt
   * text says what the viewpoint is, in terms of features the listing confirms,
   * and stops there. Rewrite each one against the real photograph when it
   * lands, not before.
   */
  alt: string;
  /** Opening direction in radians. Point it at the reason the node exists. */
  defaultYaw: number;
  /** Phases with a real image. `[]` means only `default.webp` exists. */
  variants: Phase[];
  /** Outgoing links, resolved into virtual-tour arrows. */
  links: { nodeId: string; yaw: number; label: string }[];
  /** Deferred behind a click rather than loaded on scroll. */
  clickToEnter?: boolean;
  /**
   * True when the viewpoint itself is unconfirmed: nobody on this project has
   * been told it exists. Renderers should label these, and the tour should not
   * present them as a walk through a place anyone has verified.
   */
  provisional?: boolean;
};
