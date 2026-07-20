/**
 * Scroll reveal: fade up once, when the element first comes near the viewport.
 *
 * The original did this with GSAP ScrollTrigger. We are not adding an animation
 * library to move two properties, so this is an IntersectionObserver and a CSS
 * transition, which is what the GSAP version compiled down to anyway.
 *
 * FOUR RULES IT KEEPS, ALL OF WHICH ARE EASY TO GET WRONG:
 *
 *   Only `opacity` and `transform` are animated. Both are composited, so the
 *   reveal never triggers layout or paint. Animating `height`, `top` or
 *   `margin` here would make a page of a dozen sections stutter on a phone.
 *
 *   It fires once. `useInView` defaults to `once: true` and disconnects on the
 *   first intersection, so scrolling back up does not replay anything. A reveal
 *   that re-hides content the visitor has already read is a bug, not an effect.
 *
 *   Under `prefers-reduced-motion` it renders fully visible and OBSERVES
 *   NOTHING. The CSS half of that is a media query, so the very first painted
 *   frame is already correct; the JS half is refusing to attach the ref, so no
 *   observer is ever constructed. Doing only the CSS half would leave a
 *   pointless observer per element on the page.
 *
 *   With scripting off the content is visible. The hidden starting state lives
 *   inside `@media (scripting: enabled)`, so a browser with JavaScript disabled
 *   (or one that failed to load the bundle) shows the page rather than a column
 *   of invisible sections. Browsers too old to know the `scripting` feature
 *   ignore the block entirely and land on the same safe side.
 *
 * It reuses `lib/hooks/useInView` rather than writing a second observer hook.
 * That hook's callback-ref shape is what makes this work when the element
 * arrives on a later render, which is exactly what happens when a `Reveal` sits
 * inside a Suspense boundary that has just resolved.
 */

'use client';

import { createElement, useSyncExternalStore, type ReactNode } from 'react';

import { useInView } from '@/lib/hooks/useInView';

const REVEAL_CSS = `
@media (scripting: enabled) {
  .fs-reveal {
    opacity: 0;
    transform: translate3d(0, 14px, 0);
  }
}

.fs-reveal {
  transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}

.fs-reveal--in {
  opacity: 1;
  transform: none;
}

/*
 * \`transition: none\` rather than relying on the global reduced-motion block,
 * which only shortens durations to 0.01ms. The starting state is overridden
 * here too, so nothing ever has to travel from it.
 */
@media (prefers-reduced-motion: reduce) {
  .fs-reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
`;

/**
 * The tags a reveal is ever wrapped in. A closed union rather than
 * `ElementType`, so the element cannot be an arbitrary component whose props
 * this would silently drop, and so `createElement` stays typed.
 */
export type RevealTag = 'div' | 'section' | 'article' | 'figure' | 'li' | 'p' | 'ul' | 'header';

export type RevealProps = {
  children: ReactNode;
  /** Stagger, in milliseconds. Applied as a transition delay, not a timer. */
  delay?: number;
  as?: RevealTag;
  className?: string;
};

/** One MediaQueryList for the whole page, created on first use in the browser. */
let motionQuery: MediaQueryList | null = null;

function getMotionQuery(): MediaQueryList {
  motionQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return motionQuery;
}

function subscribeToMotionPreference(onChange: () => void): () => void {
  const query = getMotionQuery();
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/**
 * Live, because a visitor can change the OS setting with the tab open and the
 * next section down should honour it.
 *
 * `useSyncExternalStore` rather than `useState` plus an effect: a media query IS
 * an external store, the server snapshot is a required third argument rather
 * than an afterthought, and reading it in an effect would mean a render at the
 * wrong value followed by a cascading second one. The server snapshot is
 * `false`, which is safe here: the CSS media query has already made the element
 * visible for a reduced-motion visitor before any of this resolves.
 */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => getMotionQuery().matches,
    () => false,
  );
}

export default function Reveal({
  children,
  delay = 0,
  as = 'div',
  className = '',
}: RevealProps) {
  const reduced = usePrefersReducedMotion();
  // Shrink the root by 12% at the bottom rather than asking for a fraction of
  // the element to be visible. A ratio threshold silently never fires for an
  // element taller than the viewport, which is exactly what a section on a
  // narrow phone is, and the failure mode is content that stays invisible.
  const [setNode, inView] = useInView<HTMLElement>({
    rootMargin: '0px 0px -12% 0px',
    threshold: 0,
  });

  const shown = reduced || inView;

  return (
    <>
      <style
        href="fs-reveal"
        precedence="medium"
        dangerouslySetInnerHTML={{ __html: REVEAL_CSS }}
      />
      {createElement(
        as,
        {
          // Withholding the ref is what makes "observes nothing" true.
          ref: reduced ? undefined : setNode,
          className: `fs-reveal${shown ? ' fs-reveal--in' : ''}${className ? ` ${className}` : ''}`,
          style: delay && !reduced ? { transitionDelay: `${delay}ms` } : undefined,
        },
        children,
      )}
    </>
  );
}
