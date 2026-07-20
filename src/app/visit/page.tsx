/**
 * Visit. Getting here, reaching us, and the questions people ask.
 *
 * ALMOST EVERYTHING ON THIS PAGE IS A PLACEHOLDER, and it says so line by line.
 * Nobody on this project has been told the postal address, the coordinates, the
 * phone number or the check-in times. The original site had all of them, and all
 * of them were demo text: an address off Mudigere Road in a district the property
 * is not in, coordinates to two decimal places, and `+91 90000 00000`.
 *
 * The one thing that IS confirmed is the rough location, and it is the useful
 * part anyway: near Sarjapura on the south-eastern edge of Bengaluru, about 2km
 * from Azim Premji University and about 54km from the airport. That is enough for
 * a visitor to know whether this is a two hour drive or a twenty minute one.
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
import { FactText } from '@/components/sections/Fact';
import FaqList from '@/components/sections/FaqList';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, visitCopy } from '@/content/manifest';
import { pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/visit', ...PAGE_SEO['/visit'] });

export default function VisitPage() {
  return (
    <>
      <header className="page-head shell">
        <SectionMarker label="Find your way here" />

        <h1 className="page-title mt-[var(--space-m)]">
          <FactText fact={visitCopy.title} />
        </h1>

        <p className="lead">
          <FactText fact={visitCopy.lead} />
        </p>
      </header>

      <section className="section--tight shell" aria-labelledby="visit-directions">
        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 id="visit-directions" className="section-title">
              The last two kilometres
            </h2>

            <p className="mt-[var(--space-m)] text-ink-muted">
              <FactText fact={visitCopy.directions} />
            </p>

            <p className="mt-[var(--space-m)] text-ink-muted">
              <FactText fact={visitCopy.gettingAround} />
            </p>

            <p className="mt-[var(--space-m)] text-ink-muted">
              <FactText fact={visitCopy.checkIn} />
            </p>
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
