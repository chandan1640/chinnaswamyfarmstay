/**
 * The three values under the story.
 *
 * The original had "Grown here / Kept slow / Open house" with a sentence each,
 * and they were good lines. They were also demo text about a fifty acre estate
 * that does not exist, so all three are placeholders here, waiting on the owner
 * to say what this place actually stands on.
 *
 * Rendered as an unordered list rather than three divs: it is three peers with
 * no order, which is exactly what `<ul>` means, and it gives a screen reader
 * user "list, 3 items" instead of an undifferentiated run of headings.
 *
 * A server component.
 */

import { storyCopy } from '@/content/manifest';

import { FactText } from './Fact';

export default function ValueList() {
  return (
    <ul className="card-grid">
      {storyCopy.values.map((value) => (
        /*
         * Keyed on the value's own text. There is no id in the content type and
         * the index would be a lie the moment the owner reorders them: React
         * would keep the first card's DOM and swap only the words, which is
         * exactly the reuse an index key promises and cannot deliver.
         */
        <li key={value.title.value} className="card">
          <h3 className="card-title">
            <FactText fact={value.title} />
          </h3>
          <p className="text-ink-muted">
            <FactText fact={value.body} />
          </p>
        </li>
      ))}
    </ul>
  );
}
