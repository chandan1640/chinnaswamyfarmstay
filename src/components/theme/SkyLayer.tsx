/**
 * The sky behind the whole site, and the grain in front of it.
 *
 * This is the visible half of "The Land at Every Hour". A single fixed,
 * full-viewport element paints a three-stop vertical gradient through
 * `--sky-top`, `--sky-mid` and `--sky-bottom`, with the two translucent washes
 * `--light-warm` and `--light-cool` layered over it as off-centre radial blooms:
 * warm high on the right where the sun is, cool low on the left where the pond
 * is. Those five custom properties are rewritten on `<html>` by the rAF loop in
 * `lib/theme/store.ts`, which is why THIS COMPONENT NEVER RE-RENDERS. It has no
 * props, no state and no subscription. The cascade repaints it; React does not.
 *
 * Three details that look like style choices and are not:
 *
 *   `transition: none` on every painted surface here. `theme.css` registers the
 *   colour tokens with `@property`, which makes them animatable, and there is
 *   exactly one interpolator in this system: the rAF loop. A CSS transition on
 *   top of it would be a second one, permanently chasing the first, and the
 *   inversion veil (whose opacity is written per frame and is not a registered
 *   property) would desynchronise from the colour swap it exists to hide.
 *
 *   `body { background-color: transparent }`. The sky sits at `z-index: -1`, and
 *   a negative-z-index positioned child paints BEFORE the backgrounds of in-flow
 *   block descendants. Since `<html>` carries a background of its own, `<body>`'s
 *   background does not propagate to the canvas: it is a normal box, painted
 *   after the sky and therefore over it. Clearing it is what makes the sky
 *   visible at all. The rule is deliberately unlayered, so it wins over the
 *   `@layer base` declarations in `globals.css` regardless of source order.
 *   The page background IS the sky. Sections that need paper under their text
 *   set it themselves.
 *
 *   The grain is a separate fixed element at a positive z-index, not a child of
 *   the sky, because it belongs in FRONT of the content: it is the paper the
 *   site is printed on, not weather. It is one 140px SVG turbulence tile,
 *   repeated, so it costs a single decode and no per-frame work. Reduced motion
 *   removes it, as the original site did.
 *
 * Rendered by `ThemeProvider`, once, above everything else. Nothing else should
 * mount it.
 */

const SKY_CSS = `
.fs-sky {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
  background: linear-gradient(
    to bottom,
    var(--sky-top) 0%,
    var(--sky-mid) 52%,
    var(--sky-bottom) 100%
  );
  transition: none;
}

body { background-color: transparent; }

.fs-sky__bloom { position: absolute; inset: 0; transition: none; }

.fs-sky__bloom--warm {
  background: radial-gradient(120% 80% at 78% 12%, var(--light-warm) 0%, transparent 60%);
}

.fs-sky__bloom--cool {
  background: radial-gradient(130% 90% at 20% 92%, var(--light-cool) 0%, transparent 62%);
}

/*
 * Humidity. Oversized and offset so the drift never brings an edge into view,
 * and soft-light so it reads as depth in the sky rather than as a shape on top
 * of it. Ninety seconds end to end is slow enough that it is only noticeable if
 * you sit still and look, which is the point of the whole site.
 */
.fs-sky__haze {
  position: absolute;
  top: -20%;
  left: -60%;
  width: 220%;
  height: 90%;
  opacity: 0.55;
  mix-blend-mode: soft-light;
  background:
    radial-gradient(60% 55% at 25% 40%, var(--light-warm) 0%, transparent 55%),
    radial-gradient(50% 45% at 70% 55%, var(--light-cool) 0%, transparent 60%),
    radial-gradient(45% 40% at 50% 30%, var(--light-warm) 0%, transparent 55%);
  animation: fs-sky-drift 90s linear infinite alternate;
}

@keyframes fs-sky-drift {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(22%, 4%, 0); }
}

.fs-grain {
  position: fixed;
  inset: 0;
  z-index: 9;
  pointer-events: none;
  opacity: 0.045;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/*
 * Multiplied noise on a dark paper is invisible: dark times dark is dark. Night
 * is the one inverted phase, so it screens instead, and at a lower opacity
 * because added light on a night page shows up far more readily than subtracted
 * light on a day one.
 */
html[data-phase="night"] .fs-grain {
  mix-blend-mode: screen;
  opacity: 0.03;
}

/*
 * "animation: none" rather than a shorter duration: the reduced-motion block in
 * globals.css forces every animation to 0.01ms !important, which would not stop
 * the drift, it would snap it to its end state. Naming the property kills it.
 */
@media (prefers-reduced-motion: reduce) {
  .fs-sky__haze { animation: none; }
  .fs-grain { display: none; }
}
`;

export default function SkyLayer() {
  return (
    <>
      {/*
       * `precedence` makes React hoist this into <head> during the server render
       * and dedupe it, so the sky is styled in the very first painted frame
       * rather than after a flash of unstyled gradient.
       */}
      <style
        href="fs-sky"
        precedence="high"
        dangerouslySetInnerHTML={{ __html: SKY_CSS }}
      />
      {/* Decorative in the strictest sense: it carries no information a screen
          reader could use, and it must never intercept a pointer. */}
      <div className="fs-sky" aria-hidden="true">
        <div className="fs-sky__bloom fs-sky__bloom--warm" />
        <div className="fs-sky__bloom fs-sky__bloom--cool" />
        <div className="fs-sky__haze" />
      </div>
      <div className="fs-grain" aria-hidden="true" />
    </>
  );
}
