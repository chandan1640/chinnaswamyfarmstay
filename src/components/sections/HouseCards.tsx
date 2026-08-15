/**
 * The houses on `/stay`, one card each, in `HOUSE_ORDER`.
 *
 * BOOKING IS A LINK TO AIRBNB AND NEVER A FORM. There is no backend and no
 * payment account, and a form that emails nobody is worse than no form.
 * `AirbnbCta` owns that link and reads the URL from `SITE.airbnb`, so this file
 * never sees one: the day a listing is relisted there is one line to change in
 * the whole repository.
 *
 * THE ORDINALS ARE NOT DECLARED HERE ANY MORE. `HouseIndex` puts the same
 * ONE/TWO pair at the top of the page, and two copies of that list would drift.
 * They live beside `HOUSE_ORDER` in `content/houses`, which is also where a
 * third house's numeral gets added.
 *
 * A server component.
 */

import AirbnbCta from '@/components/ui/AirbnbCta';
import { HOUSES, HOUSE_ORDER, houseOrdinal } from '@/content/houses';

export default function HouseCards() {
  return (
    <>
      {/*
       * An ordered list, threaded like the seasons timeline: the left border on
       * each item is the connector line, and the `aria-hidden` dot punches
       * through it. `<ol>` (not a stack of divs) tells a screen reader
       * "1 of 2 / 2 of 2".
       */}
      <ol className="mt-[var(--space-xl)] list-none p-0">
        {HOUSE_ORDER.map((id, index) => {
          const house = HOUSES[id];
          const ordinal = houseOrdinal(index);

          return (
            <li
              key={id}
              className="relative border-l pl-[var(--space-l)] pb-[var(--space-3xl)] last:pb-0 last:border-transparent"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <span
                aria-hidden="true"
                className="absolute top-[0.55em] left-0 block h-[11px] w-[11px] -translate-x-1/2 rounded-full"
                style={{ background: 'var(--accent-fill)', outline: '3px solid var(--paper)' }}
              />

              <article
                /*
                 * `houseHref()` links here as `/stay#chinnaswamy`. No scroll
                 * margin is needed: `Nav` sets `scroll-padding-top` on `<html>`
                 * for the fixed bar, once, for every anchor on the site.
                 */
                id={id}
                aria-labelledby={`${id}-headline`}
              >
                {ordinal !== undefined && (
                  <p className="section-marker__labels">
                    <span className="section-marker__code">{ordinal.code}</span>
                    <span className="section-marker__kannada" lang="kn">
                      {ordinal.kannada}
                    </span>
                  </p>
                )}

                <p className="eyebrow mt-[var(--space-2xs)]">{house.name}</p>

                <h2 id={`${id}-headline`} className="section-title mt-[var(--space-2xs)]">
                  {house.headline}
                </h2>

                <p className="lead">{house.epithet}</p>

                <div className="mt-[var(--space-l)] grid gap-[var(--space-xl)] lg:grid-cols-[1.15fr_1fr]">
                  <div className="flex flex-col gap-[var(--space-s)]">
                    {house.body.map((paragraph) => (
                      <p key={paragraph} className="text-ink-muted">
                        {paragraph}
                      </p>
                    ))}

                    <p className="mt-[var(--space-s)]">
                      <AirbnbCta house={id} variant="solid" />
                    </p>
                  </div>

                  {/*
                   * A description list, because that is what this is: a run of
                   * label/value pairs. `<dt>`/`<dd>` gives a screen reader the
                   * pairing for free; a two-column grid of divs gives it nothing.
                   */}
                  <dl className="card gap-0">
                    {house.facts.map((fact) => (
                      <div
                        key={fact.label}
                        className="flex flex-wrap items-baseline justify-between gap-x-[var(--space-s)] gap-y-[2px] border-b py-[var(--space-2xs)] last:border-transparent"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <dt className="font-mono text-[var(--step--1)] tracking-[var(--tracking-wide)] uppercase text-ink-muted">
                          {fact.label}
                        </dt>
                        <dd className="text-right">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

              </article>
            </li>
          );
        })}
      </ol>
    </>
  );
}
