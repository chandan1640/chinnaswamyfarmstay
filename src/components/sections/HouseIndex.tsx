/**
 * The index of houses at the top of `/stay`.
 *
 * WHY IT EXISTS. The owner looked at the site and asked us to add the second
 * house, which was already on it (2026-08-02). `/stay` opened with "The houses"
 * and then a card three paragraphs and nineteen fact rows tall, so on a phone
 * the second house was most of a screen-height below the fold with nothing
 * above it saying there was anything to scroll to. The ONE/TWO numerals in
 * `HouseCards` only tell you a second house exists once you have reached it.
 * This says it before the reading starts, and gives a link straight there.
 *
 * DRIVEN OFF `HOUSE_ORDER`, entirely. A third house (a tree house is expected)
 * appears here by being added to the content, with no edit to this file.
 *
 * The links are bare fragments from `houseAnchor`, not `houseHref`. See the
 * note there: `/stay#id` stops being a same-document jump the moment the URL
 * carries a query string, and this page currently carries one.
 *
 * A server component. No state, no client boundary.
 */

import { HOUSES, HOUSE_ORDER, houseAnchor, houseOrdinal } from '@/content/houses';

const INDEX_CSS = `
.fs-house-index {
  margin-top: var(--space-l);
}

.fs-house-index__list {
  display: grid;
  gap: var(--space-s);
  /*
   * min(100%, 17rem) rather than a bare 17rem, the same guard .card-grid uses:
   * auto-fit cannot go narrower than its minimum, and 17rem plus the gutter
   * overflows at 360px.
   */
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

.fs-house-index__link {
  display: flex;
  flex-direction: column;
  gap: var(--space-3xs);
  /* Full height so two cards of unequal copy still make one straight row. */
  height: 100%;
  padding: var(--space-s) var(--space-m) var(--space-m);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-m);
  background: var(--paper-raised);
  color: var(--ink);
  text-decoration: none;
  transition: border-color 0.25s cubic-bezier(0.4, 0, 0.2, 1),
              transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fs-house-index__link:hover {
  border-color: var(--accent-fill);
  transform: translateY(-2px);
}

.fs-house-index__link:focus-visible {
  outline: 2.5px solid var(--accent);
  outline-offset: 3px;
}

.fs-house-index__name {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2xs);
  margin-top: var(--space-3xs);
  font-family: var(--font-display);
  font-size: var(--step-1);
  letter-spacing: -0.01em;
}

/*
 * The arrow is the only thing here that says "this scrolls rather than leaves",
 * and it is decoration: the link's text already names its destination.
 */
.fs-house-index__arrow {
  flex: none;
  color: var(--accent);
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fs-house-index__link:hover .fs-house-index__arrow {
  transform: translateY(2px);
}

.fs-house-index__epithet {
  font-size: var(--step--1);
  line-height: var(--leading-snug);
  color: var(--ink-muted);
}

@media (prefers-reduced-motion: reduce) {
  .fs-house-index__link,
  .fs-house-index__arrow {
    transition: none;
  }

  .fs-house-index__link:hover {
    transform: none;
  }

  .fs-house-index__link:hover .fs-house-index__arrow {
    transform: none;
  }
}
`;

export default function HouseIndex() {
  return (
    <>
      <style
        href="fs-house-index"
        precedence="medium"
        dangerouslySetInnerHTML={{ __html: INDEX_CSS }}
      />
      {/*
       * A `nav`, because that is what it is: a list of links into this page.
       * The label is what a screen reader's landmark list will show, so it says
       * what the links are rather than repeating the page title.
       */}
      <nav className="fs-house-index" aria-label="Jump to a house">
        <ol className="fs-house-index__list">
          {HOUSE_ORDER.map((id, index) => {
            const house = HOUSES[id];
            const ordinal = houseOrdinal(index);

            return (
              <li key={id}>
                <a className="fs-house-index__link" href={houseAnchor(id)}>
                  {ordinal !== undefined && (
                    <span className="section-marker__labels" aria-hidden="true">
                      <span className="section-marker__code">{ordinal.code}</span>
                      <span className="section-marker__kannada" lang="kn">
                        {ordinal.kannada}
                      </span>
                    </span>
                  )}

                  <span className="fs-house-index__name">
                    {house.name}
                    <span className="fs-house-index__arrow" aria-hidden="true">
                      &darr;
                    </span>
                  </span>

                  <span className="fs-house-index__epithet">{house.epithet}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
