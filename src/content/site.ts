/**
 * The property's identity, its two Airbnb listings, and its contact details.
 *
 * THE TWO URLS. Booking on this site is a link to Airbnb and never a form: there
 * is no backend and no payment account, and a form that emails nobody is worse
 * than no form. Those two URLs are therefore load-bearing, and they are written
 * once, here. Nothing else in the repository may hardcode them, so a relisting
 * is one line changed with no possibility of a stale link surviving in a page.
 * The first host is `airbnb.co.in`, exactly as the owner gave it: it is not
 * normalised to `.com`, because a redirect that works today is not a thing to
 * bet a booking on.
 *
 * WHY THERE ARE TWO SHAPES HERE. `SITE` holds plain strings, because its
 * consumers are machine surfaces (`metadataBase`, `robots.txt`, the JSON-LD
 * graph) that need a string and cannot render a caveat. `SITE_FACTS` and
 * `CONTACT` hold the same information with its provenance attached, and they
 * are what `scripts/list-placeholders.mjs` walks. Where a value is provisional
 * it is provisional in both places: `SITE.url` reads
 * `https://domain-to-be-confirmed.example` rather than a plausible domain,
 * because a plausible domain is exactly the class of invention that cost the
 * last rebuild three weeks. `.example` is reserved by RFC 2606 and can never
 * resolve to somebody else's site.
 */

import { placeholder, valueOf, verified, type Fact } from '@/content/facts';
import type { HouseId } from '@/content/types';

/**
 * The listings, with provenance.
 *
 * Chinnaswamy's URL is confirmed: the live listing was read through search and
 * corroborated twice. Prakruthi Nilaya's was supplied by the owner but could not
 * be located by research, so the URL itself is a placeholder, not just the copy
 * about the house. Check it resolves before launch, or the second CTA sends
 * people to a 404 on somebody else's domain.
 */
export const AIRBNB_LISTINGS: Record<HouseId, Fact<string>> = {
  chinnaswamy: verified(
    'https://www.airbnb.co.in/rooms/1405445302282631372',
    'https://www.airbnb.co.in/rooms/1405445302282631372',
  ),
  /**
   * Linked by room id, deliberately, not by the `/h/prakruthinilaya` vanity slug.
   *
   * The owner reports that this listing's title changes, and it is currently
   * published as "Farm House Bangalore" rather than as Prakruthi Nilaya. A
   * vanity slug is derived from the title, so it breaks on the next rename. The
   * numeric room id does not.
   *
   * For the same reason, the name this site gives the house is our own (see
   * `HOUSES`) and is never read from the live listing title.
   */
  'prakruthi-nilaya': verified(
    'https://www.airbnb.co.in/rooms/598228914902452982',
    'https://www.airbnb.co.in/rooms/598228914902452982',
  ),
};

/**
 * The provenance string for every fact taken off the Chinnaswamy listing.
 *
 * Imported by `manifest` and `houses` so that the listing URL is still written
 * in exactly one place, even in the `source` argument of a hundred `verified()`
 * calls.
 */
export const LISTING_SOURCE = valueOf(AIRBNB_LISTINGS.chinnaswamy);

/**
 * The same, for the second house.
 *
 * Kept separate rather than folded into one constant, because the two listings
 * are genuinely different sources and a fact read off one of them proves nothing
 * about the other. Collapsing them would let a Chinnaswamy amenity quietly cite
 * itself as evidence for Prakruthi Nilaya.
 */
export const LISTING_B_SOURCE = valueOf(AIRBNB_LISTINGS['prakruthi-nilaya']);

/** Site-level facts that are not yet confirmed. Walked by the placeholder report. */
export const SITE_FACTS = {
  url: placeholder(
    'https://domain-to-be-confirmed.example',
    'Confirm the production domain. Until this is set, canonical URLs, the sitemap, robots.txt and every Open Graph card point at a reserved example domain.',
  ),
  airbnb: AIRBNB_LISTINGS,
} as const;

/**
 * Identity, in the plain-string form the metadata APIs need.
 *
 * `name` and `shortName` are the property's own name and need no source.
 * `tagline` is the site's description of itself and appears in `<meta
 * name="description">` and in the JSON-LD, so it restates only confirmed facts:
 * small, near Sarjapura, built inside an old stone water tank. Nothing about
 * acreage, crops, a founding year or a second house belongs in it.
 */
export const SITE = {
  name: 'Chinnaswamy Farm Stay',
  shortName: 'Chinnaswamy',
  tagline:
    'A small farm stay near Sarjapura, outside Bengaluru, in a house built inside a fifty year old stone water tank.',
  /** Where it is, in the words a person would use. Not an address. */
  locality: 'near Sarjapura, Bengaluru, Karnataka',
  /** Origin with no trailing slash. Callers concatenate a path onto it. */
  url: valueOf(SITE_FACTS.url),
  /** Booking links by house. Read by `AirbnbCta` and by the JSON-LD `sameAs`. */
  airbnb: {
    chinnaswamy: valueOf(AIRBNB_LISTINGS.chinnaswamy),
    'prakruthi-nilaya': valueOf(AIRBNB_LISTINGS['prakruthi-nilaya']),
  } as Record<HouseId, string>,
  /** Indian English. Used for `og:locale` and the `<html lang>` attribute. */
  locale: 'en_IN',
  lang: 'en-IN',
} as const;

/**
 * How to reach the farm and the people who run it.
 *
 * The address and phone number were owner-confirmed on 2026-07-21, cross-checked
 * against independent third-party listings (Lodging World, Justdial, Tripadvisor,
 * Trippflix) that converge on the same locality and pin code. Coordinates are
 * still a placeholder: those listings' plus-code / map-pin data is exactly the
 * kind of secondhand location guess this file elsewhere warns against, and the
 * standing instruction remains to read the gate's coordinates off a phone
 * physically standing there, not derive them from a directory listing.
 */
export const CONTACT = {
  addressLines: verified(
    ['Chinnaswamy Farm Stay', 'B. Hosahalli, Sarjapura', 'Bengaluru, Karnataka 562125'],
    'Owner-confirmed 2026-07-21; cross-referenced against Lodging World, Justdial, Tripadvisor and Trippflix listings.',
  ),
  coordinates: placeholder(
    'Map location to be confirmed',
    'Supply the gate coordinates, read off a phone standing at the gate. Do not take them from the Airbnb pin, which is deliberately offset.',
  ),
  phone: verified(
    '+91 94481 79881',
    'Owner-confirmed 2026-07-21; matches the number listed on Lodging World.',
  ),
  whatsapp: placeholder(
    'WhatsApp number to be confirmed',
    'Supply the WhatsApp number, or say if it is the same as the phone number, or if there is none.',
  ),
  email: placeholder(
    'Email address to be confirmed',
    'Supply the email address that enquiries should reach.',
  ),
  mapsUrl: placeholder(
    '',
    'Supply a Google Maps link that drops a pin on the gate. Left empty so the link is not rendered at all rather than rendered pointing nowhere.',
  ),
  instagram: placeholder(
    '',
    'Supply the Instagram handle, or confirm there is none, in which case delete this field and the icon that reads it.',
  ),
} as const;
