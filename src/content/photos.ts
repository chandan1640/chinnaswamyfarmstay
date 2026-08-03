/**
 * The photographs.
 *
 * WHY THEY ARE HERE. Every panorama on this site is generated placeholder art,
 * and `/farm` carries a notice saying so. Meanwhile 62 real photographs of the
 * property sat unused in `public/airbnb-photos` from the day they were added.
 * They are the only real imagery the project has.
 *
 * WHERE THEY CAME FROM. Both Airbnb listings, pulled down as source material:
 * 17 from the tank house (2026-07-24) and 45 from the tree house (2026-08-03).
 * The directories hold all of them. THIS FILE HOLDS ONLY THE ONES SOMEBODY HAS
 * LOOKED AT, because the alt text here is content: it says what is in the frame,
 * and it cannot be written from a filename. Adding a photograph to the page
 * means opening it first.
 *
 * NO CAPTIONS, AND NO PAIRING WITH THE TOUR. An earlier version of this matched
 * each photograph to the panorama viewpoint it showed and captioned every frame.
 * The page now just shows them, grouped under the two house names, and lets them
 * alone. `alt` is not a caption and is never displayed: it is what a screen
 * reader reads, and it stays.
 *
 * WHAT IS DELIBERATELY LEFT OUT. The pond photograph on the tree house listing
 * has a child and a dog swimming in it. It is the clearest shot of the water on
 * the property and it is not going on a public page: a guest's child is not our
 * illustration. Several others show the place mid-build (a truck bogged in mud,
 * spoil heaps, sandbags) or mid-use (an unmade bed, a bathroom in use). They
 * stay in the directory and off the site.
 *
 * WHAT THE PHOTOGRAPHS SETTLE, AND WHAT THEY DO NOT. The same lined pond, with
 * the same mounded islands and the same green mesh fence behind it, appears in
 * BOTH listings' photographs. That is the first real evidence the two houses
 * share land, which this site has never been willing to claim. It is still not
 * written as a claim anywhere; see the local NEEDED-INFO.md notes.
 *
 * Conversely, no photograph shows the eighty year old stone tank AS stone. The
 * tank house reads as red brick under Mangalore tiles, sitting down inside a
 * banked rectangular enclosure with the ground rising to window height on both
 * sides, which is consistent with the listing's "constructed in a stone water
 * storage tank" but does not show it. The copy on `/stay` leans hard on that
 * stone. Nothing here contradicts it; nothing here backs it up either.
 */

import type { Photo } from '@/content/types';

/**
 * In the order the page shows them. Grouped by house at render time off the
 * `house` field; within a house, the building, then inside it, then the land.
 */
export const FARM_PHOTOS: Photo[] = [
  {
    src: '/airbnb-photos/tank-house/photo-08.jpeg',
    house: 'tank-house',
    alt: 'The gable end of the house after rain: red brick under a Mangalore tile roof, a grey steel door and a louvred window, wet flagstone paving with grass in the joints, and grassed banks rising to the walls on both sides.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-09.jpeg',
    house: 'tank-house',
    alt: 'The house from the paved path that runs past it, tile roof low against the sky, a frangipani in the foreground, and open fields visible away to the right.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-10.jpeg',
    house: 'tank-house',
    alt: 'Inside the single room: a bed made up in blue against a bare brick wall, a white table and a blue plastic chair under the grilled window, an air conditioner high on the wall, and the underside of the tile roof carried on wooden rafters.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-05.jpeg',
    house: 'tank-house',
    alt: 'The kitchen counter along a brick wall: a sink, a kettle, a microwave and a small fridge, over white cabinets, on a patterned tile floor.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-04.jpeg',
    house: 'tank-house',
    alt: 'The bathroom, lined in dark marble against orange-painted brick, with a white bathtub and a wall-mounted shower.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-02.jpeg',
    house: 'tank-house',
    alt: 'Rows of young trees in bare red earth, a gravel track curving through them in the foreground, and in the middle distance a wide shallow basin of water with a pale lining, backed by a green mesh boundary fence.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-06.jpeg',
    house: 'tank-house',
    alt: 'The orchard in rows of red earth with a solar street light above it, the lined pond in the middle distance, and the red house just visible through the trees at the left.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-01.jpeg',
    house: 'tank-house',
    alt: 'Young fruit trees standing in bare red earth, widely spaced, with the boundary planting behind them.',
  },

  {
    src: '/airbnb-photos/tree-house/photo-01.jpeg',
    house: 'tree-house',
    alt: 'The tree house: a white two-storey building lifted on slim steel columns among mature trees, with a railed deck running along the upper floor and open shaded ground beneath it.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-06.jpeg',
    house: 'tree-house',
    alt: 'The same raised house from further back, across a planted vegetable bed and framed by trees, with its upper deck and the columns carrying it both visible.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-05.jpeg',
    house: 'tree-house',
    alt: 'The upper deck: a wooden table and blue chairs on steel grating outside an open door, with tree canopy at the railing and a field beyond it.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-13.jpeg',
    house: 'tree-house',
    alt: 'A wooden-framed bed made up in white against a plain wall, with a window looking out into green.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-08.jpeg',
    house: 'tree-house',
    alt: 'The kitchen end of the upper room: a table faced in floral mosaic tile, a counter with a sink along the wall, and the corner of the bed just in frame.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-16.jpeg',
    house: 'tree-house',
    alt: 'A paved path curving between mown grass and mature trees, a white dog lying on the grass to one side, and the green mesh boundary fence beyond.',
  },
];
