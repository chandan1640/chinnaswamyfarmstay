/**
 * The three values under the story.
 *
 * Rendered as an unordered list rather than three divs: it is three peers with
 * no order, which is exactly what `<ul>` means, and it gives a screen reader
 * user "list, 3 items" instead of an undifferentiated run of headings.
 *
 * A server component.
 */

import { storyCopy } from '@/content/manifest';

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
        <li key={value.title} className="card">
          <h3 className="card-title">{value.title}</h3>
          <p className="text-ink-muted">{value.body}</p>
        </li>
      ))}
    </ul>
  );
}
