/**
 * The social share card for each route: which photograph it is cut from, and
 * what is in it.
 *
 * WHY THE CARDS ARE GENERATED AND NOT JUST POINTED AT.
 *
 * Facebook, LinkedIn, WhatsApp and X all want an og:image near 1200x630. The
 * photographs are 1200x900 (tank house) and 1200x800 (tree house), because that
 * is what came off the listings. Handed a 4:3 image, every one of those
 * platforms crops it to their own ratio on their own server, and each of them
 * picks a different window: the roof goes off one card and the deck off
 * another, and nobody sees the result until it is already shared. So the crop
 * happens here, once, at build time, where it can be looked at.
 * `scripts/build-og-images.mjs` writes `public/og/<name>.jpg` from `source`.
 *
 * WHY THE ALT TEXT IS NOT THE ONE FROM `photos.ts`.
 *
 * It is the same photograph but not the same picture. `FARM_PHOTOS` describes
 * the whole 4:3 frame, down to the flagstone joints at the bottom edge, and
 * roughly a quarter of that frame is not in the card. Alt text on this site is
 * content and is expected to be true, so the card gets its own line describing
 * what survives the crop. Each one also names the property, because a share
 * card is often read with no page around it.
 *
 * NO GENERATED TYPOGRAPHY. An earlier option was to compose these with the page
 * title set in Fraunces over the photograph, via `next/og`. It was not taken:
 * the title is already the next line down in every share preview, so setting it
 * into the picture says it twice, and it would put an edge runtime and a font
 * fetch on the critical path of a route that is otherwise static.
 */

import type { Route } from '@/content/types';

export type OgCard = {
  /** Source photograph, path under `public`. Cropped to produce `url`. */
  source: string;
  /** The generated card, path under `public`. Served as-is. */
  url: string;
  /** What is in the cropped frame. Never the source photograph's alt. */
  alt: string;
};

/** Every card is this size. The platforms agree on it and the tests assert it. */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/**
 * One card per route.
 *
 * The five are deliberately five different pictures. A site that shares the
 * same photograph from every page teaches the people who follow those links
 * that the link does not tell them anything, so each card is the subject of the
 * page it belongs to: the house, the land, the second house, the tank, the way
 * in.
 */
export const OG_CARDS: Record<Route, OgCard> = {
  '/': {
    source: '/airbnb-photos/tank-house/photo-09.jpeg',
    url: '/og/home.jpg',
    alt: 'The tank house at Chinnaswamy Farm Stay under its Mangalore tile roof, seen from the paved path that runs past it, with open fields beyond.',
  },
  '/farm': {
    source: '/airbnb-photos/tank-house/photo-06.jpeg',
    url: '/og/farm.jpg',
    alt: 'The orchard at Chinnaswamy Farm Stay in rows of red earth, with the lined pond beyond it and the red house showing through the trees.',
  },
  '/stay': {
    /* The only frame in the set that shows the second house, which is the one
     * thing this page exists to say. */
    source: '/airbnb-photos/tree-house/photo-01.jpeg',
    url: '/og/stay.jpg',
    alt: 'The tree house at Chinnaswamy Farm Stay: a white two-storey building lifted on slim steel columns among mature trees, with a railed deck at the upper floor.',
  },
  '/story': {
    source: '/airbnb-photos/tank-house/photo-08.jpeg',
    url: '/og/story.jpg',
    alt: 'The gable end of the tank house at Chinnaswamy Farm Stay: red brick under Mangalore tiles, with grassed banks rising to the walls on both sides.',
  },
  '/visit': {
    /* The arriving shot, for the page about arriving. The other candidate
     * (`tree-house/photo-16`) puts a tree trunk through the middle of a 1200x630
     * frame, which is fine in the 3:2 original and is the whole card once it is
     * cropped. */
    source: '/airbnb-photos/tank-house/photo-02.jpeg',
    url: '/og/visit.jpg',
    alt: 'The kerbed track into Chinnaswamy Farm Stay, curving between young trees in bare red earth, with the lined pond and the boundary fence beyond.',
  },
};

/** The card used where no route is known: the 404, the error boundary, the manifest. */
export const OG_DEFAULT = OG_CARDS['/'];

/** Every generated card, for the JSON-LD `image` array. In route order. */
export const OG_ALL: readonly OgCard[] = Object.values(OG_CARDS);
