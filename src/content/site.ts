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
 * `SITE.url` is still the reserved `.example` domain: the production domain has
 * not been decided, and `.example` (RFC 2606) can never resolve to somebody
 * else's site. Set it before launch or every canonical URL points nowhere.
 */

import type { HouseId } from '@/content/types';

/** Booking links by house. Read by `AirbnbCta` and by the JSON-LD `sameAs`. */
export const AIRBNB_LISTINGS: Record<HouseId, string> = {
  chinnaswamy: 'https://www.airbnb.co.in/rooms/1405445302282631372',
  /**
   * Linked by room id, deliberately, not by the `/h/prakruthinilaya` vanity slug.
   *
   * This listing's title changes, and it is currently published as "Farm House
   * Bangalore" rather than as Prakruthi Nilaya. A vanity slug is derived from
   * the title, so it breaks on the next rename. The numeric room id does not.
   * For the same reason, the name this site gives the house is our own (see
   * `HOUSES`) and is never read from the live listing title.
   */
  'prakruthi-nilaya': 'https://www.airbnb.co.in/rooms/598228914902452982',
};

/**
 * Identity, in the plain-string form the metadata APIs need.
 *
 * `tagline` appears in `<meta name="description">` and in the JSON-LD: small,
 * near Sarjapura, built inside an old stone water tank.
 */
export const SITE = {
  name: 'Chinnaswamy Farm Stay',
  shortName: 'Chinnaswamy',
  tagline:
    'A small farm stay near Sarjapura, outside Bengaluru, in a house built inside an eighty year old stone water tank.',
  /** Where it is, in the words a person would use. Not an address. */
  locality: 'near Sarjapura, Bengaluru, Karnataka',
  /**
   * Origin with no trailing slash. Callers concatenate a path onto it.
   * Still the reserved placeholder domain; see the header comment.
   */
  url: 'https://domain-to-be-confirmed.example',
  airbnb: AIRBNB_LISTINGS,
  /** Indian English. Used for `og:locale` and the `<html lang>` attribute. */
  locale: 'en_IN',
  lang: 'en-IN',
} as const;

/**
 * How to reach the farm and the people who run it.
 *
 * The address and phone were owner-confirmed on 2026-07-21 (cross-checked
 * against Lodging World, Justdial, Tripadvisor and Trippflix). The coordinates
 * arrived on 2026-07-23 as a Google Maps pin shared by the owner: the property
 * itself, its gate about 50 metres from the house. WhatsApp is the same number
 * as the phone. There is no public email address and no Instagram handle; those
 * fields were removed rather than invented, because a fabricated contact detail
 * routes real guests to nobody.
 */
export const CONTACT = {
  addressLines: ['Chinnaswamy Farm Stay', 'B. Hosahalli, Sarjapura', 'Bengaluru, Karnataka 562125'],
  coordinates: '12°50\'38.2"N 77°45\'33.6"E',
  phone: '+91 94481 79881',
  /** Same number as the phone. */
  whatsapp: '+91 94481 79881',
  /**
   * The documented `maps/search` URL scheme, carrying the exact decimals from
   * the owner's shared pin. The link the owner sent resolved to the same spot
   * but embedded a dated session token (`g_ep=...`), which is the kind of URL
   * that works today and is not a thing to bet a guest's arrival on. This form
   * is Google's published stable scheme for exactly this job.
   */
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=12.8439531%2C77.7593231',
} as const;

/**
 * The same pin as `CONTACT.coordinates`, in decimal degrees, for machine
 * surfaces (the JSON-LD `GeoCoordinates`, and the `mapsUrl` above). One fact,
 * written twice, because schema.org wants numbers and a person reads DMS.
 * They can only drift if someone edits one and ignores this sentence.
 */
export const GEO = { latitude: 12.8439531, longitude: 77.7593231 } as const;
