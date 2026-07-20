/**
 * Story. The tank that used to hold the water.
 *
 * The one page where the property's real distinguishing feature gets told
 * properly: a stone water storage tank stood here for fifty years, and what is
 * in it now is a one bedroom house under Mangalore tiles. That is confirmed, it
 * is genuinely unusual, and it is far better material than the "fifty acres,
 * three generations, est. 1974" it replaces, all of which was demo text.
 *
 * IT IS ALSO THE PAGE WHERE THE LEAST IS KNOWN. Only the first paragraph is
 * confirmed. Who built the tank, what it watered, when it stopped holding water
 * and whose idea it was to sleep in it are the owner's to tell, so paragraphs two
 * and three and all three values render as placeholders with a badge. A story
 * page is exactly where an invented detail is most tempting and most damaging:
 * it is the copy people quote back to you.
 *
 * The drop cap is on the first paragraph only, as the original had it, and it is
 * a `::first-letter` effect declared inline rather than a `<span>`, so the letter
 * is never separated from its word in the accessibility tree or in a copy-paste.
 *
 * A server component.
 */

import type { Metadata } from 'next';

import { FactText } from '@/components/sections/Fact';
import SeasonTimeline from '@/components/sections/SeasonTimeline';
import SectionMarker from '@/components/ui/SectionMarker';
import ValueList from '@/components/sections/ValueList';
import { PAGE_SEO, sectionMarkers, storyCopy } from '@/content/manifest';
import { pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/story', ...PAGE_SEO['/story'] });

export default function StoryPage() {
  const [opening, ...rest] = storyCopy.paragraphs;

  return (
    <>
      <header className="page-head shell">
        <p className="eyebrow">
          <FactText fact={storyCopy.eyebrow} />
        </p>

        <h1 className="page-title mt-[var(--space-xs)] max-w-[18ch]">
          <FactText fact={storyCopy.title} />
        </h1>
      </header>

      <section className="section--tight shell" aria-label="How this house happened">
        {/*
         * The drop cap is `::first-letter`, not a wrapping `<span>`. A span would
         * cut the first letter out of its word for anything reading the text: a
         * screen reader says "C, hinnaswamy", and a copy-paste picks up a stray
         * element boundary. The pseudo-element leaves one text node alone and
         * only paints it differently.
         */}
        <p className="text-[var(--step-1)] leading-[var(--leading-snug)] first-letter:float-left first-letter:mt-[0.05em] first-letter:mr-[0.08em] first-letter:font-[family-name:var(--font-display)] first-letter:text-[3.4em] first-letter:leading-[0.78] first-letter:text-accent">
          <FactText fact={opening} />
        </p>

        {rest.map((paragraph) => (
          <p key={paragraph.value} className="mt-[var(--space-m)] text-ink-muted">
            <FactText fact={paragraph} />
          </p>
        ))}
      </section>

      <section className="section shell" aria-labelledby="story-values">
        <h2 id="story-values" className="section-title">
          What this place is built on
        </h2>
        <ValueList />
      </section>

      <section className="section shell" aria-labelledby="story-rhythm">
        <SectionMarker
          code={sectionMarkers.seasons.code}
          kannada={sectionMarkers.seasons.kannada}
          label={sectionMarkers.seasons.title}
        />
        <h2 id="story-rhythm" className="section-title mt-[var(--space-m)]">
          The rhythm of the year
        </h2>
        <SeasonTimeline variant="timeline" />
      </section>
    </>
  );
}
