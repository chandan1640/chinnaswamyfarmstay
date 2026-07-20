/**
 * Which file on disk answers "this node, in this light, on this device".
 *
 * Pure. It takes the node, the phase and the tier as arguments and reads no
 * globals, no window, no store. That is what makes it testable and what lets a
 * Server Component call it for the poster while the client calls it for the
 * texture and both get the same answer.
 *
 * The fallback order is neighbour first, and the neighbour is chosen by
 * luminance class rather than by clock position. A noon photograph shown at
 * night is a hole punched in the page; an evening photograph shown at night is
 * simply a slightly earlier evening. So night falls back to evening before it
 * falls back to morning, and noon falls back to morning before evening.
 *
 * Layout on disk, fixed by `scripts/generate-placeholder-panoramas.mjs`:
 *
 *   public/panoramas/<node-id>/default.webp     the always-present master
 *   public/panoramas/<node-id>/<phase>.webp     one per entry in node.variants
 *   public/panoramas/<node-id>/still.webp       flat 16:9 view down the hero yaw
 *   public/panoramas/<node-id>/poster.jpg       32x16, a blur-up placeholder
 */

import type { PanoNode } from '@/content/types';
import { LUMINANCE_CLASS, PHASES, type Phase } from '@/lib/theme/palettes';

import { TIER_MAX_WIDTH, type TextureTier } from './textureTier';

const ROOT = '/panoramas';

/**
 * Equirectangular widths that actually exist. The generator emits one master at
 * 2048; when the real shoot lands and a 4096 ladder is produced, adding 4096
 * here is the whole change, because the desktop tier already asks for it.
 */
export const AVAILABLE_WIDTHS: readonly number[] = [2048];

/**
 * The width whose files carry no size suffix. Anything else is written as
 * `<name>.<width>.webp`, so adding a size can never rename an existing file.
 */
const BASE_WIDTH = 2048;

/** Dimensions of the flat still, as generated. Needed for the `img` aspect box. */
export const STILL_SIZE = { width: 1600, height: 900 } as const;

export type ResolvedPanorama = {
  url: string;
  /** The phase the file actually depicts, or null for the phase-neutral master. */
  phase: Phase | null;
  /** False when we had to substitute. Useful for a diagnostic, not for the UI. */
  exact: boolean;
  width: number;
  height: number;
};

/**
 * Preference order for a requested phase: itself, then the neighbour on the same
 * side of the light/dark divide, then the other neighbour, then the opposite.
 */
export function phaseFallbackOrder(phase: Phase): Phase[] {
  const index = PHASES.indexOf(phase);
  const next = PHASES[(index + 1) % PHASES.length];
  const previous = PHASES[(index + PHASES.length - 1) % PHASES.length];
  const opposite = PHASES[(index + 2) % PHASES.length];

  return LUMINANCE_CLASS[next] === LUMINANCE_CLASS[phase]
    ? [phase, next, previous, opposite]
    : [phase, previous, next, opposite];
}

/** Largest generated width the tier is allowed to ask for. */
export function panoramaWidthFor(tier: TextureTier): number {
  const cap = TIER_MAX_WIDTH[tier];
  const allowed = AVAILABLE_WIDTHS.filter((width) => width <= cap);
  return allowed.length > 0
    ? Math.max(...allowed)
    : Math.min(...AVAILABLE_WIDTHS);
}

function equirectUrl(nodeId: string, name: string, width: number): string {
  const suffix = width === BASE_WIDTH ? '' : `.${width}`;
  return `${ROOT}/${nodeId}/${name}${suffix}.webp`;
}

export function resolvePanorama(
  node: PanoNode,
  phase: Phase,
  tier: TextureTier,
): ResolvedPanorama {
  const width = panoramaWidthFor(tier);
  const height = width / 2;

  for (const candidate of phaseFallbackOrder(phase)) {
    if (node.variants.includes(candidate)) {
      return {
        url: equirectUrl(node.id, candidate, width),
        phase: candidate,
        exact: candidate === phase,
        width,
        height,
      };
    }
  }

  return {
    url: equirectUrl(node.id, 'default', width),
    phase: null,
    exact: false,
    width,
    height,
  };
}

/** The flat 16:9 view down the node's hero yaw. Poster, and no-WebGL fallback. */
export function panoramaStillUrl(node: PanoNode): string {
  return `${ROOT}/${node.id}/still.webp`;
}

/** 32x16 blur-up, cheap enough to sit behind the still while it decodes. */
export function panoramaPosterUrl(node: PanoNode): string {
  return `${ROOT}/${node.id}/poster.jpg`;
}
