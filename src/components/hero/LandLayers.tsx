'use client';

/**
 * The land: three parallax layers of inline SVG behind the hero copy.
 *
 * WHY THIS IS NOT WEBGL, AND THAT IS A DECISION RATHER THAN AN OVERSIGHT.
 * The site being restored drew these layers with react-three-fiber on a WebGL
 * canvas. That would put three.js in front of first paint on the landing route,
 * for a picture that is three filled paths and a handful of ellipses. (It used
 * to be a second WebGL surface, after the 360 tour's; the tour is gone and
 * three.js went with it, which makes this decision cheaper still.) This site's visitors are substantially on
 * mid-range Android over Indian mobile data, where that trade is not close. The
 * shapes below are a few hundred bytes of markup, they are in the server HTML,
 * and they recolour with the hour for free because their fills are theme tokens.
 *
 * WHAT THE SHAPES ARE. Not generic mountains: a far ridge with the silhouettes
 * of old shade trees standing on it, a nearer dark bank falling into a shallow
 * valley, and a broad paddy foreground with two bund lines and the pond. The
 * pond is the one piece of literal reportage here (the listing confirms a
 * man-made pond); everything else is a landscape mark, not a claim.
 *
 * PARALLAX, in the order the browser will try it:
 *
 *   1. A CSS scroll-driven animation (`animation-timeline: scroll(root block)`),
 *      behind an `@supports` guard. This runs off the main thread entirely, so
 *      the parallax cannot be janked by anything React is doing, and it costs no
 *      JavaScript at all.
 *   2. Failing that, one rAF-throttled scroll listener that reads `window.scrollY`
 *      (a cheap scroll-position read, never `getBoundingClientRect`) at most once
 *      per frame and writes a transform. Nothing else is read, nothing but
 *      `transform` is written, so no frame does layout.
 *   3. Under `prefers-reduced-motion` neither path runs: the layers are placed
 *      statically and never move. The media query is watched, not merely sampled,
 *      because the setting can be turned on while the page is open.
 *
 * Exactly one of the first two paths is ever live: the effect returns early when
 * `CSS.supports` says the timeline is available, so the two can never fight over
 * the same transform.
 *
 * The colours are all `--fs-land-*` custom properties. Those are declared by
 * `LandHero` on `.fs-hero`, deliberately: the copy's own backdrop is painted from
 * `--fs-land-near` so that the text and the field it sits on can never disagree,
 * and a single owner for both is what keeps that true.
 */

import { useEffect, useRef, type CSSProperties } from 'react';

/**
 * How far each layer drags behind the scroll, as a percentage of ITS OWN height,
 * across the first viewport of scrolling. Positive is downward: a layer that
 * moves down as the page moves up is a layer that appears further away. Far
 * lags most, the foreground barely at all, which is also what keeps the near
 * field glued to the copy block it is the backdrop for.
 */
const LAYERS = [
  { id: 'far', shift: 12 },
  { id: 'mid', shift: 7 },
  { id: 'near', shift: 3 },
] as const;

const LAND_CSS = `
.fs-land {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

/*
 * Each layer is its own box anchored to the bottom of the hero, so a layer's
 * height is a share of the viewport rather than a share of a drawing. The 6%
 * of overhang below the hero is what a foreground layer moving upward eats
 * into: without it, an upward shift would lift the field off the bottom edge
 * and show sky under the paddy.
 */
.fs-land__layer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -6%;
}

.fs-land__layer--far { height: 72%; }
.fs-land__layer--mid { height: 56%; }
.fs-land__layer--near { height: 38%; }

/*
 * "slice" rather than "none". Stretching the viewBox to the box would turn the
 * shade trees into thin spikes at 360px wide; slice scales uniformly and crops
 * the sides instead, so the trees keep their proportions and the composition
 * simply narrows to its middle. Everything worth seeing is therefore drawn near
 * the centre of the 1440-unit viewBox.
 */
.fs-land__layer svg {
  display: block;
  width: 100%;
  height: 100%;
}

.fs-land__shape--far { fill: var(--fs-land-far); }
.fs-land__shape--mid { fill: var(--fs-land-mid); }
.fs-land__shape--near { fill: url(#fs-land-field); }

.fs-land__stop--rich { stop-color: var(--fs-land-field); }
.fs-land__stop--pale { stop-color: var(--fs-land-near); }

/* Bunds: the low earth walls between paddy plots. Drawn, not implied. */
.fs-land__bund {
  fill: none;
  stroke: var(--fs-land-bund);
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0.6;
}

.fs-land__water { fill: var(--fs-land-water); }

@supports (animation-timeline: scroll()) {
  .fs-land__layer {
    /*
     * The duration is required by the shorthand and ignored by a scroll
     * timeline, which is driven by position rather than time. The range is the
     * first viewport of scrolling: past that the hero is gone and there is
     * nothing left to parallax.
     */
    animation: fs-land-parallax 1s linear both;
    animation-timeline: scroll(root block);
    animation-range: 0 100vh;
  }
}

@keyframes fs-land-parallax {
  to { transform: translate3d(0, var(--fs-land-shift, 0%), 0); }
}

/*
 * "animation: none", not a shorter duration. The reduced-motion block in
 * globals.css forces every animation to 0.01ms, which for a scroll-driven
 * animation means nothing at all (it has no duration to shorten) and for a
 * timed one would snap it to its end state rather than stop it.
 */
@media (prefers-reduced-motion: reduce) {
  .fs-land__layer {
    animation: none;
    transform: none;
  }
}
`;

/**
 * A rain tree: short trunk, wide flat canopy. Drawn BEFORE the land mass in each
 * layer so the mass paints over the trunk's foot, which means a tree only has to
 * be placed approximately on the ridge line and never floats above it.
 */
function ShadeTree({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3 40 L-2.2 -20 L2.2 -20 L3 40 Z" />
      <ellipse cx="0" cy="-38" rx="42" ry="16" />
      <ellipse cx="-25" cy="-29" rx="26" ry="12" />
      <ellipse cx="27" cy="-31" rx="27" ry="13" />
      <ellipse cx="3" cy="-50" rx="26" ry="11" />
    </g>
  );
}

export default function LandLayers() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Path 1 is live: the browser is animating these off the main thread and
    // must not have a second writer.
    if (
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'scroll()')
    ) {
      return;
    }

    const layers = Array.from(
      root.querySelectorAll<HTMLElement>('[data-fs-shift]'),
    );
    if (layers.length === 0) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const write = () => {
      frame = 0;
      // The only measurement taken anywhere in this component. Both values are
      // scroll/viewport state, not layout: neither forces a style recalculation.
      const height = window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, window.scrollY / height));
      for (const layer of layers) {
        const shift = Number(layer.dataset.fsShift ?? 0) * progress;
        layer.style.transform = `translate3d(0, ${shift}%, 0)`;
      }
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(write);
    };

    const cancel = () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    /** Re-reads the motion preference and attaches or detaches accordingly. */
    const sync = () => {
      if (motionQuery.matches) {
        window.removeEventListener('scroll', onScroll);
        cancel();
        // Hand the layers back to the stylesheet, which places them statically.
        for (const layer of layers) layer.style.removeProperty('transform');
        return;
      }
      // Adding the same listener twice is a no-op, so sync is safe to re-run.
      window.addEventListener('scroll', onScroll, { passive: true });
      write();
    };

    sync();
    motionQuery.addEventListener('change', sync);

    return () => {
      motionQuery.removeEventListener('change', sync);
      window.removeEventListener('scroll', onScroll);
      cancel();
    };
  }, []);

  return (
    <>
      <style href="fs-land" precedence="high" dangerouslySetInnerHTML={{ __html: LAND_CSS }} />
      {/* Decorative. It carries no information a screen reader could use and it
          must never intercept a pointer aimed at the CTAs above it. */}
      <div className="fs-land" ref={rootRef} aria-hidden="true">
        {LAYERS.map(({ id, shift }) => (
          <div
            key={id}
            className={`fs-land__layer fs-land__layer--${id}`}
            data-fs-shift={shift}
            style={{ '--fs-land-shift': `${shift}%` } as CSSProperties}
          >
            {id === 'far' && (
              <svg
                viewBox="0 0 1440 620"
                preserveAspectRatio="xMidYMax slice"
                focusable="false"
              >
                <g className="fs-land__shape--far">
                  <ShadeTree x={250} y={104} scale={0.45} />
                  <ShadeTree x={700} y={143} scale={0.4} />
                  <ShadeTree x={1120} y={78} scale={0.5} />
                  {/* A long, barely-moving skyline. The farm sits in a shallow
                      dish, so the far edge is a rise, not a peak. */}
                  <path d="M0 620 L0 150 C 150 118 280 96 430 104 C 570 112 660 148 800 138 C 940 128 1040 78 1190 74 C 1300 71 1380 88 1440 96 L1440 620 Z" />
                </g>
              </svg>
            )}

            {id === 'mid' && (
              <svg
                viewBox="0 0 1440 480"
                preserveAspectRatio="xMidYMax slice"
                focusable="false"
              >
                <g className="fs-land__shape--mid">
                  <ShadeTree x={170} y={86} scale={0.72} />
                  <ShadeTree x={800} y={196} scale={0.5} />
                  <ShadeTree x={1245} y={64} scale={0.8} />
                  {/* The near bank: high shoulders, a shallow valley at centre
                      left. This is the dark mass the sky reads against. */}
                  <path d="M0 480 L0 96 C 130 78 250 96 380 132 C 480 160 520 196 620 200 C 760 206 880 150 1010 108 C 1120 72 1300 60 1440 66 L1440 480 Z" />
                </g>
              </svg>
            )}

            {id === 'near' && (
              <svg
                viewBox="0 0 1440 340"
                preserveAspectRatio="xMidYMax slice"
                focusable="false"
              >
                <defs>
                  {/*
                   * The field pales towards the viewer. That is how mist sits on
                   * a field at dawn, and it is also the contrast budget: the copy
                   * sits on the pale end, which is the end the ratios in
                   * LandHero were measured against.
                   */}
                  <linearGradient id="fs-land-field" x1="0" y1="0" x2="0" y2="1">
                    <stop className="fs-land__stop--rich" offset="0" />
                    <stop className="fs-land__stop--pale" offset="0.62" />
                  </linearGradient>
                </defs>
                <path
                  className="fs-land__shape--near"
                  d="M0 340 L0 92 C 220 62 430 74 650 100 C 870 126 1090 138 1440 120 L1440 340 Z"
                />
                {/*
                 * Kept to the right of the copy column on purpose: LandHero's
                 * backdrop fades out before this x, so the pond is never
                 * half-covered by the text's own surface.
                 */}
                <ellipse className="fs-land__water" cx="1180" cy="236" rx="130" ry="34" />
                <path className="fs-land__bund" d="M0 176 C 300 152 700 172 1440 196" />
                <path className="fs-land__bund" d="M0 254 C 340 240 780 256 1440 272" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
