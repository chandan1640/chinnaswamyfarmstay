/**
 * All page copy, in one file, the way the original site had it.
 *
 * The original called this "SINGLE SWAP-IN POINT for all copy + media", and that
 * idea is worth keeping: an owner who wants to change a sentence should not have
 * to find which component holds it.
 *
 * WHAT THE COPY RESTS ON. The core facts come from the live Airbnb listing: the
 * house is built inside an eighty year old stone water storage tank roofed with
 * Mangalore tiles, small and cosy, one bedroom and one bathroom, private
 * entrance, air conditioned, with a kitchen, a fireplace, an infinity pool and a
 * man-made pond that brings birds. It sits near Sarjapura on the edge of
 * Bengaluru, about 2km from Azim Premji University and about 54km from the
 * airport. A good deal of the rest (the monsoon and harvest copy, the story's
 * later paragraphs, the directions) is assumed rather than sourced; the local
 * NEEDED-INFO.md notes record which lines those are, so they can be corrected
 * against the owner's answers.
 */

import { houseCountWord, houseNameList } from '@/content/houses';
import type {
  Faq,
  Route,
  SeasonStep,
  SectionMarker,
  Seo,
  ThingToDo,
  ValueCard,
} from '@/content/types';

/** For the one place a counted word has to open a sentence. */
const sentenceCase = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/* ------------------------------------------------------------------------- *
 * Home: the hero
 * ------------------------------------------------------------------------- */

/**
 * Ported verbatim from the original, minus the sub-paragraph. The eyebrow, the
 * two-line headline and the two CTA labels are the design and the owner asked
 * for them back.
 */
export const heroCopy = {
  eyebrow: 'Farmstay · Agritourism',
  line1: 'The Land',
  line2: 'at Every Hour',
  sub: 'A small farm stay near Sarjapura, on the edge of Bengaluru. The house is built inside a stone water tank that stood here for eighty years, roofed now in Mangalore tiles. One bedroom, a pond the birds come to, and a pool.',
  ctaPrimary: 'Walk the farmhouse',
  ctaSecondary: 'Plan your stay',
} as const;

/* ------------------------------------------------------------------------- *
 * Section markers: the bilingual rules that open each block
 * ------------------------------------------------------------------------- */

/**
 * The English-over-Kannada rules from the original layout. The words are times
 * of day and seasons, and the Kannada for them is simply correct Kannada, so it
 * carries over. The titles are section labels, not claims.
 */
export const sectionMarkers = {
  tour: { code: 'DAWN', kannada: 'ಮುಂಜಾನೆ', title: 'Walk before you come' },
  thingsToDo: { code: 'NOON', kannada: 'ಮಧ್ಯಾಹ್ನ', title: 'Things to do' },
  seasons: { code: 'HARVEST', kannada: 'ಸುಗ್ಗಿ', title: 'The rhythm of the year' },
  story: { code: 'DUSK', kannada: 'ಸಂಜೆ', title: 'How this house happened' },
} as const satisfies Record<string, SectionMarker>;

/* ------------------------------------------------------------------------- *
 * Home: the 360 teaser, and /farm's intro
 * ------------------------------------------------------------------------- */

export const tourTeaser = {
  heading: 'Stand inside the water tank and look up',
  body: 'Drag to turn. Follow the arrows from the pond to the house, in under the tiles, and out to the pool. It is a small place and this is most of it, before you pack a bag.',
  cta: 'Walk the farmhouse',
  /** The still that sits beside the copy, captioned. */
  stillCaption: 'The tank, from the pond',
  badge: '360°',
} as const;

export const farmIntro = {
  title: 'A 360 walk through a very small farm',
  lead: 'Start at the pond and move through the house and the water it used to hold. Drag to look around, and use the arrows to move between viewpoints.',
  /** Interaction hint. `aria-hidden` in the layout: it repeats the lead. */
  hint: 'Drag to look · Arrows to move',
  /**
   * Shown under the viewer while the imagery is generated placeholder art.
   * Delete this line the day the real panoramas land, not before: a visitor who
   * mistakes a placeholder gradient for the property has been misled by us.
   * Set to an empty string to remove the notice; the page renders nothing then.
   */
  imageryNotice:
    'The panoramas below are placeholders. The photographs have not been taken yet.',
} as const;

/**
 * The photograph sections on `/farm`.
 *
 * The strip exists to answer the imagery notice directly: the tour above it is
 * generated art, and these are the same places as they actually are. Saying so
 * plainly is better than letting a visitor work out that one set is invented.
 */
export const farmPhotos = {
  viewpointsTitle: 'The same places, photographed',
  viewpointsLead:
    'The tour above is drawn, not shot. These are the real thing, in the order the walk visits them: the listings’ own photographs of each viewpoint. Where a viewpoint has no photograph, the frame says so.',
  restTitle: 'The rest of it',
  restLead:
    'Both houses, from their Airbnb listings. The tank house is the one the tour walks; the tree house has no tour at all, and these are the only pictures of it here.',
} as const;

/* ------------------------------------------------------------------------- *
 * Things to do
 * ------------------------------------------------------------------------- */

/**
 * A few things to do on the farm, as verses rather than a priced menu.
 *
 * This replaces the old "experiences" cards. Only one experience was ever
 * owner-confirmed (2026-07-24): a nature walk through the farms. An earlier
 * three-card set (a morning walk, a ₹500 farm lunch, an evening at the tank) was
 * invented copy and had already been removed. Even the surviving nature-walk
 * card carried an assumed duration and price ("On request", "Included in the
 * stay") that nobody had confirmed.
 *
 * So the section was reframed: no prices, no durations, no bookable framing.
 * Each verse is grounded in a confirmed feature only: the eighty year old stone
 * tank you can stand inside, the man-made pond the birds come to, and the
 * orchard the confirmed nature walk goes through. Nothing here asserts a fact
 * the listing or the owner has not already given us. The confirmed walk lives on
 * as the orchard verse.
 */
export const thingsToDo: ThingToDo[] = [
  {
    id: 'tank',
    title: 'Stand inside the tank',
    body: 'Step inside walls that held water for eighty years, and look up. Only the Mangalore-tile roof is new; the stone is the stone that was always here.',
  },
  {
    id: 'pond',
    title: 'Wait at the pond for the birds',
    body: 'The pond was dug, not found, and the birds have decided it is theirs. Come to it early: the first hour of the day is the one they do the talking in.',
  },
  {
    id: 'orchard',
    title: 'Walk the orchard',
    body: 'Take the slow loop through the trees: apple and mango, amla, banana and custard apple, and more besides. Whatever is ripe the week you visit is the shortest trip a fruit ever makes to a plate.',
  },
];

/* ------------------------------------------------------------------------- *
 * The seasons
 * ------------------------------------------------------------------------- */

/**
 * The four keys and their Kannada are ported verbatim from the original.
 */
export const seasons: SeasonStep[] = [
  {
    key: 'DAWN',
    kannada: 'ಮುಂಜಾನೆ',
    title: 'The birds get here first',
    body: 'There is a pond on the land, made rather than found, and the birds come to it. The listing promises birdsong and that is a promise about the first hour of the day.',
  },
  {
    key: 'MONSOON',
    kannada: 'ಮಳೆಗಾಲ',
    title: 'The tank remembers its old job',
    body: 'When the rains come the pond fills to its brim and the land goes a green it spends the rest of the year saving up for. The stone walls stream and darken, and guests who come in the rain tend to come back in it.',
  },
  {
    key: 'HARVEST',
    kannada: 'ಸುಗ್ಗಿ',
    title: 'What the garden gives',
    body: 'This is a very small farm and it grows like one: a kitchen garden and fruit trees, mango and banana, amla, custard apple, even apple. What is ripe when you visit ends up on the table, which is the whole distance from field to plate here.',
  },
  {
    key: 'DUSK',
    kannada: 'ಸಂಜೆ',
    title: 'How the night falls',
    body: 'You build a fire when the light starts to go, and the night comes down around it: the sky empties, the pool sits a few steps from the door, and the farm goes quiet. The evening takes care of itself.',
  },
];

/* ------------------------------------------------------------------------- *
 * The story
 * ------------------------------------------------------------------------- */

/**
 * The one page where the tank gets told properly. The first paragraph rests on
 * the listing; the rest is assumed until the owner tells it in their own words.
 */
export const storyCopy = {
  eyebrow: 'Eighty years of stone',
  title: 'A house inside the tank that used to hold the water',
  paragraphs: [
    'The walls came first, and they were not built for this. A stone tank held water here for eighty years. What stands in it now is a one bedroom house under Mangalore tiles, small enough that the tank still reads as a tank from outside.',
    'The tank was built to water the fields around it, back when Sarjapura was farmland all the way to the horizon. When borewells and pipes made it redundant it stood empty for years, too well built to fall down and too odd to use, until somebody looked at the stone walls and saw a house waiting inside them. The roof went on in 2023, the bedroom went in, and the tank got a third life holding people instead of water.',
    'It is run by the family that farms the land around it, who kept the place small on purpose: one house in the tank, one on the rise behind it, and no plans for a third. What they want a guest to leave with is simple: a slower pulse, and the suspicion that an eighty year old water tank is a better bedroom than most bedrooms.',
  ],
  values: [
    {
      title: 'Kept small',
      body: 'Two houses on the whole farm, and it stays that way; you are hosted, not processed.',
    },
    {
      title: 'Grown here',
      body: 'The kitchen garden and the trees feed the table before any market does.',
    },
    {
      title: 'Built from what was',
      body: 'The tank was reused, not demolished; the farm works with what eighty years left behind.',
    },
  ] satisfies ValueCard[],
} as const;

/* ------------------------------------------------------------------------- *
 * Home: the closing call to action
 * ------------------------------------------------------------------------- */

/**
 * The title used to read "One bedroom, one bathroom, and a pond", which is a
 * description of the tank house and of nothing else: a visitor who read the
 * home page's closing block came away thinking the property was one house.
 * That is exactly the misreading the owner had (2026-08-02), so the heading now
 * counts the houses instead of describing one of them.
 */
export const closingCta = {
  eyebrow: 'Near Sarjapura, Bengaluru',
  title: `${sentenceCase(houseCountWord())} houses, one small farm`,
  sub: 'Booking happens on Airbnb, where the calendar is always the current one.',
  primary: 'Plan your stay',
  secondary: 'How to find us',
} as const;

/* ------------------------------------------------------------------------- *
 * Stay: saying, above the fold, that there is more than one house
 * ------------------------------------------------------------------------- */

/**
 * `/stay` used `closingCta.sub` as its lead, which says where booking happens
 * and not how many houses there are to book. The page then opens with a card so
 * tall (three paragraphs and a nineteen-row fact list) that on a phone the
 * second house is a long scroll below the fold with nothing pointing at it.
 *
 * Both leads below therefore do the counting, and neither asserts anything the
 * listings do not: the count and the names are read off `HOUSE_ORDER`, so a
 * third house corrects these sentences by being added.
 */
export const stayIntro = {
  /** For the variants that carry a jump index; the index names the houses. */
  lead: `There are ${houseCountWord()} houses here, listed separately on Airbnb. Booking happens there, where the calendar is always the current one.`,
  /** For the copy-only variant, which has to name them itself. */
  leadNamesHouses: `There are ${houseCountWord()} houses here: ${houseNameList()}. Each is listed separately on Airbnb, and booking happens there, where the calendar is always the current one.`,
  /** The label on the link from the foot of one house's card to the next. */
  nextHouse: 'Next house',
} as const;

/* ------------------------------------------------------------------------- *
 * Visit
 * ------------------------------------------------------------------------- */

export const visitCopy = {
  title: 'Getting here',
  lead: 'The farm is near Sarjapura, on the south-eastern edge of Bengaluru: about 2km from Azim Premji University and about 54km from Kempegowda International Airport.',
  directions:
    'From Sarjapura town, take the road towards Azim Premji University and carry on past it towards B. Hosahalli. About two kilometres on, a farm track leaves the village road at the Chinnaswamy Farm Stay board; the gate is a short way down it, and parking is inside the gate. If the track confuses your map, follow the pin on our maps link; it drops you at the property.',
  gettingAround:
    'A cab or auto can reach the gate year-round; the track is packed earth and holds up in the rain. Airport pickups and drops can be arranged with a couple of days\' notice; ask on WhatsApp when you book.',
  checkIn: 'Check-in after 12:00 PM, check-out before 11:00 AM. Self check-in, with a lockbox.',
} as const;

/* ------------------------------------------------------------------------- *
 * FAQ
 * ------------------------------------------------------------------------- */

/**
 * The questions are kept from the original, because they are the questions
 * people ask.
 */
export const faqs: Faq[] = [
  {
    q: 'How do we get there?',
    a: 'It is near Sarjapura on the edge of Bengaluru, about 2km from Azim Premji University and about 54km from the airport. Exact directions are on the Visit page.',
  },
  {
    q: 'How do we book?',
    a: 'On Airbnb. Every link on this site that says book goes to the listing, where the calendar is always the live one.',
  },
  {
    q: 'How many people does it sleep?',
    a: 'Up to four guests, in one bedroom and one bathroom: a king bed, a sofa bed and two floor mattresses. The listing describes it as small and cosy, and it means it.',
  },
  {
    q: 'Is it suitable for children and elders?',
    a: 'The house is wheelchair accessible (no steps from the parking to the door, and none inside) and the bathroom is set up for elderly guests, so both manage easily. The pool is open to the garden rather than fenced, so small children need watching around it; say you are bringing little ones and we will walk you through the layout.',
  },
  {
    q: 'Can we bring a pet?',
    a: 'Yes, pets are welcome, with no restrictions. The land is wire-fenced, so they can roam it safely. There are farm cats about who were here first, so introduce them gently.',
  },
  {
    q: 'Are meals provided?',
    a: 'There is a kitchen in the house, so you can cook for yourselves. If you would rather not, the food-delivery apps reach the farm, so you can order in.',
  },
  {
    q: 'What is the best time to visit?',
    a: 'August to January is the stretch the owners recommend: the land green from the easing rains, cool mornings for the birds and cool nights for a fire. No month is really off, though: the monsoon fills the pond and greens the whole farm, and in the warmer months the pool and the thick stone walls do the work.',
  },
];

/* ------------------------------------------------------------------------- *
 * SEO
 * ------------------------------------------------------------------------- */

/**
 * Titles and descriptions for the five routes.
 *
 * A snippet is read by people who cannot see the page and will act on the
 * sentence alone, so these stay plain and concrete.
 *
 * `standalone` in `pageMetadata` exists because these titles already say the
 * property's name where it matters, and the layout template would otherwise say
 * it twice.
 */
export const PAGE_SEO: Record<Route, Seo> = {
  '/': {
    title: 'Chinnaswamy Farm Stay: a small farm stay near Sarjapura, Bengaluru',
    description:
      'A one bedroom farm stay near Sarjapura on the edge of Bengaluru, in a house built inside an eighty year old stone water tank. Pond, pool, birdsong. Book on Airbnb.',
  },
  '/farm': {
    title: 'The farm in 360',
    description:
      'A virtual walk around Chinnaswamy Farm Stay near Sarjapura: the pond, the stone tank the house is built inside, and the pool.',
  },
  '/stay': {
    title: 'Stay',
    description:
      'The houses at Chinnaswamy Farm Stay near Sarjapura, Bengaluru: what is in them, who they suit, and where to book.',
  },
  '/story': {
    title: 'The story of the tank',
    description:
      'How an eighty year old stone water storage tank near Sarjapura became a one bedroom house under Mangalore tiles.',
  },
  '/visit': {
    title: 'Visit',
    description:
      'Getting to Chinnaswamy Farm Stay near Sarjapura: about 2km from Azim Premji University and about 54km from Bengaluru airport. Directions, contact and questions.',
  },
};
