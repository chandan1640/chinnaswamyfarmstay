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
 * ADDRESS, GEO AND TELEPHONE come from `CONTACT`: the postal address and phone
 * were owner-confirmed on 2026-07-21, and the map pin arrived from the owner on
 * 2026-07-23 (the property itself, gate ~50m off, not the Airbnb pin, which is
 * deliberately offset for unbooked listings). `priceRange` and `image` remain
 * absent: prices live on Airbnb where they are the live ones, and the only
 * pictures are generated placeholders.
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

import { HOUSES, HOUSE_ORDER, houseHref } from '@/content/houses';
import { AIRBNB_LISTINGS, CONTACT, GEO, SITE } from '@/content/site';
import type { HouseId } from '@/content/types';

/** Absolute URL for a route path. `path` always starts with a slash. */
const absolute = (path: string): string =>
  path === '/' ? SITE.url : `${SITE.url}${path}`;

function accommodationFor(id: HouseId): Accommodation {
  const house = HOUSES[id];
  const href = houseHref(id);

  return {
    '@type': 'Accommodation',
    '@id': `${absolute(href)}#accommodation`,
    name: house.name,
    description: house.epithet,
    /**
     * `url` is our page and `sameAs` is the listing. Pointing `url` at Airbnb
     * would make the listing the canonical description of the house, which is
     * the arrangement this site exists to replace.
     */
    url: absolute(href),
    sameAs: AIRBNB_LISTINGS[id],
  };
}

/**
 * The farm, with the houses it contains.
 *
 * Rendered once, on the home page. Repeating an identical `@id` on all five
 * routes is legal and buys nothing: crawlers reconcile on `@id`, so the extra
 * copies are bytes shipped to describe something already described.
 */
export function farmJsonLd(): WithContext<LodgingBusiness> {
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': `${SITE.url}/#farm`,
    name: SITE.name,
    description: SITE.tagline,
    url: SITE.url,

    /* The locality in the words a person would use; the address is the formal form. */
    areaServed: SITE.locality,

    /*
     * Structured restatement of `CONTACT.addressLines`, which the footer and
     * contact panel render line by line. Schema.org wants fields and a person
     * reads lines, so the one owner-confirmed address is written in both
     * shapes; a change to one is a change to the other.
     */
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'B. Hosahalli, Sarjapura',
      addressLocality: 'Bengaluru',
      addressRegion: 'Karnataka',
      postalCode: '562125',
      addressCountry: 'IN',
    },

    geo: { '@type': 'GeoCoordinates', ...GEO },

    telephone: CONTACT.phone,

    // The property's own listing, which carries the property's name. The tree
    // house's listing hangs off its own `containsPlace` entry, not off here.
    sameAs: AIRBNB_LISTINGS['tank-house'],

    containsPlace: HOUSE_ORDER.map(accommodationFor),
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
