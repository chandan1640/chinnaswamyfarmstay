/**
 * The only thing on this site that sends anybody to Airbnb.
 *
 * The URL is never passed in and never written here. Callers name a house by its
 * `HouseId` and this component reads `SITE.airbnb`, so the day a listing is
 * relisted under a new URL there is exactly one line to change in the whole
 * repository and no possibility of a stale link surviving in a page.
 *
 * Booking is a link and never a form. There is no backend and no payment
 * account, and a form that emails nobody is worse than no form at all.
 *
 * TWO TREATMENTS, because the same link is asked for in two registers. `solid`
 * is the filled turmeric pill from the original's hero: `--accent-fill` behind
 * `--accent-text`, which is the pair the contrast gate proves at 5.08 (brand
 * soil on turmeric measured 4.27 and was replaced for exactly this control).
 * `quiet` is the same pill outlined instead of filled, for the second house, for
 * the footer, and for anywhere a filled bar would be shouting. They are two
 * weights of one link, not two offers. Anything else (a full-bleed band, a grid
 * cell) is layout and belongs in `className`.
 *
 * `target="_blank"` always carries `rel="noopener noreferrer"`. Without noopener
 * the opened tab gets a handle on this window through `window.opener`; noreferrer
 * is there because there is no reason to tell Airbnb which page you left from.
 *
 * NAMING. The default label does not say which house it books, and `/stay` puts
 * two of these on one page, so the house's short name is appended for screen
 * readers along with the new-tab warning. A caller whose visible label already
 * names the house passes `labelNamesHouse` and gets only the warning, because
 * "Prakruthi Nilaya. Prakruthi Nilaya. Opens Airbnb in a new tab." is what
 * happens otherwise.
 */

import type { ReactNode } from 'react';

import { HOUSES } from '@/content/houses';
import { SITE } from '@/content/site';
import type { HouseId } from '@/content/types';

const DEFAULT_LABEL = 'See dates on Airbnb';

const CTA_CSS = `
.fs-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  /* 2.75rem minimum height at any font size: this is a touch target. */
  min-height: 2.75rem;
  padding: 0.85rem 1.75rem;
  border: 1.5px solid transparent;
  border-radius: 999px;
  font-family: var(--font-mono, ui-monospace), ui-monospace, "SFMono-Regular", Menlo, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-decoration: none;
  text-align: center;
  cursor: pointer;
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1),
              background-color 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fs-cta--solid {
  background-color: var(--accent-fill);
  border-color: var(--accent-fill);
  color: var(--accent-text);
}

.fs-cta--solid:hover { opacity: 0.9; }

/*
 * The border is \`--accent-fill\` (brand turmeric, which only has to clear 3:1 as
 * a non-text boundary) while the label is \`--accent\`, the darkened same-hue
 * value that clears 4.5 against every paper. Using one token for both would
 * either fail the label or make the outline muddy.
 */
.fs-cta--quiet {
  background-color: transparent;
  border-color: var(--accent-fill);
  color: var(--accent);
}

.fs-cta--quiet:hover {
  background-color: color-mix(in srgb, var(--accent-fill) 14%, transparent);
}

.fs-cta:focus-visible {
  outline: 2.5px solid var(--accent);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .fs-cta { transition: none; }
}
`;

export type AirbnbCtaVariant = 'solid' | 'quiet';

export type AirbnbCtaProps = {
  house: HouseId;
  variant?: AirbnbCtaVariant;
  /**
   * A node rather than a string so a caller can hide part of the label at small
   * widths. The house is named in the screen-reader suffix regardless, so
   * shortening the visible text never leaves the link ambiguous.
   */
  label?: ReactNode;
  /** Set when the visible label already says which house this books. */
  labelNamesHouse?: boolean;
  /** Layout only. Typography passed here fights the treatment for specificity. */
  className?: string;
};

export default function AirbnbCta({
  house,
  variant = 'solid',
  label = DEFAULT_LABEL,
  labelNamesHouse = false,
  className = '',
}: AirbnbCtaProps) {
  return (
    <>
      <style href="fs-cta" precedence="medium" dangerouslySetInnerHTML={{ __html: CTA_CSS }} />
      <a
        href={SITE.airbnb[house]}
        target="_blank"
        rel="noopener noreferrer"
        className={`fs-cta fs-cta--${variant}${className ? ` ${className}` : ''}`}
      >
        {label}
        <span className="sr-only">
          {labelNamesHouse ? '' : ` ${HOUSES[house].shortName}.`} Opens Airbnb in a new tab.
        </span>
      </a>
    </>
  );
}
