/**
 * Everything a machine reads about this site: the structured-data graph, and the
 * per-route `Metadata` builder that goes with it.
 *
 * WHY ONE LodgingBusiness AND NOT TWO
 *
 * The two houses are listed separately on Airbnb. Emitting two `LodgingBusiness`
 * entities, each with its own name and its own booking URL, would tell Google
 * exactly what Airbnb already tells it: that these are two unrelated properties.
 * So there is one business, the farm, and the houses hang off it as
 * `containsPlace` `Accommodation` nodes.
 *
 * WHY THERE IS NO ADDRESS AND NO GEO
 *
 * `address` (PostalAddress) and `geo` (GeoCoordinates) are both required for a
 * `LodgingBusiness` to be eligible for any local or lodging rich result, and both
 * are absent here on purpose. NOBODY ON THIS PROJECT HAS BEEN TOLD WHERE THE FARM
 * IS. The values in the recovered content file (an address off Mudigere Road in
 * Chikkamagaluru, coordinates to two decimal places) were demo text, and the
 * owner has confirmed they are wrong. Structured data asserting a fabricated
 * location to search engines is materially worse than structured data that is
 * merely incomplete: it is a machine-readable claim, made in a format designed to
 * be believed without a human reading it, that would route a guest to the wrong
 * district.
 *
 * Do not fill them in from the Airbnb map pin either. Airbnb deliberately offsets
 * the pin of an unbooked listing by a few hundred metres, so that number is known
 * to be wrong before anyone copies it. Get it from the owners. `telephone`,
 * `priceRange` and `image` are missing for the same reason.
 *
 * WHAT IS PUBLISHED IS THE CONFIRMED PART: the name, the site's own description
 * of itself, and that it is near Sarjapura in Bengaluru, Karnataka. That locality
 * goes in `areaServed` as free text rather than in a `PostalAddress`, because a
 * `PostalAddress` with only `addressLocality` filled in reads as an address that
 * lost its street rather than as a deliberate approximation.
 *
 * WHY THE HOUSE FACT LISTS ARE NOT IN THE GRAPH
 *
 * Most of `HouseContent.facts` is placeholder: step-free access, dogs, hot water,
 * meals. An `amenityFeature` asserting step-free access that turns out to be
 * wrong is a guest with a wheelchair arriving at a step. Nothing unverified is
 * published here. When the owner signs off, change the `placeholder()` calls in
 * `content/houses` to `verified()` first and add the features here second, in
 * that order.
 *
 * WHY `pageMetadata` LIVES IN THIS FILE
 *
 * Next merges metadata shallowly: a page that sets `openGraph` at all replaces
 * the root layout's `openGraph` wholesale, `siteName` and `locale` included.
 * Every route therefore has to restate the site-level Open Graph fields, and
 * restating them five times by hand is how two of them end up disagreeing. This
 * is the SEO surface of the project and it is one file.
 */

import type { Metadata } from 'next';
import type { Accommodation, LodgingBusiness, WithContext } from 'schema-dts';

import { isPlaceholder, valueOf } from '@/content/facts';
import { HOUSES, HOUSE_ORDER, houseHref } from '@/content/houses';
import { AIRBNB_LISTINGS, SITE } from '@/content/site';
import type { HouseId } from '@/content/types';

/** Absolute URL for a route path. `path` always starts with a slash. */
const absolute = (path: string): string =>
  path === '/' ? SITE.url : `${SITE.url}${path}`;

function accommodationFor(id: HouseId): Accommodation {
  const house = HOUSES[id];
  const href = houseHref(id);
  const listing = AIRBNB_LISTINGS[id];

  return {
    '@type': 'Accommodation',
    '@id': `${absolute(href)}#accommodation`,
    name: valueOf(house.name),
    description: valueOf(house.epithet),
    /**
     * `url` is our page and `sameAs` is the listing. Pointing `url` at Airbnb
     * would make the listing the canonical description of the house, which is
     * the arrangement this site exists to replace. `sameAs` is omitted entirely
     * when the listing URL is unverified: `sameAs` is an identity claim, and
     * claiming this house IS that page when nobody has watched the page resolve
     * is an assertion we cannot back.
     */
    url: absolute(href),
    ...(isPlaceholder(listing) ? {} : { sameAs: valueOf(listing) }),
  };
}

/**
 * The houses that can honestly be described to a machine.
 *
 * A house whose own NAME is a placeholder cannot be. Prakruthi Nilaya was
 * described to us verbally, its listing could not be found, and the spelling of a
 * proper noun is not something to infer from a URL slug. Publishing "Prakruthi
 * Nilaya (name to be confirmed)" as a schema.org `name` would put our open
 * question into a search result, where the caveat is the part that gets stripped.
 * The visitor-facing `/stay` page shows the house with its badge, because a
 * person can read a badge; a crawler cannot.
 *
 * A filter rather than a hardcoded list, so the day that name becomes
 * `verified()` in `content/houses` the house enters the graph with no change
 * here.
 */
const describableHouses = (): HouseId[] =>
  HOUSE_ORDER.filter((id) => !isPlaceholder(HOUSES[id].name));

/**
 * The farm, with the houses it contains.
 *
 * Rendered once, on the home page. Repeating an identical `@id` on all five
 * routes is legal and buys nothing: crawlers reconcile on `@id`, so the extra
 * copies are bytes shipped to describe something already described.
 */
export function farmJsonLd(): WithContext<LodgingBusiness> {
  const houses = describableHouses();

  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': `${SITE.url}/#farm`,
    name: SITE.name,
    description: SITE.tagline,
    url: SITE.url,

    /* Free text, and the most precise location anybody has confirmed. */
    areaServed: SITE.locality,

    /*
     * The one listing that has been read and corroborated. The second is left
     * out until somebody watches its URL resolve.
     */
    ...(isPlaceholder(AIRBNB_LISTINGS.chinnaswamy)
      ? {}
      : { sameAs: valueOf(AIRBNB_LISTINGS.chinnaswamy) }),

    /*
     * Omitted rather than emitted empty: an empty `containsPlace` array is not
     * silence, it is a claim that the business contains no accommodation.
     */
    ...(houses.length > 0 ? { containsPlace: houses.map(accommodationFor) } : {}),
  };
}

/** Shared Open Graph fields. Restated on every route, from here. */
const OG_BASE = {
  siteName: SITE.name,
  locale: SITE.locale,
} as const;

export type PageMetadataInput = {
  /** Route path with a leading slash. `/` for the home page. */
  path: string;
  title: string;
  description: string;
  /**
   * Set when `title` already contains the property's name, so the root layout's
   * `%s · Chinnaswamy Farm Stay` template does not say it twice. Only the home
   * page's SEO title is written to stand alone.
   */
  standalone?: boolean;
};

/**
 * Per-route metadata.
 *
 * No route builds this from search params. Reading a search param inside
 * `generateMetadata` marks the route dynamic, and every page on this site would
 * drop out of static rendering to produce a title that never varies.
 *
 * TODO(owner): no `images` anywhere. The only pictures that exist are generated
 * placeholders with the panorama node id burned into them, and a social card
 * reading "tank-outside" is worse than a social card with no picture at all. Add
 * an `images` entry here, once, when the real photographs land.
 */
export function pageMetadata({
  path,
  title,
  description,
  standalone = false,
}: PageMetadataInput): Metadata {
  return {
    title: standalone ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...OG_BASE,
      /*
       * `website` on every route, the four that are not the home page included.
       * `article` implies a publication date and an author, and none of these
       * pages has either: they are the standing description of a place, not
       * posts.
       */
      type: 'website',
      // Always absolute: `og:site_name` is already on the card, so the template
      // suffix would repeat the property's name directly beneath itself.
      title: { absolute: title },
      description,
      url: path,
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}
