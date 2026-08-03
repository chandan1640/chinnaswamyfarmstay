/**
 * The public face of the 360 viewer, and the SSR boundary.
 *
 * Three layers, and all three are load bearing:
 *
 *   This file is a Client Component whose only real job is to hold
 *   `dynamic(..., { ssr: false })`. That option is illegal inside a Server
 *   Component in the App Router and fails the production build, so it cannot
 *   live on a page. Putting it here means the pages that use panoramas stay
 *   Server Components and render `<PanoramaViewer nodeId="..." />` and nothing
 *   else.
 *
 *   PanoramaViewerImpl holds the library and its stylesheet, so both code split
 *   into the lazy chunk instead of blocking first paint on every route.
 *
 *   PanoramaPoster is plain markup with no client boundary at all, which is what
 *   lets the still image and its alt text exist in the server-rendered HTML.
 *
 * The intersection gate is here rather than inside the impl on purpose: gating
 * the *element* would still download several hundred kilobytes of viewer and
 * three.js for a panorama six screens down the page. Gating the `dynamic()`
 * element means the chunk itself is not requested until the frame is within
 * 200px of the viewport.
 */

'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import { PANO_NODES } from '@/content/panoramas';
import { useInView } from '@/lib/hooks/useInView';

import PanoramaPoster, { PanoramaScrim, panoramaFrameStyle } from './PanoramaPoster';

/**
 * No `loading` slot. That slot unmounts the moment the chunk resolves, which is
 * long before a texture has been decoded, so using it for the poster produces a
 * visible poster, then black box, then panorama. The impl renders its own poster
 * and drops it on the viewer's `ready` event instead.
 */
const PanoramaViewerImpl = dynamic(() => import('./PanoramaViewerImpl'), {
  ssr: false,
});

export type PanoramaViewerProps = {
  nodeId: string;
  /** Frame height, in small viewport height units. */
  heightVh?: number;
  caption?: string;
  /** Mount the whole six node tour rather than a single fixed viewpoint. */
  tour?: boolean;
  className?: string;
};

/**
 * Tall enough that the horizon has somewhere to sit, short enough that the
 * paragraph after it is still on screen. The panoramas are punctuation in a
 * piece of writing, not the writing.
 */
const DEFAULT_HEIGHT_VH = 68;

export default function PanoramaViewer({
  nodeId,
  heightVh = DEFAULT_HEIGHT_VH,
  caption,
  tour = false,
  className,
}: PanoramaViewerProps) {
  const [setFrameRef, inView] = useInView<HTMLDivElement>({ rootMargin: '200px' });
  const [entered, setEntered] = useState(false);

  const node = PANO_NODES[nodeId];
  // A content typo should cost a missing figure, not a broken route.
  if (!node) return null;

  // The heaviest node on the site is deferred behind a deliberate press rather
  // than behind scrolling past it, so the visitors who never reach the end of
  // the tree house branch never pay for its panorama. Nothing else may preload
  // it either: see `clickToEnter` in content/panoramas.
  const gated = node.clickToEnter === true;
  const mounted = gated ? entered : inView;

  return (
    <figure className={className}>
      <div
        ref={setFrameRef}
        className="relative overflow-hidden rounded-sm border border-hairline bg-surface"
        style={panoramaFrameStyle(heightVh)}
      >
        {mounted ? (
          <PanoramaViewerImpl nodeId={nodeId} heightVh={heightVh} tour={tour} />
        ) : (
          // Server rendered, so this is the image in the initial HTML: the
          // crawler's only view of the property, and the whole experience for a
          // visitor without JavaScript. The impl swaps in its own copy once it
          // mounts, which is why there is no `noscript` duplicate here.
          // Always lazy. An eager 1600x900 still on every ungated node meant a
          // chapter with two panoramas fetched both at load, including the one
          // six screens down, competing with the font and the boot script for
          // the first bytes and defeating the 200px intersection gate that
          // exists to defer exactly these. A lazy image that is already in the
          // viewport at parse time is still fetched immediately, so nothing
          // above the fold is delayed by this.
          <PanoramaPoster
            node={node}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Above the canvas, below the controls: the controls carry z-20 and
            this is unpositioned in the stacking order. */}
        <PanoramaScrim />

        {gated && !entered ? (
          <div className="absolute inset-0 z-20 flex items-end justify-center p-6">
            <button
              type="button"
              onClick={() => setEntered(true)}
              className="rounded-sm border border-hairline-strong bg-accent-fill px-5 py-3 text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Step out to the view
              <span className="sr-only">
                {' '}
                (loads the interactive 360 panorama of {node.name})
              </span>
            </button>
          </div>
        ) : null}
      </div>

      {caption ? (
        // Outside the frame on purpose. Text set over the scrim cannot be shown
        // to clear 4.5:1 in the light phases, and the contrast tests only
        // guarantee the page tokens on the page background.
        <figcaption className="mt-3 text-sm text-ink-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
