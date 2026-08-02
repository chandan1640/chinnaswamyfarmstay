/**
 * The two houses, as data.
 *
 * WHAT THEY ARE CALLED. The owner calls them the tank house and the tree house
 * (2026-08-02), and those are now the names on this site. The Airbnb titles
 * ("Chinnaswamy Farm Stay" and "Farm House Bangalore") are kept as a fact row
 * on each house, because that is what a guest sees when the link opens, and
 * Chinnaswamy Farm Stay stays the name of the property as a whole.
 *
 * The second house was called "Prakruthi Nilaya" here until then. That name was
 * this project's invention, was never confirmed against anything written down,
 * and the owner does not use it. It is gone, including from the URL fragment.
 *
 * The tank house's copy rests on its live listing. The tree house's rests on its
 * live listing too, read on 2026-08-02, and on nothing else: the invented copy
 * that used to fill it out (higher ground, a short walk from the tank house, two
 * bedrooms, a balcony the width of the upper floor, a view over the pond and the
 * pool) came out when the listing turned out to say one bedroom. The local
 * NEEDED-INFO.md notes record what is still missing.
 */

import type { HouseContent, HouseId } from '@/content/types';

/** Display order on `/stay`, and in the JSON-LD graph. */
export const HOUSE_ORDER: HouseId[] = ['tank-house', 'tree-house'];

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
 * The third entry is spare. There are two houses; it is here so that adding a
 * third is a content edit, and `houseOrdinal` returns `undefined` past the end
 * rather than reading off it.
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

/** "Tank House and Tree House". Grows a serial comma at three. */
export const houseNameList = (): string => {
  const names = HOUSE_ORDER.map((id) => HOUSES[id].shortName);
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

export const HOUSES: Record<HouseId, HouseContent> = {
  'tank-house': {
    id: 'tank-house',
    name: 'The Tank House',
    shortName: 'Tank House',
    epithet: 'One bedroom, inside the walls of an eighty year old stone water tank.',
    headline: 'The house in the tank',
    body: [
      'The tank held water for eighty years before it held anybody. The stone walls are the ones that were always here; what is new is the Mangalore tile roof over them and the single bedroom underneath. From outside it still reads as what it was.',
      'It is small, and the listing says so first: one bedroom, one bathroom, a kitchen, a private entrance, air conditioning for the months that need it, and a place to build a fire for the evenings that want one. There is a pond on the land, made rather than found, and the birds treat it as theirs.',
      'The pool is where the afternoon tends to end.',
    ],
    facts: [
      { label: 'Listing', value: 'On Airbnb as "Chinnaswamy Farm Stay"' },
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
    airbnb: 'tank-house',
  },

  'tree-house': {
    id: 'tree-house',
    name: 'The Tree House',
    shortName: 'Tree House',
    /**
     * SHORT ON PURPOSE. Every line below comes off the live listing, read on
     * 2026-08-02, or from the two answers the owner gave for both houses (pets
     * and meals). What used to be here described a two bedroom house on higher
     * ground with a view over the pond, none of which anybody had checked; the
     * listing says one bedroom. Nothing here describes a room nobody on this
     * project has stood in. Fill it in when the owner does, not before.
     */
    epithet: 'The second house: one bedroom, with a balcony and a terrace.',
    headline: 'The house they call the tree house',
    body: [
      'The listing for this one is brief, so this is too. One bedroom and one bathroom, air conditioning, a balcony, a terrace, and free private parking, out at Sarjapura like the rest of the farm. It goes up on Airbnb under a title of its own, which is most of why it is easy to miss that it belongs here.',
      'The rest waits on the owner. Better a short page than a description of rooms nobody here has stood in.',
    ],
    facts: [
      { label: 'Listing', value: 'On Airbnb as "Farm House Bangalore" (title changes)' },
      { label: 'Location', value: 'Sarjapura, Bengaluru, Karnataka' },
      { label: 'Size', value: 'One bedroom, one bed, one bathroom' },
      { label: 'Cooling', value: 'Air conditioned' },
      { label: 'Outdoor', value: 'Balcony and a terrace' },
      { label: 'Parking', value: 'Free private parking' },
      { label: 'Airport', value: '~52km from Kempegowda airport' },
      { label: 'Pets', value: 'Welcome, no restrictions; land is wire-fenced' },
      { label: 'Meals', value: 'Cook in the kitchen, or order in online' },
    ],
    /**
     * Both of these viewpoints are generated placeholders: the house has not
     * been photographed yet. See `content/panoramas`.
     */
    panoramaNodeIds: ['tree-house-approach', 'tree-house-view'],
    startNodeId: 'tree-house-approach',
    airbnb: 'tree-house',
  },
};
