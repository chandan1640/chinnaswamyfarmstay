/**
 * The still image of a viewpoint, and everything that depends on there being
 * one.
 *
 * This component is doing four jobs at once, which is why it has no 'use client'
 * directive and no hooks: it must be renderable from a Server Component.
 *
 *   1. The poster shown while the viewer chunk downloads and the first texture
 *      decodes.
 *   2. The fallback when WebGL is unavailable or the context is lost.
 *   3. The source for the page's Open Graph image.
 *   4. The only property imagery a crawler that does not execute JavaScript will
 *      ever see. Replacing a photo gallery with 360 panoramas must not mean
 *      replacing it with an empty box in the search index.
 *
 * Because of (4) it is a plain `img` with the node's real `alt` text, not a
 * canvas, not a background image, and not `next/image`. The files are already
 * WebP at a fixed size from our own generator, so routing them through the image
 * optimiser would cost a request per variant and return the same bytes.
 */

import type { CSSProperties } from 'react';

import type { PanoNode } from '@/content/types';
import { STILL_SIZE, panoramaPosterUrl, panoramaStillUrl } from '@/lib/panorama/resolve';

export type PanoramaPosterProps = {
  node: PanoNode;
  /**
   * Render `alt=""` and hide from assistive technology. Use when a sibling
   * already names the view, which is the case inside the live viewer: the
   * region there carries the name and the description.
   */
  decorative?: boolean;
  /**
   * Wrap the image in a `noscript` block instead of emitting it directly. The
   * viewer uses this once it has mounted, so the markup keeps a real image with
   * real alt text for anyone reading it without a script engine, while a visitor
   * with JavaScript never downloads the same picture twice.
   */
  noscript?: boolean;
  className?: string;
  loading?: 'eager' | 'lazy';
};

/**
 * The height of a panorama frame.
 *
 * `svh` rather than `vh` because mobile browser chrome makes `vh` taller than
 * the visible viewport, which crops the horizon off the bottom of a hero
 * panorama on exactly the devices most of this audience is using. `height` is
 * declared first as the fallback and `block-size` second: a browser without
 * `svh` drops the second declaration and keeps the first.
 */
export function panoramaFrameStyle(heightVh: number): CSSProperties {
  return {
    height: `${heightVh}vh`,
    blockSize: `${heightVh}svh`,
    minHeight: '16rem',
  };
}

/**
 * The plate that keeps a panorama in step with the light on the rest of the
 * page, at zero bandwidth cost.
 *
 * Two layers, and the split is the point. The wash is `--paper`, so it lightens
 * and warms the image at morning and noon and darkens and cools it at evening
 * and night, which is what "the whole property is in this light" has to mean.
 * The vignette is `--scrim`, which is a darkening in every phase, and seats
 * the frame in the page rather than letting it float.
 *
 * No CSS transition on either: the theme loop rewrites these custom properties
 * every frame, and a transition would lag behind the veil and smear the
 * inversion.
 */
export function PanoramaScrim() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0"
        style={{ background: 'var(--paper)', opacity: 0.18 }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 45%, transparent 45%, var(--scrim) 100%)',
          opacity: 0.55,
        }}
      />
    </div>
  );
}

export default function PanoramaPoster({
  node,
  decorative = false,
  noscript = false,
  className,
  loading = 'lazy',
}: PanoramaPosterProps) {
  const image = (
    // A plain img is the point: it has to survive without JavaScript, and the
    // asset is already an optimised fixed-size WebP from our own generator, so
    // next/image would cost a request per variant and return the same bytes.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={panoramaStillUrl(node)}
      alt={decorative ? '' : node.alt}
      aria-hidden={decorative || undefined}
      width={STILL_SIZE.width}
      height={STILL_SIZE.height}
      loading={loading}
      decoding="async"
      draggable={false}
      className={className}
      // The 32x16 poster costs a third of a kilobyte and covers the gap between
      // layout and decode, which on a slow connection is most of a second.
      style={{
        backgroundImage: `url(${panoramaPosterUrl(node)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    />
  );

  return noscript ? <noscript>{image}</noscript> : image;
}
