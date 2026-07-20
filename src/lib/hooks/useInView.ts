/**
 * A one-shot IntersectionObserver, expressed as a callback ref.
 *
 * This exists because almost every panorama on this site is below the fold by
 * design: the narrative scrolls, and a viewpoint is the reward at the end of a
 * passage. Mounting all of them on load would fetch several hundred kilobytes of
 * viewer code and a WebGL context per node before the visitor has read a
 * sentence.
 *
 * Two deliberate choices:
 *
 *   The ref is a *callback* ref stored in state rather than a `useRef` object.
 *   An effect cannot depend on `ref.current`, so a `useRef` version silently
 *   fails to observe anything when the node arrives on a later render (a
 *   conditional wrapper, a Suspense boundary resolving). Storing the node in
 *   state costs one extra render on mount and makes the effect correct.
 *
 *   `once` defaults to true. For load gating, "has been near the viewport" is
 *   the question, not "is near it now": flipping back to false would tear down
 *   a viewer the visitor is about to scroll back to.
 */

'use client';

import { useEffect, useState } from 'react';

export type UseInViewOptions = {
  /** Grow the observed box. 200px means "start work just before it is needed". */
  rootMargin?: string;
  threshold?: number;
  /** Latch true on first intersection and stop observing. */
  once?: boolean;
};

export type UseInViewResult<T extends Element> = [(node: T | null) => void, boolean];

export function useInView<T extends Element>({
  rootMargin = '200px',
  threshold = 0,
  once = true,
}: UseInViewOptions = {}): UseInViewResult<T> {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!node) return;

    // Very old browsers and some server-side test environments. Reporting true
    // degrades to "load everything", which is worse for data but not broken.
    // Deferred to a microtask so it arrives as an out of band signal rather
    // than as a synchronous cascading render inside this effect.
    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setInView(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // The last entry is the current state; earlier ones are coalesced
        // history the browser delivered in the same callback.
        const visible = entries[entries.length - 1]?.isIntersecting ?? false;
        if (visible) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin, threshold, once]);

  return [setNode, inView];
}

export default useInView;
