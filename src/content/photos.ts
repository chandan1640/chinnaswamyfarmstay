/**
 * The photographs, and what is in them.
 *
 * WHY THIS FILE EXISTS AT ALL. Every panorama on this site is generated
 * placeholder art, and `/farm` carries a notice saying so. Meanwhile 62 real
 * photographs of the property sat unused in `public/airbnb-photos` from the day
 * they were added. They are the only real imagery the project has, so they are
 * now on the page, and the placeholder tour is measured against them.
 *
 * WHERE THEY CAME FROM. Both Airbnb listings, pulled down as source material:
 * 17 from the tank house (2026-07-24) and 45 from the tree house (2026-08-02).
 * The directories hold all of them. THIS FILE HOLDS ONLY THE ONES SOMEBODY HAS
 * LOOKED AT, because the alt text here is content: it says what is in the frame,
 * and it cannot be written from a filename. Adding a photograph to the page
 * means opening it first.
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
 * The viewpoints the tour walks, paired with the real thing.
 *
 * Five of the six are covered. `pool` is missing on purpose and the strip
 * renders a gap for it. The listing
 * calls one feature a man-made pond and another an infinity pool; the
 * photographs show a single lined basin among the orchard, and nothing anybody
 * here can point at as an infinity pool. Rather than caption the pond twice and
 * call one of them a pool, the fourth slot says it has not been photographed.
 */
export const VIEWPOINT_PHOTOS: Photo[] = [
  {
    src: '/airbnb-photos/tank-house/photo-02.jpeg',
    house: 'tank-house',
    alt: 'Rows of young trees in bare red earth, a gravel track curving through them in the foreground, and in the middle distance a wide shallow basin of water with a pale lining, backed by a green mesh boundary fence.',
    caption: 'The water, past the young trees',
    panoNodeId: 'pond',
  },
  {
    src: '/airbnb-photos/tank-house/photo-08.jpeg',
    house: 'tank-house',
    alt: 'The gable end of the house after rain: red brick under a Mangalore tile roof, a grey steel door and a louvred window, wet flagstone paving with grass in the joints, and grassed banks rising to the walls on both sides.',
    caption: 'The house, from the paving',
    panoNodeId: 'tank-outside',
  },
  {
    src: '/airbnb-photos/tank-house/photo-10.jpeg',
    house: 'tank-house',
    alt: 'Inside the single room: a bed made up in blue against a bare brick wall, a white table and a blue plastic chair under the grilled window, an air conditioner high on the wall, and the underside of the tile roof carried on wooden rafters.',
    caption: 'Inside, under the tiles',
    panoNodeId: 'tank-inside',
  },
  {
    src: '/airbnb-photos/tree-house/photo-01.jpeg',
    house: 'tree-house',
    alt: 'The tree house: a white two-storey building lifted on slim steel columns among mature trees, with a railed deck running along the upper floor and open shaded ground beneath it.',
    caption: 'Lifted into the trees',
    panoNodeId: 'tree-house-approach',
  },
  {
    src: '/airbnb-photos/tree-house/photo-05.jpeg',
    house: 'tree-house',
    alt: 'The view from the upper deck: a wooden table and blue chairs on steel grating outside an open door, tree canopy at the railing, and a field beyond it.',
    caption: 'From the deck',
    panoNodeId: 'tree-house-view',
  },
];

/**
 * Everything else the page shows, in the order it shows it. The tank house
 * first, because it is the house the tour walks, then the tree house. The shots
 * that answer a specific viewpoint are not repeated here; they are above.
 */
export const FARM_PHOTOS: Photo[] = [
  {
    src: '/airbnb-photos/tank-house/photo-05.jpeg',
    house: 'tank-house',
    alt: 'The kitchen counter along a brick wall: a sink, a kettle, a microwave and a small fridge, over white cabinets, on a patterned tile floor.',
    caption: 'The kitchen',
  },
  {
    src: '/airbnb-photos/tank-house/photo-04.jpeg',
    house: 'tank-house',
    alt: 'The bathroom, lined in dark marble against orange-painted brick, with a white bathtub and a wall-mounted shower.',
    caption: 'The bathroom',
  },
  {
    src: '/airbnb-photos/tank-house/photo-09.jpeg',
    house: 'tank-house',
    alt: 'The house from the paved path that runs past it, tile roof low against the sky, a frangipani in the foreground, and open fields visible away to the right.',
    caption: 'From the path',
  },
  {
    src: '/airbnb-photos/tank-house/photo-06.jpeg',
    house: 'tank-house',
    alt: 'The orchard in rows of red earth with a solar street light above it, the lined pond in the middle distance, and the red house just visible through the trees at the left.',
    caption: 'The orchard, the water, and the house behind it',
  },
  {
    src: '/airbnb-photos/tank-house/photo-01.jpeg',
    house: 'tank-house',
    alt: 'Young fruit trees standing in bare red earth, widely spaced, with the boundary planting behind them.',
    caption: 'The trees are young',
  },

  {
    src: '/airbnb-photos/tree-house/photo-06.jpeg',
    house: 'tree-house',
    alt: 'The same raised house from further back, across a planted vegetable bed and framed by trees, with its upper deck and the columns carrying it both visible.',
    caption: 'Why they call it that',
  },
  {
    src: '/airbnb-photos/tree-house/photo-08.jpeg',
    house: 'tree-house',
    alt: 'The kitchen end of the upper room: a table faced in floral mosaic tile, a counter with a sink along the wall, and the corner of the bed just in frame.',
    caption: 'The kitchen',
  },
  {
    src: '/airbnb-photos/tree-house/photo-13.jpeg',
    house: 'tree-house',
    alt: 'A wooden-framed bed made up in white against a plain wall, with a window looking out into green.',
    caption: 'The bedroom',
  },
  {
    src: '/airbnb-photos/tree-house/photo-16.jpeg',
    house: 'tree-house',
    alt: 'A paved path curving between mown grass and mature trees, a white dog lying on the grass to one side, and the green mesh boundary fence beyond.',
    caption: 'The walk up to it',
  },
];
