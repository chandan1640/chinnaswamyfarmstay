/**
 * The six viewpoints, and the graph that joins them.
 *
 * Yaw is in radians, measured clockwise from the image seam, which is the
 * convention the viewer's equirectangular projection uses. Reciprocal links are
 * authored roughly a half turn apart (a link out at 1.15 comes back at about
 * 4.29) so that walking a link and turning round puts you facing where you came
 * from. That is the whole trick behind a tour feeling like a place.
 *
 * Every link is bidirectional. A one-way arrow strands the visitor at a node
 * with no way back except the browser button, and by then they have left.
 *
 * Every node lists all four phases. `scripts/generate-placeholder-panoramas.mjs`
 * writes a per-phase file for each one, so the variant path is exercised today
 * and real photography drops in later as a file replacement, not a refactor.
 * Nothing here causes the auto cycle to fetch anything: the viewer only swaps a
 * texture after a deliberate dial interaction, and never on a metered connection.
 *
 * WHAT THE VIEWPOINTS ARE, AND WHY THEY CHANGED. The graph shape is the one that
 * was authored for this tour and it is kept exactly: an entry node, a house hub
 * with an interior leaf, a hinge that reaches both houses, and a payoff node
 * behind a click. What changed is what each node depicts. The previous names
 * (an areca grove, a coffee-shaded old path, a valley of ridges) described the
 * invented Malnad estate from the recovered demo content, not this property.
 * These four describe things the listing actually confirms: the man-made pond,
 * the eighty year old stone water tank the house is built inside, the space under
 * its Mangalore tiles, and the infinity pool.
 *
 * THE LAST TWO ARE `provisional`. Nobody on this project has seen the tree
 * house. Its listing has since been found and read, so the fact rows on `/stay`
 * are sourced, but nothing confirms it stands on this land or what it looks
 * like. They are kept as nodes so the tour is built and tested against its real
 * shape, and flagged so no renderer presents them as a place we have walked.
 *
 * NODE IDS ARE DIRECTORY NAMES under `public/panoramas`, and
 * `scripts/verify-panoramas.mjs` reads the ids straight out of this file with a
 * regex. Renaming an id here without renaming the directory fails the build,
 * which is the intended failure: it is far better than a black sphere in
 * production.
 */

import type { PanoNode } from '@/content/types';
import { PHASES } from '@/lib/theme/palettes';

export const PANO_NODES: Record<string, PanoNode> = {
  pond: {
    id: 'pond',
    house: 'land',
    name: 'The pond',
    alt: 'Standing at the edge of the man-made pond that the listing describes, with the roof of the house beyond it. This viewpoint is a generated placeholder until the photograph is taken.',
    // The reason this node exists is the water and the birds it brings.
    defaultYaw: 0.42,
    variants: [...PHASES],
    links: [
      { nodeId: 'tank-outside', yaw: 1.15, label: 'Up to the house' },
      { nodeId: 'pool', yaw: 2.6, label: 'Round to the pool' },
    ],
  },

  'tank-outside': {
    id: 'tank-outside',
    house: 'tank-house',
    name: 'The tank, from outside',
    alt: 'Outside the stone walls of the eighty year old water storage tank that the house is built inside, with the Mangalore tile roof sitting over them. This viewpoint is a generated placeholder until the photograph is taken.',
    // Along the stone, which is the one thing here nobody else has.
    defaultYaw: 5.05,
    variants: [...PHASES],
    links: [
      { nodeId: 'tank-inside', yaw: 0.2, label: 'Inside the tank' },
      { nodeId: 'pool', yaw: 3.4, label: 'Out to the pool' },
      { nodeId: 'pond', yaw: 4.29, label: 'Back down to the pond' },
    ],
  },

  'tank-inside': {
    id: 'tank-inside',
    house: 'tank-house',
    name: 'Inside the tank',
    alt: 'Inside the house, within the old tank walls and under the Mangalore tiles: one bedroom, one bathroom, a kitchen and a fireplace, described by the listing as small and cosy. This viewpoint is a generated placeholder until the photograph is taken.',
    // Up into the tiles, which is the view that explains the whole building.
    defaultYaw: 1.95,
    variants: [...PHASES],
    links: [{ nodeId: 'tank-outside', yaw: 3.34, label: 'Back outside' }],
  },

  pool: {
    id: 'pool',
    house: 'tank-house',
    name: 'The pool',
    alt: 'At the infinity pool listed among the property features, a few steps from the house. This viewpoint is a generated placeholder until the photograph is taken.',
    // Out over the lip of the pool, which is the reason an infinity pool exists.
    defaultYaw: 0.9,
    variants: [...PHASES],
    links: [
      { nodeId: 'tank-outside', yaw: 0.26, label: 'Back to the house' },
      { nodeId: 'tree-house-approach', yaw: 2.05, label: 'On to the second house' },
      { nodeId: 'pond', yaw: 5.74, label: 'Down to the pond' },
    ],
  },

  'tree-house-approach': {
    id: 'tree-house-approach',
    house: 'tree-house',
    name: 'The tree house: the approach',
    alt: 'A placeholder viewpoint for the second house, the one the owner calls the tree house. The photograph has not been taken, and nothing about how this house looks, including whether it stands on this land, has been confirmed.',
    defaultYaw: 0.75,
    variants: [...PHASES],
    links: [
      { nodeId: 'tree-house-view', yaw: 1.3, label: 'Round to the view' },
      { nodeId: 'pool', yaw: 5.19, label: 'Back to the pool' },
    ],
    provisional: true,
  },

  'tree-house-view': {
    id: 'tree-house-view',
    house: 'tree-house',
    name: 'The tree house: the view',
    alt: 'A placeholder viewpoint for the view from the second house. Its listing mentions a balcony and a terrace and says nothing about what they look out on, so this image stands in for a photograph nobody has taken.',
    defaultYaw: 1.05,
    variants: [...PHASES],
    links: [{ nodeId: 'tree-house-approach', yaw: 4.44, label: 'Back to the approach' }],
    /**
     * The furthest node from the entry, and the heaviest one. Deferring it
     * behind a click keeps a full panorama off the wire for the visitors who
     * never get this far, which is most of them.
     */
    clickToEnter: true,
    provisional: true,
  },
};

/**
 * Tour order: the water, the tank from outside, inside it, back out to the pool,
 * then the two unconfirmed nodes last. Used by the viewer for prefetching the
 * next node and by the tour's keyboard order.
 *
 * The confirmed viewpoints come first deliberately. If a visitor stops halfway,
 * they stop having seen only things that are true.
 */
export const PANO_ORDER: string[] = [
  'pond',
  'tank-outside',
  'tank-inside',
  'pool',
  'tree-house-approach',
  'tree-house-view',
];
