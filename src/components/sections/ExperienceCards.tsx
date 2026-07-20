/**
 * The experiences, as a row of cards.
 *
 * Two levels of detail from one component. The home page shows the summary (name,
 * duration, price, blurb) because it is a teaser with a link to `/stay`
 * underneath; `/stay` passes `detailed` and gets the "what is included" list as
 * well. Two components would have been two places to fix the same typo.
 *
 * EVERY WORD IN HERE IS CURRENTLY A PLACEHOLDER, and the cards render that way
 * on purpose: three cards reading "First experience, to be named / Price to be
 * confirmed" with a badge on each. The original site's versions of these carried
 * confident rupee figures that turned out to be demo text, and a published price
 * nobody has agreed to is a booking dispute waiting to happen. The ids are
 * stable, so the markup, the links and any analytics can be written now and the
 * words dropped in later.
 *
 * `includes` is a `Fact<string[]>` whose placeholder value is an empty array. An
 * empty list is rendered as nothing plus the badge rather than as an empty
 * `<ul>`, because a list with no items announces as "list, 0 items" and tells
 * the visitor less than silence with a caveat does.
 *
 * A server component.
 */

import { isPlaceholder } from '@/content/facts';
import { experiences } from '@/content/manifest';

import { FactText, Provisional } from './Fact';

export default function ExperienceCards({
  detailed = false,
  headingLevel = 'h3',
}: {
  /** Show the includes list. `/stay` does; the home page teaser does not. */
  detailed?: boolean;
  /**
   * The card's own heading tag. The home page nests these under an `h2`, so they
   * are `h3`; on `/stay` the block is under the page `h1` and they are `h2`.
   * Getting this wrong produces a document outline that skips a level, which is
   * how screen reader users lose their place in a page.
   */
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;

  return (
    <ul className="card-grid">
      {experiences.map((experience) => {
        const includes = experience.includes.value;

        return (
          <li key={experience.id} className="card">
            <Heading className="card-title">
              <FactText fact={experience.name} />
            </Heading>

            <p className="eyebrow">
              <FactText fact={experience.duration} />
            </p>

            <p className="font-mono text-[var(--step--1)] text-accent">
              from <FactText fact={experience.priceFrom} />
            </p>

            <p className="mt-[var(--space-2xs)] text-ink-muted">
              <FactText fact={experience.blurb} />
            </p>

            {detailed ? (
              <div className="mt-[var(--space-xs)]">
                <p className="eyebrow">
                  What is included{' '}
                  {isPlaceholder(experience.includes) ? <Provisional /> : null}
                </p>

                {includes.length > 0 ? (
                  <ul className="mt-[var(--space-2xs)] list-disc pl-[1.1em] text-ink-muted">
                    {includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
