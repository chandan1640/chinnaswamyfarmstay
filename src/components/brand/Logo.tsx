/**
 * The wordmark, and the small drawn mark that sits to its left.
 *
 * Ported from the original site's `brand/Logo.tsx`. The mark is a sun rising
 * behind a stand of paddy: one filled semicircle, a horizon rule, and five
 * strokes for the stalks and their ears. It is drawn as inline SVG rather than
 * shipped as a file for one reason that matters here: it has to recolour with
 * the hour. A `.svg` in an `<img>` cannot see `--accent-fill`, so at night it
 * would sit at its dawn colour while the rest of the page moved.
 *
 * WHY THIS IS A SERVER COMPONENT. The original read `useTimeOfDay()` only to put
 * a `data-phase` attribute on the SVG that no rule ever used. Everything the mark
 * needs is already in the cascade: the sun takes `var(--accent-fill)`, the
 * wordmark takes `currentColor` (which is the ambient ink), and the one
 * phase-conditional rule keys off `html[data-phase]`, written by the boot script
 * before first paint. So the logo costs no client JavaScript and appears in the
 * server HTML, which matters when it is the first thing in the nav on every page.
 *
 * The stalks are brand paddy green rather than `currentColor`, because paddy is
 * what the mark is a picture of. Night is the exception: `#6b7a3a` on the night
 * paper measures about 2.4:1 and the mark turns into a smudge, so on that one
 * phase the strokes fall back to the ink. The literal is interpolated out of
 * `palettes.ts` rather than typed here, so the brand green is still defined in
 * exactly one place.
 *
 * ACCESSIBLE NAMING. The `full` variant renders the property's name as real
 * text and hides the SVG, because a text node beats any `<title>` element: it is
 * selectable, translatable, and needs no `useId`. The `mark` variant has no text
 * beside it, so there the SVG carries `role="img"` and an `aria-label`. A parent
 * that labels itself (the nav brand link does) overrides both.
 */

import { BRAND } from '@/lib/theme/palettes';
import { SITE } from '@/content/site';

const LOGO_CSS = `
.fs-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  line-height: 1;
  color: inherit;
}

.fs-logo__mark {
  display: block;
  flex: none;
  overflow: visible;
}

.fs-logo__sun { fill: var(--accent-fill); stroke: none; }

.fs-logo__horizon,
.fs-logo__stalks path {
  fill: none;
  stroke: ${BRAND.paddy};
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fs-logo__stalks path { fill: ${BRAND.paddy}; fill-opacity: 0.18; }

/* See the note above: brand paddy is illegible on the one inverted phase. */
html[data-phase="night"] .fs-logo__horizon,
html[data-phase="night"] .fs-logo__stalks path {
  stroke: currentColor;
  fill: currentColor;
}

/*
 * The wordmark is sized off the mark so that one \`size\` prop scales the pair
 * together. 0.52 is the ratio the original used and it is what the screenshots
 * show: the cap height of the wordmark lands just under the top of the sun.
 */
.fs-logo__wordmark {
  font-family: var(--font-display, Georgia), Georgia, "Times New Roman", serif;
  font-weight: 600;
  font-size: calc(var(--fs-logo-size, 40px) * 0.52);
  letter-spacing: -0.01em;
  white-space: nowrap;
  color: inherit;
}

@media (max-width: 420px) {
  .fs-logo__wordmark { font-size: calc(var(--fs-logo-size, 40px) * 0.46); }
}
`;

export type LogoProps = {
  /** `full` is mark plus wordmark. `mark` is the sun and paddy on their own. */
  variant?: 'full' | 'mark';
  /** Side of the square mark, in px. The wordmark scales from it. */
  size?: number;
  className?: string;
};

export default function Logo({ variant = 'full', size = 40, className = '' }: LogoProps) {
  const isMarkOnly = variant === 'mark';

  const mark = (
    <svg
      className="fs-logo__mark"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      focusable="false"
      /* Decorative next to the wordmark; the picture when it stands alone. */
      {...(isMarkOnly
        ? { role: 'img' as const, 'aria-label': SITE.name }
        : { 'aria-hidden': true })}
    >
      <path className="fs-logo__sun" d="M9 34a15 15 0 0 1 30 0Z" />
      <line className="fs-logo__horizon" x1="6" y1="34" x2="42" y2="34" />
      <g className="fs-logo__stalks">
        <path d="M24 34V11" />
        <path d="M24 15c-3-1-5-3-5.5-5.5C21 10 23 12 24 15Z" />
        <path d="M24 15c3-1 5-3 5.5-5.5C27 10 25 12 24 15Z" />
        <path d="M18 34c-1-4-3-6-6-7 1 4 3 6 6 7Z" />
        <path d="M30 34c1-4 3-6 6-7-1 4-3 6-6 7Z" />
      </g>
    </svg>
  );

  return (
    <>
      {/* Hoisted into <head> and deduped by React, so N logos cost one rule set. */}
      <style href="fs-logo" precedence="medium" dangerouslySetInnerHTML={{ __html: LOGO_CSS }} />
      <span
        className={`fs-logo ${className}`.trim()}
        style={{ ['--fs-logo-size' as string]: `${size}px` }}
      >
        {mark}
        {!isMarkOnly && <span className="fs-logo__wordmark">{SITE.shortName}</span>}
      </span>
    </>
  );
}
