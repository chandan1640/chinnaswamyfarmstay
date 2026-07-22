/**
 * All page copy, in one file, the way the original site had it.
 *
 * The original called this "SINGLE SWAP-IN POINT for all copy + media", and that
 * idea is worth keeping: an owner who wants to change a sentence should not have
 * to find which component holds it. What is not kept is the original's content.
 * That file was demo placeholder text (an address off Mudigere Road, "Est.
 * 1974", fifty acres of paddy and coffee, a Malnad setting, a phone number of
 * `+91 90000 00000`), all of it invented, and all of it confirmed wrong by the
 * owner. The design, the headline and the register survive. Not one fact does.
 *
 * WHAT IS ACTUALLY KNOWN, and therefore what the `verified` lines here rest on,
 * comes from the live Airbnb listing: the house is built inside a fifty year old
 * stone water storage tank roofed with Mangalore tiles, it is small and cosy,
 * one bedroom and one bathroom, private entrance, air conditioned, with a
 * kitchen, a fireplace, an infinity pool and a man-made pond that brings birds.
 * It sits near Sarjapura on the edge of Bengaluru, about 2km from Azim Premji
 * University and about 54km from the airport.
 *
 * That is a small, hand-made, one-bedroom place at the edge of a city, and the
 * writing is pitched at that. Anything in a draft that implies scale (an estate,
 * acreage, generations of a family, staff) is wrong twice over: unverified, and
 * contradicted by the listing's own word, "small".
 *
 * Everything else is a `placeholder` whose value reads as provisional when said
 * out loud and whose note is an instruction to the owner. Run
 * `node scripts/list-placeholders.mjs` for the outstanding list.
 */

import { placeholder, verified } from '@/content/facts';
import { LISTING_SOURCE } from '@/content/site';
import type {
  Experience,
  Faq,
  Route,
  SeasonStep,
  SectionMarker,
  Seo,
  ValueCard,
} from '@/content/types';

/* ------------------------------------------------------------------------- *
 * Home: the hero
 * ------------------------------------------------------------------------- */

/**
 * Ported verbatim from the original, minus the sub-paragraph.
 *
 * The eyebrow, the two-line headline and the two CTA labels are the design and
 * the owner asked for them back. They assert nothing about the property, which
 * is exactly why they survived the content purge intact.
 */
export const heroCopy = {
  eyebrow: 'Farmstay · Agritourism',
  line1: 'The Land',
  line2: 'at Every Hour',
  /**
   * New copy, written only on confirmed facts. The tank is the real story here
   * and it is better material than the invented paddy and coffee it replaces.
   */
  sub: verified(
    'A small farm stay near Sarjapura, on the edge of Bengaluru. The house is built inside a stone water tank that stood here for fifty years, roofed now in Mangalore tiles. One bedroom, a pond the birds come to, and a pool.',
    LISTING_SOURCE,
  ),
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
  experiences: { code: 'NOON', kannada: 'ಮಧ್ಯಾಹ್ನ', title: 'Ways to stay' },
  seasons: { code: 'HARVEST', kannada: 'ಸುಗ್ಗಿ', title: 'The rhythm of the year' },
  story: { code: 'DUSK', kannada: 'ಸಂಜೆ', title: 'How this house happened' },
} as const satisfies Record<string, SectionMarker>;

/* ------------------------------------------------------------------------- *
 * Home: the 360 teaser, and /farm's intro
 * ------------------------------------------------------------------------- */

/**
 * The teaser describes the tour, not the farm, so it can name only the
 * viewpoints that rest on confirmed features: the pond, the tank walls, the
 * pool. Two of the six viewpoints are marked provisional in
 * `content/panoramas` and are deliberately not advertised here.
 */
export const tourTeaser = {
  heading: verified('Stand inside the water tank and look up', LISTING_SOURCE),
  body: verified(
    'Drag to turn. Follow the arrows from the pond to the house, in under the tiles, and out to the pool. It is a small place and this is most of it, before you pack a bag.',
    LISTING_SOURCE,
  ),
  cta: 'Walk the farmhouse',
  /** The still that sits beside the copy, captioned. */
  stillCaption: 'The tank, from the pond',
  badge: '360°',
} as const;

export const farmIntro = {
  title: verified('A 360 walk through a very small farm', LISTING_SOURCE),
  lead: verified(
    'Start at the pond and move through the house and the water it used to hold. Drag to look around, and use the arrows to move between viewpoints.',
    LISTING_SOURCE,
  ),
  /** Interaction hint. `aria-hidden` in the layout: it repeats the lead. */
  hint: 'Drag to look · Arrows to move',
  /**
   * Shown under the viewer while the imagery is generated placeholder art.
   * Delete this line the day the real panoramas land, not before: a visitor who
   * mistakes a placeholder gradient for the property has been misled by us.
   */
  imageryNotice: placeholder(
    'The panoramas below are placeholders. The photographs have not been taken yet.',
    'Commission or shoot the six 360 panoramas, then delete this notice and rewrite the alt text of each viewpoint against the real photograph.',
  ),
} as const;

/* ------------------------------------------------------------------------- *
 * Experiences
 * ------------------------------------------------------------------------- */

/**
 * Three experiences, entirely unconfirmed.
 *
 * The original's versions (a full day in the fields at Rs 1,800, a harvest
 * retreat at Rs 9,800) were demo text, and a published price nobody has agreed
 * to is a booking dispute waiting to happen. The ids are stable so that a
 * renderer, a link and an analytics event can be written now and the words
 * dropped in later.
 */
export const experiences: Experience[] = [
  {
    id: 'experience-1',
    name: placeholder('First experience, to be named', 'Name the first thing a guest can do here.'),
    duration: placeholder('Duration to be confirmed', 'How long does it take, and is it a morning, a day, or a stay?'),
    priceFrom: placeholder('Price to be confirmed', 'What does it cost, per person or per group? Say if it is included in the stay.'),
    blurb: placeholder(
      'A description of this experience is waiting on the owner.',
      'Describe it in two or three sentences: what a guest actually does, and what they see while doing it.',
    ),
    includes: placeholder([], 'List what is included, three or four short items.'),
  },
  {
    id: 'experience-2',
    name: placeholder('Second experience, to be named', 'Name the second thing a guest can do here.'),
    duration: placeholder('Duration to be confirmed', 'How long does it take?'),
    priceFrom: placeholder('Price to be confirmed', 'What does it cost?'),
    blurb: placeholder(
      'A description of this experience is waiting on the owner.',
      'Describe it in two or three sentences.',
    ),
    includes: placeholder([], 'List what is included.'),
  },
  {
    id: 'experience-3',
    name: placeholder('Third experience, to be named', 'Name the third thing a guest can do here, or say there are only two and delete this entry.'),
    duration: placeholder('Duration to be confirmed', 'How long does it take?'),
    priceFrom: placeholder('Price to be confirmed', 'What does it cost?'),
    blurb: placeholder(
      'A description of this experience is waiting on the owner.',
      'Describe it in two or three sentences.',
    ),
    includes: placeholder([], 'List what is included.'),
  },
];

/* ------------------------------------------------------------------------- *
 * The seasons
 * ------------------------------------------------------------------------- */

/**
 * The four keys and their Kannada are ported verbatim. What sits under them is
 * not: the original asserted flooded paddy, coffee in flower and hand threshing,
 * none of which anyone has confirmed grows here.
 *
 * Dawn and dusk carry real copy because the listing confirms what they rest on:
 * birds at the pond, a fireplace in the house. Monsoon and harvest are blank,
 * because a farm's year is precisely the thing you cannot guess from a listing.
 */
export const seasons: SeasonStep[] = [
  {
    key: 'DAWN',
    kannada: 'ಮುಂಜಾನೆ',
    title: verified('The birds get here first', LISTING_SOURCE),
    body: verified(
      'There is a pond on the land, made rather than found, and the birds come to it. The listing promises birdsong and that is a promise about the first hour of the day.',
      LISTING_SOURCE,
    ),
  },
  {
    key: 'MONSOON',
    kannada: 'ಮಳೆಗಾಲ',
    title: placeholder('What the rain does here, to be written', 'One line: what changes on the land when the monsoon arrives?'),
    body: placeholder(
      'This season is waiting on a description from the owner.',
      'Two or three sentences on the monsoon here. What fills, what floods, what the pond does, and whether guests still come.',
    ),
  },
  {
    key: 'HARVEST',
    kannada: 'ಸುಗ್ಗಿ',
    title: placeholder('What is grown here, to be confirmed', 'One line: is anything farmed on this land, and when is it cut?'),
    body: placeholder(
      'Nothing about what grows here has been confirmed, so nothing is claimed.',
      'Two or three sentences on the growing year, or tell us there is no crop and this panel becomes something else.',
    ),
  },
  {
    key: 'DUSK',
    kannada: 'ಸಂಜೆ',
    title: verified('There is a fireplace', LISTING_SOURCE),
    body: verified(
      'The house has a fireplace and the pool is a few steps from the door. Between the two of them the evening takes care of itself.',
      LISTING_SOURCE,
    ),
  },
];

/* ------------------------------------------------------------------------- *
 * The story
 * ------------------------------------------------------------------------- */

/**
 * The one page where the tank should be told properly, and the one page where
 * almost nothing is known. The first paragraph is real and it is a good opening.
 * The rest is the owner's to tell: who built the tank, who stopped using it for
 * water, and whose idea it was to roof it and sleep in it.
 */
export const storyCopy = {
  eyebrow: verified('Fifty years of stone', LISTING_SOURCE),
  title: verified('A house inside the tank that used to hold the water', LISTING_SOURCE),
  paragraphs: [
    verified(
      'The walls came first, and they were not built for this. A stone tank held water here for fifty years. What stands in it now is a one bedroom house under Mangalore tiles, small enough that the tank still reads as a tank from outside.',
      LISTING_SOURCE,
    ),
    placeholder(
      'How the tank stopped holding water, and how it came to hold a house instead, is a story we have not been told yet.',
      'Tell us the history in a few sentences: when the tank was built, what it watered, when it fell out of use, and when the house went in.',
    ),
    placeholder(
      'Who runs this place, and why, is also waiting on the owner.',
      'Two or three sentences in your own voice: who you are, why you keep the place open, and what you want a guest to leave with.',
    ),
  ],
  values: [
    {
      title: placeholder('First value, to be named', 'Name the first of three things this place stands on. Two or three words.'),
      body: placeholder('Waiting on the owner.', 'One sentence explaining it.'),
    },
    {
      title: placeholder('Second value, to be named', 'Name the second. Two or three words.'),
      body: placeholder('Waiting on the owner.', 'One sentence explaining it.'),
    },
    {
      title: placeholder('Third value, to be named', 'Name the third. Two or three words.'),
      body: placeholder('Waiting on the owner.', 'One sentence explaining it.'),
    },
  ] satisfies ValueCard[],
} as const;

/* ------------------------------------------------------------------------- *
 * Home: the closing call to action
 * ------------------------------------------------------------------------- */

export const closingCta = {
  eyebrow: verified('Near Sarjapura, Bengaluru', LISTING_SOURCE),
  title: verified('One bedroom, one bathroom, and a pond', LISTING_SOURCE),
  sub: verified(
    'Booking happens on Airbnb, where the calendar and the price are always the current ones.',
    LISTING_SOURCE,
  ),
  primary: 'Plan your stay',
  secondary: 'How to find us',
} as const;

/* ------------------------------------------------------------------------- *
 * Visit
 * ------------------------------------------------------------------------- */

export const visitCopy = {
  title: verified('Getting here', LISTING_SOURCE),
  lead: verified(
    'The farm is near Sarjapura, on the south-eastern edge of Bengaluru: about 2km from Azim Premji University and about 54km from Kempegowda International Airport.',
    LISTING_SOURCE,
  ),
  /** Turn-by-turn is exactly the kind of thing that must not be guessed. */
  directions: placeholder(
    'Detailed directions from the Sarjapura road are still to be confirmed.',
    'Write the last two kilometres as you would say them on the phone: the turn off the main road, the landmark, and where to park.',
  ),
  gettingAround: placeholder(
    'Whether a taxi can reach the gate, and whether you can arrange a pickup, is to be confirmed.',
    'Confirm: can a cab drive to the gate in the monsoon? Do you arrange pickups, and from where?',
  ),
  checkIn: verified(
    'Check-in after 12:00 PM, check-out before 11:00 AM. Self check-in, with a lockbox.',
    LISTING_SOURCE,
  ),
} as const;

/* ------------------------------------------------------------------------- *
 * FAQ
 * ------------------------------------------------------------------------- */

/**
 * The questions are kept from the original, because they are the questions
 * people ask. Every answer in that file was invented, including the one about
 * ramps to the verandah that a later brief mistook for a confirmed fact. That is
 * how convincing demo text is, and it is why the access answers below stay
 * unanswered until the owner answers them.
 */
export const faqs: Faq[] = [
  {
    q: 'How do we get there?',
    a: verified(
      'It is near Sarjapura on the edge of Bengaluru, about 2km from Azim Premji University and about 54km from the airport. Exact directions are on the Visit page.',
      LISTING_SOURCE,
    ),
  },
  {
    q: 'How do we book?',
    a: verified(
      'On Airbnb. Every link on this site that says book goes to the listing, where the calendar and the price are the live ones.',
      LISTING_SOURCE,
    ),
  },
  {
    q: 'How many people does it sleep?',
    a: verified(
      'Up to four guests, in one bedroom and one bathroom: a king bed, a sofa bed and two floor mattresses. The listing describes it as small and cosy, and it means it.',
      LISTING_SOURCE,
    ),
  },
  {
    q: 'Is it suitable for children and elders?',
    a: placeholder(
      'There are no steps from the parking to the door, and none inside the house. Whether the pool is fenced or otherwise made safe around small children is still to be confirmed; ask before you book.',
      'Steps were owner-confirmed absent on 2026-07-22. Still to confirm: is the pool fenced or otherwise made safe around small children? A wrong answer here is somebody stranded on arrival.',
    ),
  },
  {
    q: 'Can we bring a dog?',
    a: placeholder(
      'The pet policy is not confirmed yet. Ask before you book.',
      'Confirm whether dogs are allowed, whether the garden is fenced, and whether there are animals on the land that a visiting dog would meet.',
    ),
  },
  {
    q: 'Are meals provided?',
    a: placeholder(
      'There is a kitchen in the house, so you can cook for yourselves. Whether meals can be arranged is still to be confirmed; ask before you book.',
      'The kitchen is confirmed by the listing. Confirm whether a cook or arranged meals are available, and what happens about dietary requirements.',
    ),
  },
  {
    q: 'What is the best time to visit?',
    a: placeholder(
      'We would rather the owner answered this than have us guess at the weather.',
      'Which months do you most want people to come, and which do you warn them about?',
    ),
  },
];

/* ------------------------------------------------------------------------- *
 * SEO
 * ------------------------------------------------------------------------- */

/**
 * Titles and descriptions for the five routes.
 *
 * These are plain strings on purpose, and the rule that comes with that is
 * absolute: only confirmed facts appear here. A snippet is read by people who
 * cannot see the page, cannot see a provisional badge, and will act on the
 * sentence alone. Where nothing is confirmed, the description says what the page
 * is rather than making a claim about the property.
 *
 * `standalone` in `pageMetadata` exists because these titles already say the
 * property's name where it matters, and the layout template would otherwise say
 * it twice.
 */
export const PAGE_SEO: Record<Route, Seo> = {
  '/': {
    title: 'Chinnaswamy Farm Stay: a small farm stay near Sarjapura, Bengaluru',
    description:
      'A one bedroom farm stay near Sarjapura on the edge of Bengaluru, in a house built inside a fifty year old stone water tank. Pond, pool, birdsong. Book on Airbnb.',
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
      'How a fifty year old stone water storage tank near Sarjapura became a one bedroom house under Mangalore tiles.',
  },
  '/visit': {
    title: 'Visit',
    description:
      'Getting to Chinnaswamy Farm Stay near Sarjapura: about 2km from Azim Premji University and about 54km from Bengaluru airport. Directions, contact and questions.',
  },
};
