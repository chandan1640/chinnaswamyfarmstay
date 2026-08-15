/**
 * The shape of everything written on this site.
 *
 * Copy lives in typed TypeScript modules rather than MDX or a CMS. The layouts
 * here are bespoke (a four-phase ambient theme), so an MDX author
 * would end up writing JSX invocations anyway, and a mistyped component name
 * fails the production build with an error a non-developer cannot read. A typed
 * object gives you quoted strings inside a file whose shape cannot drift, plus a
 * build error that names the exact missing field and its line.
 *
 * Everything here is a plain string. The provenance-wrapper system (`Fact<T>`,
 * `verified()`, `placeholder()`) that used to distinguish confirmed claims from
 * assumed ones was removed at the owner's request; content that was previously
 * marked unconfirmed has been filled in with assumed copy. The record of which
 * lines are assumptions lives in the local NEEDED-INFO.md notes.
 */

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

/** Title and description for the document head. */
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

/**
 * A thing to do on the farm, as an atmosphere card (not a bookable, priced
 * offering). Deliberately just a title and a verse: the section describes what
 * is here to notice and do, grounded in confirmed features, and never invents a
 * tour with a duration or a price.
 */
export type ThingToDo = {
  id: string;
  title: string;
  body: string;
};

/**
 * The four seasonal keys, ported verbatim from the original along with their
 * Kannada. These four words are the spine of the home page's rhythm strip and
 * the story page's timeline, and they are correct Kannada, so they carry over
 * unchanged.
 */
export type SeasonKey = 'DAWN' | 'MONSOON' | 'HARVEST' | 'DUSK';

export type SeasonStep = {
  key: SeasonKey;
  /** Kannada for the key. Design, not fact. */
  kannada: string;
  title: string;
  body: string;
};

export type Faq = {
  q: string;
  a: string;
};

/** One of the three cards under the story. */
export type ValueCard = {
  title: string;
  body: string;
};

/**
 * The two houses, keyed by what the owner calls them (2026-08-02): the tank
 * house and the tree house. The second was called `prakruthi-nilaya` until
 * then, after a name this project invented and the owner does not use.
 */
export type HouseId = 'tank-house' | 'tree-house';

/** One line in a house's fact list. */
export type HouseFact = {
  label: string;
  value: string;
};

export type HouseContent = {
  id: HouseId;
  /** The name as it appears on Airbnb. */
  name: string;
  /** For nav, buttons and anywhere the full name will not fit. */
  shortName: string;
  /** One line, the house in its own words. */
  epithet: string;
  /** The heading over this house's block on `/stay`. */
  headline: string;
  /** Body copy, one entry per paragraph. */
  body: string[];
  /** Short factual lines, shown as a list. */
  facts: HouseFact[];
  /** Key into `SITE.airbnb`. The URL itself lives in exactly one file. */
  airbnb: HouseId;
};

/**
 * One photograph the site actually shows.
 *
 * `public/airbnb-photos/<house>/` holds more than this: every image on each
 * listing was pulled down as source material. A photo appears here only once
 * somebody has looked at it and written what is in it, because the alt text on
 * this site is content and not a filename echoed back.
 */
export type Photo = {
  /** Path under `public`, from the site root. */
  src: string;
  /** Which house's land it was taken on. Also how the page groups them. */
  house: HouseId;
  /**
   * What is in the frame, for anyone who cannot see it. Never decorative, and
   * never rendered: the photographs on `/farm` carry no visible captions.
   */
  alt: string;
  /**
   * The file's real pixel size.
   *
   * Stated per photograph rather than assumed, because these are not one shape:
   * the tank house set is 1200x900, most of the tree house set is 1200x900 or
   * 1200x800, and a few are neither. `PhotoGrid` used to hand `next/image` a
   * hardcoded 1200x900 for all of them, which is simply false data in the DOM.
   * `scripts/verify-photos.mjs` asserts these against the actual files in
   * `prebuild`, so they cannot drift from what is on disk.
   */
  width: number;
  height: number;
};
