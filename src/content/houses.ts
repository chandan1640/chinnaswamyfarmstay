/**
 * The two houses, as data.
 *
 * They are listed separately on Airbnb but presented here as two houses of one
 * farm. Chinnaswamy Farm Stay's copy rests on its live listing; much of
 * Prakruthi Nilaya's copy, and a handful of Chinnaswamy's amenity lines, are
 * assumed rather than sourced; the local NEEDED-INFO.md notes record which.
 * Correct them against the owner's answers as they come in.
 */

import type { HouseContent, HouseId } from '@/content/types';

/** Display order on `/stay`, and in the JSON-LD graph. */
export const HOUSE_ORDER: HouseId[] = ['chinnaswamy', 'prakruthi-nilaya'];

/**
 * Where a house lives on the site.
 *
 * Both houses are sections of `/stay` rather than routes of their own. Kept as
 * a function so that promoting either to `/stay/[house]` later is one edit here
 * rather than a search for hardcoded fragments.
 *
 * `houseAnchor` is the fragment on its own, for a link from `/stay` to itself.
 * A bare `#id` is a same-document navigation whatever the query string is;
 * `/stay#id` is only same-document when the query happens to match, so an
 * in-page jump built out of `houseHref` reloads the page the moment anything
 * puts a parameter on the URL.
 */
export const houseAnchor = (id: HouseId): string => `#${id}`;
export const houseHref = (id: HouseId): string => `/stay${houseAnchor(id)}`;

/**
 * The bilingual numeral each house is introduced by, mirroring the seasons
 * timeline's code + Kannada pair. It is positional, which is why it lives
 * beside `HOUSE_ORDER` rather than in a house's own content: it says
 * which-of-the-set, not anything about the house.
 *
 * Three entries for two houses, deliberately. A third is expected, and
 * `houseOrdinal` returns `undefined` past the end rather than reading off it.
 */
export const HOUSE_ORDINALS = [
  { code: 'ONE', kannada: 'ಒಂದು' },
  { code: 'TWO', kannada: 'ಎರಡು' },
  { code: 'THREE', kannada: 'ಮೂರು' },
] as const;

export type HouseOrdinal = (typeof HOUSE_ORDINALS)[number];

export const houseOrdinal = (index: number): HouseOrdinal | undefined => HOUSE_ORDINALS[index];

/**
 * "two", for prose that counts the houses. Taken from the ordinals rather than
 * written down anywhere, so the day a third house is added no sentence on the
 * site is left claiming there are two.
 */
export const houseCountWord = (): string =>
  (houseOrdinal(HOUSE_ORDER.length - 1)?.code ?? String(HOUSE_ORDER.length)).toLowerCase();

/** "Chinnaswamy and Prakruthi Nilaya". Grows a serial comma at three. */
export const houseNameList = (): string => {
  const names = HOUSE_ORDER.map((id) => HOUSES[id].shortName);
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

export const HOUSES: Record<HouseId, HouseContent> = {
  chinnaswamy: {
    id: 'chinnaswamy',
    name: 'Chinnaswamy Farm Stay',
    shortName: 'Chinnaswamy',
    epithet: 'One bedroom, inside the walls of an eighty year old stone water tank.',
    headline: 'The house in the tank',
    body: [
      'The tank held water for eighty years before it held anybody. The stone walls are the ones that were always here; what is new is the Mangalore tile roof over them and the single bedroom underneath. From outside it still reads as what it was.',
      'It is small, and the listing says so first: one bedroom, one bathroom, a kitchen, a private entrance, air conditioning for the months that need it, and a place to build a fire for the evenings that want one. There is a pond on the land, made rather than found, and the birds treat it as theirs.',
      'The pool is where the afternoon tends to end.',
    ],
    facts: [
      { label: 'Size', value: 'One bedroom, one bathroom' },
      { label: 'Sleeps', value: 'Up to 4: king, sofa bed, 2 mattresses' },
      { label: 'Host', value: 'Srinath' },
      { label: 'Entrance', value: 'Private entrance' },
      { label: 'Kitchen', value: 'Yes, in the house' },
      { label: 'Workspace', value: 'Dedicated workspace' },
      { label: 'Parking', value: 'Free; accessible parking marked' },
      { label: 'Cooling', value: 'Air conditioned' },
      { label: 'Fire', value: 'A spot to build one' },
      { label: 'Pool', value: 'Infinity pool' },
      { label: 'Water', value: 'Man-made pond on the land' },
      { label: 'Airport', value: '~54km from Kempegowda airport' },
      { label: 'Landmark', value: '~2km to Azim Premji Univ.' },
      { label: 'Step-free', value: 'No steps, parking to door or in' },
      { label: 'Pets', value: 'Welcome, no restrictions; land is wire-fenced' },
      { label: 'Hot water', value: 'Available all day' },
      { label: 'Meals', value: 'Cook in the kitchen, or order in online' },
      { label: 'Wi-Fi', value: 'Air Fibre, ~300 Mbps' },
      { label: 'Mobile network', value: 'Jio and Airtel both work well' },
    ],
    /** The four confirmed-feature viewpoints. See `content/panoramas`. */
    panoramaNodeIds: ['pond', 'tank-outside', 'tank-inside', 'pool'],
    startNodeId: 'tank-outside',
    airbnb: 'chinnaswamy',
  },

  'prakruthi-nilaya': {
    id: 'prakruthi-nilaya',
    /**
     * The name is ours, and deliberately so: the live listing is currently
     * published as "Farm House Bangalore" and the title reportedly changes, so
     * the site never reads the house's name off Airbnb.
     */
    name: 'Prakruthi Nilaya',
    shortName: 'Prakruthi Nilaya',
    epithet: 'The second house: two bedrooms, a terrace, and the long view over the farm.',
    headline: 'The house on the rise',
    body: [
      'Prakruthi Nilaya sits a short walk from the tank house, on the higher ground of the same land. Two bedrooms, a full kitchen, and a balcony that runs the width of the upper floor; the terrace above it is where the evening goes.',
      'Where the tank house is built into something old, this one is built for the view: from the terrace the farm lays itself out below, pond and pool and the tank the other house lives in, with Sarjapura\'s fields running out behind them.',
    ],
    facts: [
      { label: 'Listing', value: 'On Airbnb as "Farm House Bangalore" (title changes)' },
      { label: 'Location', value: 'Sarjapura, Bengaluru, Karnataka' },
      { label: 'Size', value: 'Two bedrooms, two bathrooms' },
      { label: 'Cooling', value: 'Air conditioned' },
      { label: 'Outdoor', value: 'Balcony and a terrace' },
      { label: 'Parking', value: 'Free private parking' },
      { label: 'View', value: 'The farm below: pond, pool and the tank house' },
      { label: 'Step-free', value: 'Ground floor; rest up a flight' },
      { label: 'Pets', value: 'Welcome, no restrictions; land is wire-fenced' },
      { label: 'Meals', value: 'Cook in the kitchen, or order in online' },
    ],
    /**
     * Both of these viewpoints are generated placeholders: the house has not
     * been photographed yet. See `content/panoramas`.
     */
    panoramaNodeIds: ['prakruthi-approach', 'prakruthi-view'],
    startNodeId: 'prakruthi-approach',
    airbnb: 'prakruthi-nilaya',
  },
};
