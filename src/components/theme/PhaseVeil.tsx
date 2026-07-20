/**
 * The sheet that covers the inversion.
 *
 * Dusk to night and night to dawn flip which side of the light/dark divide the
 * site is on. Those two crossings cannot be blended: interpolating dark ink on
 * light ground towards light ink on dark ground passes through a point where the
 * two meet and nothing is readable. So the palette hard-cuts in a single frame,
 * and this veil, cross-fading between the outgoing and incoming paper colour,
 * dims up to soften the cut and back down afterwards. Its opacity curve (see
 * `cycle.ts`) is eased and capped well under full, so the result reads as the
 * light changing over the whole property rather than as a flash.
 *
 * It sits above everything, the sky and the grain included, because a veil with
 * the grain still multiplying over it would show the texture brightening as the
 * sheet came up.
 *
 * Its opacity comes from the per-frame channel and is written straight to
 * style through a ref. Driving it from React state would re-render this
 * component sixty times a second, for the roughly seven seconds out of every
 * thirty-six that the two inversions are actually ramping.
 */

'use client';

import { useEffect, useRef } from 'react';

import { subscribeFrame } from '@/lib/theme/store';

export default function PhaseVeil() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastOpacity = -1;
    let lastColor = '';

    return subscribeFrame((_cycle, resolved) => {
      const el = ref.current;
      if (!el) return;

      // Two decimals is finer than any eye can follow and cuts the number of
      // style writes on a mostly-idle page to zero.
      const opacity = Math.round(resolved.veil * 100) / 100;
      if (opacity === lastOpacity) return;

      if (opacity > 0 && resolved.veilColor !== lastColor) {
        lastColor = resolved.veilColor;
        el.style.backgroundColor = resolved.veilColor;
      }

      // Hidden rather than merely transparent, so the compositor is not holding
      // a full-viewport layer for the twenty-nine seconds it is doing nothing.
      if ((opacity === 0) !== (lastOpacity === 0)) {
        el.style.visibility = opacity === 0 ? 'hidden' : 'visible';
      }

      lastOpacity = opacity;
      el.style.opacity = String(opacity);
    });
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[900]"
      style={{ opacity: 0, visibility: 'hidden' }}
    />
  );
}
