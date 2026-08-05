/**
 * Visit. Getting here, reaching us, and the questions people ask.
 *
 * WHAT IS CONFIRMED (July 2026, by the owner): the postal address, the phone
 * number, and the map pin, the property itself, its gate ~50m from the house.
 * The directions and getting-around copy are assumed (see the note in
 * `content/manifest`); the check-in times come from the listing.
 *
 * NO EMBEDDED MAP. `ContactPanel` renders a LINK when there is a URL to link to,
 * never an iframe. A Google Maps embed loads third-party script and sets cookies
 * on a site that otherwise sets none, for a rectangle most visitors will not
 * touch, and it cannot be made to match the palette.
 *
 * NO CONTACT FORM. See `ContactPanel` for the reasoning; it is the same one that
 * removed the booking form from `/stay`.
 *
 * A server component. The FAQ's disclosure behaviour is native `<details>`.
 */

import type { Metadata } from 'next';

import ContactPanel from '@/components/sections/ContactPanel';
import FaqList from '@/components/sections/FaqList';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, visitCopy } from '@/content/manifest';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/visit', ...PAGE_SEO['/visit'] });

export default function VisitPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('/visit')} />
      {/*
       * The same seven questions `FaqList` renders below, for the readers that
       * are not people. This is the only route that carries them, because it is
       * the only route that shows them.
       */}
      <JsonLd data={faqJsonLd()} />

      <header className="page-head shell">
        <SectionMarker label="Find your way here" />

        <h1 className="page-title mt-[var(--space-m)]">{visitCopy.title}</h1>

        <p className="lead">{visitCopy.lead}</p>
      </header>

      <section className="section--tight shell" aria-labelledby="visit-directions">
        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 id="visit-directions" className="section-title">
              The last two kilometres
            </h2>

            <p className="mt-[var(--space-m)] text-ink-muted">{visitCopy.directions}</p>

            <p className="mt-[var(--space-m)] text-ink-muted">{visitCopy.gettingAround}</p>

            <p className="mt-[var(--space-m)] text-ink-muted">{visitCopy.checkIn}</p>
          </div>

          <div>
            <h2 className="section-title">Reaching us</h2>
            <ContactPanel />
          </div>
        </div>
      </section>

      <section className="section shell" aria-labelledby="visit-faq">
        <h2 id="visit-faq" className="section-title">
          Questions people ask
        </h2>
        <FaqList />
      </section>
    </>
  );
}
