/**
 * The wordmark, and the badge mark that sits to its left.
 *
 * The mark is `public/logo.png`, the farm's own badge art (an A-frame cabin
 * among pines, arched like an enamel travel patch). It is a raster photo of a
 * fixed design, not a themeable drawing, so unlike the sun-and-paddy glyph it
 * replaced it does not recolour with the hour — its ink is baked into the
 * badge itself.
 *
 * ACCESSIBLE NAMING. The `full` variant renders the property's name as real
 * text and hides the image, because a text node beats alt text: it is
 * selectable, translatable, and needs no `useId`. The `mark` variant has no
 * text beside it, so there the image carries an `alt` naming the property. A
 * parent that labels itself (the nav brand link does) overrides both.
 */

import Image from 'next/image';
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
  border-radius: 20%;
  object-fit: cover;
}

/*
 * The wordmark is sized off the mark so that one \`size\` prop scales the pair
 * together. 0.52 is the ratio the original used and keeps the wordmark's cap
 * height comfortably under the badge's height.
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
  /** `full` is mark plus wordmark. `mark` is the badge on its own. */
  variant?: 'full' | 'mark';
  /** Side of the square mark, in px. The wordmark scales from it. */
  size?: number;
  className?: string;
};

export default function Logo({ variant = 'full', size = 40, className = '' }: LogoProps) {
  const isMarkOnly = variant === 'mark';

  const mark = (
    <Image
      className="fs-logo__mark"
      src="/logo.png"
      width={size}
      height={size}
      alt={isMarkOnly ? SITE.name : ''}
      /* Decorative next to the wordmark; the picture when it stands alone. */
      aria-hidden={isMarkOnly ? undefined : true}
    />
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
