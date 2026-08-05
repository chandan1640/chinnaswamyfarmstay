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
 * deliberately offset for unbooked listings).
 *
 * WHAT IS DELIBERATELY ABSENT, AND MUST STAY ABSENT
 *
 * No `aggregateRating`, no `priceRange`, no `offers`. Prices live on Airbnb
 * where they are the live ones, and the rating this site used to carry (an
 * Airbnb figure) was removed at the owner's request on 2026-07-25. Structured
 * data is the easiest place in a codebase to state a number nobody checked, and
 * invented review markup is a manual-action risk with Google on top of being
 * untrue. `jsonld.test.ts` asserts all three stay out.
 *
 * The pool is also absent from `amenityFeature`, though the tank house has a
 * `Pool: Infinity pool` fact row. The word "infinity" appears nowhere on the
 * listing and the photographs show one wide shallow lined basin; see the local
 * NEEDED-INFO.md notes. A fact row a reader can weigh is one thing, a machine-
 * readable amenity claim is another.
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
import type {
  Accommodation,
  BreadcrumbList,
  FAQPage,
  Graph,
  LocationFeatureSpecification,
  LodgingBusiness,
  WebSite,
  WithContext,
} from 'schema-dts';

import { HOUSES, HOUSE_ORDER, houseHref } from '@/content/houses';
import { faqs } from '@/content/manifest';
import { NAV } from '@/content/nav';
import { OG_ALL, OG_CARDS, OG_HEIGHT, OG_WIDTH } from '@/content/og';
import { FARM_PHOTOS } from '@/content/photos';
import { AIRBNB_LISTINGS, CONTACT, GEO, SITE } from '@/content/site';
import type { HouseId, Route } from '@/content/types';

/** Absolute URL for a route path. `path` always starts with a slash. */
const absolute = (path: string): string => (path === '/' ? SITE.url : `${SITE.url}${path}`);

/* -------------------------------------------------------------------------- *
 * Amenities
 * -------------------------------------------------------------------------- */

/**
 * Which `HouseFact` labels become an `amenityFeature`, and what each is called
 * in schema.org's vocabulary.
 *
 * Keyed by fact label rather than written out per house, so an amenity can only
 * be asserted about a house that actually carries that row. `jsonld.test.ts`
 * checks the other direction too: every amenity emitted traces back to a real
 * row, so this map cannot outlive the facts it reads.
 *
 * NOT HERE, ON PURPOSE:
 * - `Pool`: the "infinity" claim is unsupported. See the header.
 * - `Listing`, `Size`, `Sleeps`, `Location`, `Airport`, `Landmark`: these are
 *   properties of the accommodation, not amenities, and are emitted as such.
 * - `Host`, `Meals`, `Water`, `Mobile network`: prose for a reader, with no
 *   honest schema.org equivalent. `Meals` says guests cook for themselves,
 *   which is the absence of a service rather than one.
 */
export const AMENITY_BY_LABEL: Readonly<Record<string, string>> = {
  Entrance: 'Private entrance',
  Kitchen: 'Kitchen',
  Workspace: 'Dedicated workspace',
  Parking: 'Free parking',
  Cooling: 'Air conditioning',
  Fire: 'Firepit',
  'Step-free': 'Step-free access',
  Pets: 'Pets allowed',
  'Hot water': 'Hot water',
  'Wi-Fi': 'Wi-Fi',
  Outdoor: 'Balcony and terrace',
};

function amenitiesFor(id: HouseId): LocationFeatureSpecification[] {
  return HOUSES[id].facts.flatMap((fact) => {
    const name = AMENITY_BY_LABEL[fact.label];
    return name ? [{ '@type': 'LocationFeatureSpecification' as const, name, value: true }] : [];
  });
}

/* -------------------------------------------------------------------------- *
 * The houses
 * -------------------------------------------------------------------------- */

/**
 * Room counts and capacity, per house.
 *
 * Written as numbers here because schema.org wants numbers and the facts are
 * prose ("One bedroom, one bathroom", "Up to 4: king, sofa bed, 2 mattresses").
 * Parsing those strings with a regex would be a clever way to be wrong the day
 * somebody rephrases one, so they are restated and `jsonld.test.ts` asserts the
 * prose still agrees with the numbers.
 *
 * `maxOccupancy` is set only for the tank house. Its listing says up to four;
 * the tree house's says one bed and nothing at all about how many people, so it
 * gets no `occupancy` rather than a guess.
 */
const HOUSE_NUMBERS: Record<HouseId, { bedrooms: number; bathrooms: number; maxOccupancy?: number }> = {
  'tank-house': { bedrooms: 1, bathrooms: 1, maxOccupancy: 4 },
  'tree-house': { bedrooms: 1, bathrooms: 1 },
};

function accommodationFor(id: HouseId): Accommodation {
  const house = HOUSES[id];
  const href = houseHref(id);
  const numbers = HOUSE_NUMBERS[id];
  const photos = FARM_PHOTOS.filter((photo) => photo.house === id);

  return {
    '@type': 'Accommodation',
    /*
     * One fragment, not two. This read `${absolute(href)}#accommodation`, and
     * `href` is already `/stay#tank-house`, so every accommodation identified
     * itself as `.../stay#tank-house#accommodation`. A URI has at most one
     * fragment, so that is not a URI, and `@id` is the one field a crawler uses
     * to decide whether two nodes are the same thing.
     */
    '@id': `${absolute('/stay')}#${id}-accommodation`,
    name: house.name,
    description: house.epithet,
    /**
     * `url` is our page and `sameAs` is the listing. Pointing `url` at Airbnb
     * would make the listing the canonical description of the house, which is
     * the arrangement this site exists to replace.
     */
    url: absolute(href),
    sameAs: AIRBNB_LISTINGS[id],

    /* The house's own photographs, 4:3 straight off the listing. The business
     * carries the 1.91:1 share cards, so between the two Google gets this place
     * in both of the shapes it asks for. */
    image: photos.map((photo) => absolute(photo.src)),

    numberOfRooms: numbers.bedrooms,
    numberOfBedrooms: numbers.bedrooms,
    numberOfBathroomsTotal: numbers.bathrooms,
    ...(numbers.maxOccupancy === undefined
      ? {}
      : {
          occupancy: {
            '@type': 'QuantitativeValue' as const,
            maxValue: numbers.maxOccupancy,
            unitCode: 'C62' /* schema.org's unit code for a person. */,
          },
        }),

    petsAllowed: true,
    amenityFeature: amenitiesFor(id),
  };
}

/* -------------------------------------------------------------------------- *
 * The graph
 * -------------------------------------------------------------------------- */

/** The farm, with the houses it contains. */
function lodgingBusiness(): LodgingBusiness {
  return {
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

    /* The same pin the Visit page links a human to. */
    hasMap: CONTACT.mapsUrl,

    telephone: CONTACT.phone,

    /* The five share cards. Real photographs of this property, already cut to
     * the 1.91:1 Google asks for. */
    image: OG_ALL.map((card) => absolute(card.url)),

    /* From `visitCopy.checkIn`: "Check-in after 12:00 PM, check-out before
     * 11:00 AM." ISO 8601 times, which is what schema.org's Time wants. */
    checkinTime: '12:00:00',
    checkoutTime: '11:00:00',

    /* Owner-confirmed 2026-07-24: allowed, no restrictions. */
    petsAllowed: true,

    // The property's own listing, which carries the property's name. The tree
    // house's listing hangs off its own `containsPlace` entry, not off here.
    sameAs: AIRBNB_LISTINGS['tank-house'],

    containsPlace: HOUSE_ORDER.map(accommodationFor),
  };
}

/**
 * The site itself, so a crawler has something to attach the name to that is not
 * the business.
 *
 * No `potentialAction`/`SearchAction`. There is no search on this site, and
 * declaring one that does not exist is the same class of claim as an invented
 * rating: it describes a thing a machine can go and fail to find.
 */
function webSite(): WebSite {
  return {
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE.name,
    description: SITE.tagline,
    url: SITE.url,
    inLanguage: SITE.lang,
    publisher: { '@id': `${SITE.url}/#farm` },
  };
}

/**
 * The home page's graph.
 *
 * Rendered once, on the home page. Repeating an identical `@id` on all five
 * routes is legal and buys nothing: crawlers reconcile on `@id`, so the extra
 * copies are bytes shipped to describe something already described. The inner
 * routes carry only their own breadcrumb, and `/visit` its FAQ.
 */
export function homeJsonLd(): Graph {
  return {
    '@context': 'https://schema.org',
    '@graph': [webSite(), lodgingBusiness()],
  };
}

/**
 * The seven questions from `manifest.faqs`, as `FAQPage`. Rendered on `/visit`,
 * where `FaqList` already shows the same seven to a reader.
 *
 * Worth knowing what this does and does not buy: since August 2023 Google shows
 * FAQ rich results only for government and health sites, so this will not win
 * snippet space. It is here because it is what the AI answer engines and the
 * non-Google crawlers read, and it costs a few hundred bytes on one route.
 */
export function faqJsonLd(): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${absolute('/visit')}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question' as const,
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer' as const, text: faq.a },
    })),
  };
}

/**
 * Home > This page.
 *
 * Two levels because the site is two levels deep. Labels come from `NAV` so the
 * crumb and the nav link can never disagree; a path that is not in `NAV` gets no
 * breadcrumb rather than an invented label.
 */
export function breadcrumbJsonLd(path: Route): WithContext<BreadcrumbList> | null {
  const item = NAV.find((entry) => entry.href === path);
  if (!item || path === '/') return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${absolute(path)}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem' as const, position: 1, name: 'Home', item: absolute('/') },
      { '@type': 'ListItem' as const, position: 2, name: item.label, item: absolute(path) },
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * Per-route metadata
 * -------------------------------------------------------------------------- */

/** Shared Open Graph fields. Restated on every route, from here. */
const OG_BASE = {
  siteName: SITE.name,
  locale: SITE.locale,
} as const;

export type PageMetadataInput = {
  /** Route path with a leading slash. `/` for the home page. */
  path: Route;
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
 * THE SHARE CARD comes from `OG_CARDS`, keyed by the same path. Every route has
 * one, it is a real photograph of this property cut to 1200x630 at build time,
 * and `width`/`height`/`alt` are stated rather than left for the platform to
 * work out: an unfurler that has to fetch the image to learn its shape often
 * gives up first and shows nothing.
 */
export function pageMetadata({
  path,
  title,
  description,
  standalone = false,
}: PageMetadataInput): Metadata {
  const card = OG_CARDS[path];
  const images = [{ url: card.url, width: OG_WIDTH, height: OG_HEIGHT, alt: card.alt }];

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
      images,
    },
    twitter: {
      /*
       * `summary_large_image`, not `summary`. The small card crops the
       * photograph to a thumbnail beside the text; the large one is the picture
       * with the text under it, which is the point of having a photograph.
       */
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}
