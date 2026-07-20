/**
 * The hero. Full viewport, the sky showing through at the top, the land rising
 * from the bottom, and the headline sitting on the land.
 *
 * A server component. There is no state and no clock here: the sky behind it is
 * painted by `SkyLayer` from custom properties, the land recolours from those
 * same properties, and the entrance animation is CSS. The only JavaScript on the
 * route's critical path is `LandLayers`' parallax fallback, and even that stands
 * down when the browser can drive the animation itself.
 *
 * THE CONTRAST PROBLEM, AND WHY THE COPY HAS ITS OWN GROUND.
 *
 * Display type in turmeric over a sky whose dusk gradient ENDS in turmeric is
 * invisible, and the original site's arrangement (dark ink over the pale far
 * hills, gold over the dark near bank) only worked at the one viewport width the
 * screenshots were taken at. A headline whose legibility depends on where a
 * curve happens to fall is a headline that fails on somebody's phone.
 *
 * So the copy carries its own ground: `.fs-hero__copy::before` paints the near
 * field's own colour behind the whole text block, feathered at the top so it
 * reads as the field coming forward through mist rather than as a card. Coverage
 * is guaranteed by layout rather than by geometry, at every width, because the
 * element is sized to the text.
 *
 * The measured ratios on that ground (OKLab mixes, WCAG 2.x, all four phases):
 *
 *   ink on the field         7.7 to 9.6   text of any size, comfortably
 *   accent on the field      3.4 to 4.0   large text only, floor 3.0
 *   raw turmeric on it       1.7 to 1.9   unusable on the light phases
 *   inkMuted on the field    4.1 to 4.6   too close to 4.5 to be worth using
 *
 * Three consequences, all deliberate:
 *
 *   The second headline line uses `--accent`, not raw turmeric. That token
 *   exists precisely because brand turmeric fails against light papers, and at
 *   --step-5 (up to 7.5rem) the line clears the 3:1 large-text floor everywhere. At night
 *   `--accent` IS turmeric, so the phase that can afford the bright gold gets it.
 *
 *   The eyebrow is ink, not accent. It is small text, and accent's 3.4 would be
 *   a real failure rather than a marginal one.
 *
 *   The sub-paragraph is full-strength ink with no opacity applied. The
 *   original's 0.86 was the difference between passing and not.
 */

import Link from 'next/link';

import LandLayers from '@/components/hero/LandLayers';
import { valueOf } from '@/content/facts';
import { heroCopy } from '@/content/manifest';
import { BRAND, PALETTES } from '@/lib/theme/palettes';

/**
 * Every colour below is either a phase token or a BRAND constant. The `var()`
 * fallbacks are the dawn palette, which is what the server renders and what the
 * boot script writes before first paint, so a missed property degrades to the
 * right morning rather than to an unstyled black.
 */
const HERO_CSS = `
.fs-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 100vh;
  min-height: 100svh;

  --fs-hero-gutter: clamp(1.25rem, 4vw, 2.5rem);
  /*
   * The width the text is allowed to occupy. The headline, the paragraph AND
   * the right edge of the copy's own ground are all cut from this one number,
   * which is what makes the "text is always on its ground" guarantee hold
   * without measuring anything at runtime.
   */
  --fs-hero-copy-w: 44rem;
  /* Room at the bottom for the fixed time control, which sits over the hero. */
  --fs-hero-clearance: clamp(5rem, 11vw, 7rem);

  /*
   * THE LAND, mixed from brand pigment and the hour's own light.
   *
   * Far and mid take their second colour from the sky, which is what gives them
   * their phase response for free: at noon the ridge hazes towards a pale grey,
   * at dusk it goes copper, and at night both mixes collapse to silhouette
   * because the sky itself has. Nothing switches on the phase; the arithmetic
   * does it.
   *
   * The near field mixes towards PAPER instead, because it is the surface the
   * words sit on and paper is the token the contrast gate already guarantees
   * against ink. 26% pigment is the measured ceiling: past it the accent
   * headline drops under 3:1 at dusk.
   */
  --fs-land-far: color-mix(in oklab, ${BRAND.soil} 42%, var(--sky-mid, ${PALETTES.dawn.skyMid}));
  --fs-land-mid: color-mix(in oklab, ${BRAND.soil} 80%, var(--sky-bottom, ${PALETTES.dawn.skyBottom}));
  --fs-land-near: color-mix(in oklab, ${BRAND.paddy} 26%, var(--paper, ${PALETTES.dawn.paper}));
  --fs-land-field: color-mix(in oklab, ${BRAND.paddy} 78%, var(--paper, ${PALETTES.dawn.paper}));
  --fs-land-bund: color-mix(in oklab, ${BRAND.soil} 34%, var(--fs-land-near));
  --fs-land-water: color-mix(in oklab, ${BRAND.tankBlue} 60%, var(--sky-bottom, ${PALETTES.dawn.skyBottom}));
}

.fs-hero__copy {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 78rem;
  margin-inline: auto;
  padding-inline: var(--fs-hero-gutter);
  padding-block: clamp(2.5rem, 7vh, 4.5rem) calc(var(--fs-hero-clearance) + clamp(1.5rem, 5vh, 3rem));
  color: var(--ink, ${PALETTES.dawn.ink});
}

/*
 * The copy's ground. Full bleed to both edges (the hero clips it), rising 14rem
 * above the block and running past its foot, with the top 12rem of that spent
 * feathering into whatever land is above. A short feather next to the busy sky
 * gradient behind it reads as a hard stripe rather than an emergence, so the
 * fade is stretched out until the eye has room to cross it. It still finishes
 * clear of the eyebrow (the block's own top padding is the margin of safety),
 * and because the whole element is sized to the TEXT there is no viewport at
 * which the headline can slide off its ground.
 *
 * The foot fades too, over its trailing 3rem. That falls entirely inside the
 * block's own bottom padding (--fs-hero-clearance plus a further 1.5-3rem,
 * always well over 3rem), so the fade never reaches a glyph — it only softens
 * the straight edge the old hard stop cut across the land's curved silhouette
 * underneath, which is what read as a pasted-on card rather than ground.
 */
.fs-hero__copy::before {
  content: "";
  position: absolute;
  z-index: -1;
  left: -50vw;
  right: -50vw;
  top: -14rem;
  bottom: -2rem;
  background: linear-gradient(
    to bottom,
    transparent 0,
    var(--fs-land-near) 12rem,
    var(--fs-land-near) calc(100% - 3rem),
    transparent 100%
  );
}

/*
 * Wide viewports only: fade the ground out to the right of the text so the
 * field, the bunds and the pond are visible beside the copy rather than buried
 * under it. The opaque run is 50vw (the bleed) plus the gutter plus the copy
 * width, which is exactly where the longest possible line of text ends.
 *
 * The reveal itself is a long run (22rem, not the original 9rem): the ground's
 * flat, legibility-tuned tone and the land art's own drawn gradient are
 * related but not identical, and a short mask made that difference read as a
 * seam between two pictures rather than one continuous field. Stretching the
 * distance gives the eye room to lose track of exactly where one becomes the
 * other.
 *
 * Narrow viewports keep the full-width ground: there is no room beside the text
 * to show anything in, and a fade would only clip the paragraph.
 *
 * A mask reads alpha and ignores hue, so "currentColor" here means "opaque" and
 * costs no colour literal.
 */
@media (min-width: 64rem) {
  .fs-hero__copy::before {
    --fs-hero-ground-end: calc(50vw + var(--fs-hero-gutter) + var(--fs-hero-copy-w) + 1rem);
    -webkit-mask-image: linear-gradient(to right, currentColor 0 var(--fs-hero-ground-end), transparent calc(var(--fs-hero-ground-end) + 22rem));
    mask-image: linear-gradient(to right, currentColor 0 var(--fs-hero-ground-end), transparent calc(var(--fs-hero-ground-end) + 22rem));
  }
}

.fs-hero__eyebrow {
  margin: 0 0 clamp(0.75rem, 2vh, 1.25rem);
  font-family: var(--font-mono), ui-sans-serif, system-ui, sans-serif;
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink, ${PALETTES.dawn.ink});
}

/*
 * Fraunces, as the original had it, via --font-display from the root layout.
 *
 * This referenced a --font-prose that no stylesheet defines, which silently
 * invalidated the whole declaration and dropped the headline back to the body
 * sans. It looked deliberate, because the second line was still italic and gold.
 * scripts/check-tokens.mjs now fails the build on an undefined custom property
 * for exactly this reason.
 */
.fs-hero__title {
  margin: 0;
  max-width: var(--fs-hero-copy-w);
  font-family: var(--font-display), ui-serif, Georgia, "Times New Roman", serif;
  /*
   * The top of the type scale, not a hand-rolled clamp near it. The scale is
   * ported from the original's tokens.css and '--step-5' exists precisely for
   * this headline; a bespoke clamp here was landing about 15% smaller at desktop
   * than the original, which is very visible on the one piece of type the whole
   * page is built around.
   */
  font-size: var(--step-5);
  font-weight: 400;
  line-height: 0.94;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

/*
 * Each line is a window its own span rises through. The padding/margin pair is
 * not decoration: "overflow: hidden" on a line of italic Newsreader clips the
 * descender of the "y" in "Every", which is visible in the original site's own
 * screenshots.
 */
.fs-hero__line {
  display: block;
  overflow: hidden;
  padding-block-end: 0.14em;
  margin-block-end: -0.14em;
}

.fs-hero__line > span {
  display: block;
  animation: fs-hero-rise 1s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.fs-hero__line--accent {
  color: var(--accent, ${PALETTES.dawn.accent});
  font-style: italic;
}

.fs-hero__line--accent > span { animation-delay: 0.12s; }

.fs-hero__sub {
  margin: clamp(1.25rem, 3vh, 2rem) 0 0;
  max-width: min(100%, 42ch);
  font-family: var(--font-display), ui-serif, Georgia, "Times New Roman", serif;
  font-size: clamp(1.05rem, 0.95rem + 0.45vw, 1.3rem);
  line-height: 1.5;
  /* No opacity. See the note at the top of this file: 0.86 does not clear 4.5. */
  color: var(--ink, ${PALETTES.dawn.ink});
  animation: fs-hero-fade 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.34s both;
}

.fs-hero__ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: clamp(1.5rem, 4vh, 2.5rem);
  animation: fs-hero-fade 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.46s both;
}

.fs-hero__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  padding: 0.85rem 1.75rem;
  border: 1.5px solid var(--accent-fill, ${BRAND.turmeric});
  border-radius: 999px;
  background: var(--accent-fill, ${BRAND.turmeric});
  color: var(--accent-text, ${PALETTES.dawn.accentText});
  font-family: var(--font-mono), ui-sans-serif, system-ui, sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.fs-hero__cta:hover { transform: translateY(-2px); }

.fs-hero__cta--ghost {
  background: transparent;
  border-color: color-mix(in oklab, var(--ink, ${PALETTES.dawn.ink}) 45%, transparent);
  color: var(--ink, ${PALETTES.dawn.ink});
}

.fs-hero__cta--ghost:hover {
  border-color: var(--ink, ${PALETTES.dawn.ink});
}

/*
 * Stated here rather than left to the global rule, because the global one reads
 * a token from the previous theme model and this component has to be legible
 * whatever happens to that file. Accent measures 3.4 against the field at its
 * worst, which clears the 3:1 floor for a non-text indicator.
 */
.fs-hero__cta:focus-visible,
.fs-hero a:focus-visible {
  outline: 2px solid var(--accent, ${PALETTES.dawn.accent});
  outline-offset: 3px;
}

/*
 * Bottom RIGHT, not bottom centre. The original put it dead centre, where the
 * time control lands on top of it; the screenshots show the two overlapping.
 */
.fs-hero__cue {
  position: absolute;
  right: var(--fs-hero-gutter);
  bottom: calc(var(--fs-hero-clearance) * 0.4);
  z-index: 2;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--font-mono), ui-sans-serif, system-ui, sans-serif;
  font-size: 0.68rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--ink, ${PALETTES.dawn.ink});
  animation: fs-hero-fade 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.6s both;
}

.fs-hero__cue-line {
  display: block;
  width: 1px;
  height: 2.6rem;
  background: currentColor;
  transform-origin: top;
  animation: fs-hero-cue 1.9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

/*
 * Every keyframe here animates FROM a hidden state to the element's own resting
 * style. That is what makes the reduced-motion story safe: globals.css crushes
 * the duration to 0.01ms, which lands everything on its resting style
 * immediately, and killing the animations outright (below) leaves them there
 * too. There is no configuration in which the copy is stuck out of view.
 */
@keyframes fs-hero-rise {
  from { transform: translateY(110%); }
}

@keyframes fs-hero-fade {
  from { opacity: 0; transform: translateY(18px); }
}

@keyframes fs-hero-cue {
  0% { transform: scaleY(0); opacity: 0; }
  40% { transform: scaleY(1); opacity: 1; }
  100% { transform: scaleY(1) translateY(6px); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .fs-hero__line > span,
  .fs-hero__sub,
  .fs-hero__ctas,
  .fs-hero__cue,
  .fs-hero__cue-line {
    animation: none;
  }
  .fs-hero__cta { transition: none; }
  .fs-hero__cta:hover { transform: none; }
}

@media (max-width: 34rem) {
  /* One column of full-width buttons, as the original did below 560px. */
  .fs-hero__cta { flex: 1 1 100%; }
  /* The cue would sit under the second button at this width. */
  .fs-hero__cue { display: none; }
}
`;

export default function LandHero() {
  return (
    <section className="fs-hero" aria-labelledby="fs-hero-title">
      <style href="fs-hero" precedence="high" dangerouslySetInnerHTML={{ __html: HERO_CSS }} />

      <LandLayers />

      <div className="fs-hero__copy">
        <p className="fs-hero__eyebrow">{heroCopy.eyebrow}</p>

        {/*
         * Two block-level lines inside one h1, so the accessible name is the
         * whole sentence, "The Land at Every Hour", and not two headings.
         */}
        <h1 className="fs-hero__title" id="fs-hero-title">
          <span className="fs-hero__line">
            <span>{heroCopy.line1}</span>
          </span>
          <span className="fs-hero__line fs-hero__line--accent">
            <span>{heroCopy.line2}</span>
          </span>
        </h1>

        {/* A verified fact, so it renders as itself. Nothing here is provisional. */}
        <p className="fs-hero__sub">{valueOf(heroCopy.sub)}</p>

        <div className="fs-hero__ctas">
          <Link href="/farm" className="fs-hero__cta">
            {heroCopy.ctaPrimary}
          </Link>
          <Link href="/stay" className="fs-hero__cta fs-hero__cta--ghost">
            {heroCopy.ctaSecondary}
          </Link>
        </div>
      </div>

      {/* Decorative: it repeats an affordance every visitor already has. */}
      <p className="fs-hero__cue" aria-hidden="true">
        <span>Scroll</span>
        <span className="fs-hero__cue-line" />
      </p>
    </section>
  );
}
