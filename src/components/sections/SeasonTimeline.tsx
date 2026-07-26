/**
 * The four seasons, in the two shapes the site needs them.
 *
 * `strip` is the home page's rhythm band: four cells across, read at a glance.
 * `timeline` is the story page's vertical run with a connector line and a dot
 * per step, read in order. Same four items, same source, same markup, different
 * geometry, because keeping them in one component is what stops the story page
 * quietly gaining a fifth season the home page never hears about.
 *
 * An ordered list in both variants. These four have an order (the year), and
 * `<ol>` is what tells a screen reader "3 of 4" rather than leaving the visitor
 * to infer it from a line drawn in CSS.
 *
 * The connector line is `aria-hidden` and drawn with a border on the list item,
 * not an element: a decorative rule should not be a node anybody can land on.
 *
 * A server component.
 */

import { seasons } from '@/content/manifest';

export default function SeasonTimeline({
  variant = 'strip',
}: {
  variant?: 'strip' | 'timeline';
}) {
  if (variant === 'timeline') {
    return (
      <ol className="mt-[var(--space-xl)] list-none p-0">
        {seasons.map((season) => (
          <li
            key={season.key}
            /* The border IS the connector. `last:border-transparent` stops the
               line running past the final dot into empty space. */
            className="relative border-l pl-[var(--space-l)] pb-[var(--space-xl)] last:pb-0 last:border-transparent"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <span
              aria-hidden="true"
              className="absolute top-[0.55em] left-0 block h-[11px] w-[11px] -translate-x-1/2 rounded-full"
              style={{
                background: 'var(--accent-fill)',
                outline: '3px solid var(--paper)',
              }}
            />

            <p className="section-marker__labels">
              <span className="section-marker__code">{season.key}</span>
              <span className="section-marker__kannada" lang="kn">
                {season.kannada}
              </span>
            </p>

            <h3 className="card-title mt-[var(--space-2xs)]">{season.title}</h3>

            <p className="mt-[var(--space-2xs)] text-ink-muted">{season.body}</p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className="card-grid">
      {seasons.map((season) => (
        <li key={season.key} className="card">
          <p className="section-marker__labels">
            <span className="section-marker__code">{season.key}</span>
            <span className="section-marker__kannada" lang="kn">
              {season.kannada}
            </span>
          </p>

          <h3 className="card-title">{season.title}</h3>

          <p className="text-ink-muted">{season.body}</p>
        </li>
      ))}
    </ol>
  );
}
