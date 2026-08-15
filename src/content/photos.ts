/**
 * The photographs. This is the only imagery on the site.
 *
 * WHERE THEY CAME FROM. Both Airbnb listings, pulled down as source material:
 * 17 from the tank house (2026-07-24) and 45 from the tree house (2026-08-03).
 * `public/airbnb-photos/` holds all 62. This file holds the 26 that somebody has
 * actually opened, because the alt text here is content: it says what is in the
 * frame, and it cannot be written from a filename. Adding a photograph to the
 * page means opening it first.
 *
 * ORDER IS BY HOW GOOD THE PICTURE IS, best first, within each house. It used to
 * be narrative (the building, then inside it, then the land) and that is a fine
 * rule for a page somebody reads top to bottom. This is a gallery: most people
 * see the first row and decide, so the first row has to be the best row.
 *
 * WHAT IS LEFT OUT, AND WHY. All 62 were looked at. Excluded:
 *
 *   - `tree-house/photo-31`, the clearest shot of the pond on the property, has
 *     a child and a dog swimming in it. A guest's child is not our illustration.
 *   - `tree-house/photo-20/21/23/24` carry a burned-in camera watermark
 *     ("Bengaluru Urban, Bangalore Division 2023.11.19 ... Powered by Triple
 *     Camera") across the bottom of the frame.
 *   - `tank-house/photo-18` has rounded corners and a white border rendered into
 *     the pixels; it is an export of a screenshot, not a photograph.
 *   - `tank-house/photo-13` is a toilet, with the photographer reflected in the
 *     marble behind it.
 *   - `tank-house/photo-11` has the edge of somebody's clothing in the frame.
 *   - `tank-house/photo-17` is mostly a tarpaulin over a rotavator.
 *   - `tree-house/photo-04` is out of focus. `tree-house/photo-39` is a close-up
 *     of a steel stair.
 *   - The rest are mid-build (a truck bogged in mud, spoil heaps, sandbags) or
 *     mid-use (an unmade bed, a bathroom in use).
 *
 * NO CAPTIONS. The photographs carry themselves; `alt` is never displayed, it is
 * what a screen reader reads.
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
 * storage tank" but does not show it.
 */

import type { Photo } from '@/content/types';

/**
 * Best first, grouped by house at render time off the `house` field.
 *
 * `width` and `height` are the file's real pixel size, stated per photograph
 * because these are not all one shape. `scripts/verify-photos.mjs` checks every
 * one of them against the file on disk in `prebuild`.
 */
export const FARM_PHOTOS: Photo[] = [
  /* ---- The Tank House ---------------------------------------------------- */
  {
    src: '/airbnb-photos/tank-house/photo-16.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The tank house end-on: a steep Mangalore tile roof over red brick, a pair of pale green shuttered doors, and a mown bank held back by a low block wall, with mango trees and bare red earth in front.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-03.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The long side of the house across an open yard, tile roof running the full width, a planted border of cannas and young trees at its foot, and a single slab of granite set as a bench in the foreground.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-09.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The house from the paved path that runs past it, tile roof low against the sky, a frangipani in the foreground, and open fields visible away to the right.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-08.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The gable end of the house after rain: red brick under a Mangalore tile roof, a grey steel door and a louvred window, wet flagstone paving with grass in the joints, and grassed banks rising to the walls on both sides.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-07.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The brick gable seen at an angle from the flagstone path, a citrus bush trained against the wall, and mature trees in flower closing over the path beyond.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-06.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The orchard in rows of red earth with a solar street light above it, the lined pond in the middle distance, and the red house just visible through the trees at the left.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-02.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'Rows of young trees in bare red earth, a gravel track curving through them in the foreground, and in the middle distance a wide shallow basin of water with a pale lining, backed by a green mesh boundary fence.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-10.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'Inside the single room: a bed made up in blue against a bare brick wall, a white table and a blue plastic chair under the grilled window, an air conditioner high on the wall, and the underside of the tile roof carried on wooden rafters.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-05.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The kitchen counter along a brick wall: a sink, a kettle, a microwave and a small fridge, over white cabinets, on a patterned tile floor.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-14.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The desk under the windows: a white worktop against the brick wall, a chair drawn up to it, an air conditioner above, and the orchard and boundary fence bright through the glass on both sides.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-04.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'The bathroom, lined in dark marble against orange-painted brick, with a white bathtub and a wall-mounted shower.',
  },
  {
    src: '/airbnb-photos/tank-house/photo-01.jpeg',
    house: 'tank-house',
    width: 1200,
    height: 900,
    alt: 'Young fruit trees standing in bare red earth, widely spaced, with the boundary planting behind them.',
  },

  /* ---- The Tree House ---------------------------------------------------- */
  {
    src: '/airbnb-photos/tree-house/photo-01.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 800,
    alt: 'The tree house: a white two-storey building lifted on slim steel columns among mature trees, with a railed deck running along the upper floor and open shaded ground beneath it.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-42.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'Two folding chairs with painted elephant backs either side of a small wooden stool, drawn up to a long window that looks straight out over the orchard rows in red earth.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-10.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'The window corner of the upper room in the early morning: two carved folding chairs and a small painted octagonal table, with the orchard and the boundary fence soft in mist through the glass.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-14.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'A pale dog sitting on the steel deck outside the open door, looking out over young trees and scrub that fade into morning mist.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-06.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 801,
    alt: 'The same raised house from further back, across a planted vegetable bed and framed by trees, with its upper deck and the columns carrying it both visible.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-44.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'The bedroom: a wooden-framed double bed made up in white with towels folded on it, a curved wardrobe, an air conditioner, and a wide window onto a green field.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-09.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'A bed made up in white pushed under a long window, with a branch across the glass and open ground running away into mist beyond it.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-05.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 800,
    alt: 'The upper deck: a wooden table and blue chairs on steel grating outside an open door, with tree canopy at the railing and a field beyond it.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-07.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 800,
    alt: 'The kitchen end of the upper room from above: a drop-leaf table faced in patterned tile, a counter with a sink and a gas ring under the louvred windows, and a fridge in the corner.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-33.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'An earth track running between young trees on one side and a stand of banana plants on the other, a solar street light over it, and the white house showing through the trees at the end.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-45.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'The view out from beside the house: coconut palms along the boundary, green crop fields and polytunnels beyond the fence, and a tree trunk close in the frame.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-02.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 800,
    alt: 'The tree house from the front with its open shaded ground floor, the steel stair up to the deck, and a circular fire pit set in the swept earth in front of it.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-27.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'Young trees and green ground cover after rain, with the pale house small among the trees in the distance.',
  },
  {
    src: '/airbnb-photos/tree-house/photo-16.jpeg',
    house: 'tree-house',
    width: 1200,
    height: 900,
    alt: 'A paved path curving between mown grass and mature trees, a white dog lying on the grass to one side, and the green mesh boundary fence beyond.',
  },
];
