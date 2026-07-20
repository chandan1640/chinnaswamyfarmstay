/**
 * The 404.
 *
 * Two audiences arrive here and both want the same thing: somebody who mistyped
 * a URL, and somebody who followed a link to a route this rebuild removed. The
 * second group is real and known, because `/gallery` existed on the previous
 * version of this site and does not now. So this page is the contents list
 * rather than an apology with one "go home" button, and it names the gallery's
 * replacement explicitly.
 *
 * `NAV` is the right source for that list and the only acceptable one here: it
 * holds five hrefs and five labels and imports nothing but a type, so rendering
 * the full contents costs nothing. Importing the manifest to get the same five
 * strings would pull every word of the site into the 404's payload.
 *
 * A server component. It has no state and nothing to hydrate.
 *
 * Next returns a real 404 status for this on a non-streamed response, so the
 * `noindex` it also injects is belt and braces rather than the mechanism.
 */

import Link from 'next/link';

import { NAV } from '@/content/nav';
import { SITE } from '@/content/site';

export default function NotFound() {
  return (
    <div className="page-head shell">
      <p className="eyebrow">Not here</p>

      <h1 className="page-title mt-[var(--space-xs)]">
        There is no such path on this farm.
      </h1>

      <p className="lead">
        The address you followed does not lead anywhere on {SITE.name}. Here is
        everything that does.
      </p>

      <nav aria-label="All pages" className="mt-[var(--space-xl)]">
        <ul
          className="max-w-[var(--measure)] list-none border-t p-0"
          style={{ borderColor: 'var(--hairline)' }}
        >
          {NAV.map((item) => (
            <li key={item.href} className="border-b" style={{ borderColor: 'var(--hairline)' }}>
              <Link
                href={item.href}
                className="block py-[var(--space-s)] text-[var(--step-1)] no-underline hover:text-accent"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/*
       * The one broken link we can predict. The gallery route was removed in
       * this rebuild and the 360 tour on `/farm` replaced it, so anybody who
       * bookmarked it is one sentence away from what they wanted rather than
       * staring at a list and guessing.
       */}
      <p className="mt-[var(--space-l)] text-ink-muted">
        Looking for the photo gallery? It has become a 360 walk you can turn
        around in, on{' '}
        <Link href="/farm" className="text-accent underline">
          The Farm
        </Link>
        .
      </p>
    </div>
  );
}
