/**
 * The two houses on `/stay`.
 *
 * WHAT THIS COMPONENT IS CAREFUL NOT TO SAY. The two houses are listed
 * separately on Airbnb, and the natural thing to write here is "two houses on
 * one farm". WE DO NOT KNOW THAT. That they share land, that one sits higher,
 * that one has the better view, that one takes dogs: all of it came from a
 * single verbal description and none of it is confirmed. So this renders them as
 * peers, states no relationship of its own, and lets the copy in
 * `content/houses` say the one true thing about the relationship, which is that
 * it is unconfirmed. If they turn out to share a gate, one sentence in that file
 * changes and this component needs no edit.
 *
 * THE ASYMMETRY BETWEEN THE TWO IS REAL AND IS NOT SMOOTHED OVER. Chinnaswamy
 * Farm Stay has a live listing that was read and corroborated twice, so its
 * block is full of verified facts. Prakruthi Nilaya's listing could not be found
 * at all, so its block is almost entirely badges. A page that presented them as
 * equally described would be lying about the state of our knowledge, and the
 * visible gap is the thing most likely to get the gap filled.
 *
 * THE FACT LISTS INCLUDE THE UNKNOWNS ON PURPOSE. It would be tidier to drop the
 * lines nobody has confirmed, but "Step-free access: to be confirmed" is
 * information a guest using a wheelchair can act on, and they will ask, whereas
 * silence reads as "no".
 *
 * BOOKING IS A LINK TO AIRBNB AND NEVER A FORM. There is no backend and no
 * payment account, and a form that emails nobody is worse than no form.
 * `AirbnbCta` owns that link and reads the URL from `SITE.airbnb`, so this file
 * never sees one: the day a listing is relisted there is one line to change in
 * the whole repository.
 *
 * The two houses get the two treatments. Chinnaswamy is `solid`, because it is
 * the one with a live listing and a described house behind it. Prakruthi Nilaya
 * is `quiet`, because its own listing URL has never been seen to resolve and a
 * filled turmeric bar under a block of "to be confirmed" would be the page
 * shouting about something it cannot vouch for.
 *
 * A server component.
 */

import AirbnbCta from '@/components/ui/AirbnbCta';
import { isPlaceholder } from '@/content/facts';
import { HOUSES, HOUSE_ORDER } from '@/content/houses';
import { AIRBNB_LISTINGS } from '@/content/site';

import { FactText, Provisional } from './Fact';

export default function HouseCards() {
  return (
    <div className="mt-[var(--space-xl)] flex flex-col gap-[var(--space-3xl)]">
      {HOUSE_ORDER.map((id) => {
        const house = HOUSES[id];
        const listingUnverified = isPlaceholder(AIRBNB_LISTINGS[id]);

        return (
          <article
            key={id}
            /*
             * `houseHref()` links here as `/stay#chinnaswamy`. No scroll margin
             * is needed: `Nav` sets `scroll-padding-top` on `<html>` for the
             * fixed bar, once, for every anchor on the site.
             */
            id={id}
            aria-labelledby={`${id}-headline`}
          >
            <p className="eyebrow">
              <FactText fact={house.name} />
            </p>

            <h2 id={`${id}-headline`} className="section-title mt-[var(--space-2xs)]">
              <FactText fact={house.headline} />
            </h2>

            <p className="lead">
              <FactText fact={house.epithet} />
            </p>

            <div className="mt-[var(--space-l)] grid gap-[var(--space-xl)] lg:grid-cols-[1.15fr_1fr]">
              <div className="flex flex-col gap-[var(--space-s)]">
                {house.body.map((paragraph) => (
                  <p key={paragraph.value} className="text-ink-muted">
                    <FactText fact={paragraph} />
                  </p>
                ))}

                <p className="mt-[var(--space-s)] flex flex-wrap items-center gap-[var(--space-s)]">
                  <AirbnbCta house={id} variant={listingUnverified ? 'quiet' : 'solid'} />
                  {/*
                   * The badge sits BESIDE the button, not inside it. Prakruthi
                   * Nilaya's listing URL was given to us verbally and has never
                   * been seen to resolve, so the honest thing is to render the
                   * link and say so, rather than to hide it (the visitor loses
                   * their only route to the house) or to present it as sound (the
                   * visitor lands on somebody else's 404).
                   */}
                  {listingUnverified ? <Provisional /> : null}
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
                    <dd className="text-right">
                      <FactText fact={fact.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}
