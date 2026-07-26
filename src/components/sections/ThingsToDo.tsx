/**
 * The things to do on the farm, as a row of cards.
 *
 * A verse per card: a title and a line grounded in a confirmed feature, and
 * deliberately nothing else. There is no price, no duration and no "book" here,
 * because none of these is a bookable, priced offering (see the note on
 * `thingsToDo` in `content/manifest`).
 *
 * The ids are stable, so the markup and any analytics survive a rename of the
 * verse itself.
 *
 * A server component.
 */

import { thingsToDo } from '@/content/manifest';

export default function ThingsToDo({
  headingLevel = 'h3',
}: {
  /**
   * The card's own heading tag. The home page nests these under an `h2`, so they
   * are `h3`; on `/stay` the block is under the page `h1` and they are `h3` too.
   * Getting this wrong produces a document outline that skips a level, which is
   * how screen reader users lose their place in a page.
   */
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;

  return (
    <ul className="card-grid">
      {thingsToDo.map((thing) => (
        <li key={thing.id} className="card">
          <Heading className="card-title">{thing.title}</Heading>

          <p className="text-ink-muted">{thing.body}</p>
        </li>
      ))}
    </ul>
  );
}
