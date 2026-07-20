/**
 * Stay. The two houses, and what there is to do.
 *
 * NO BOOKING FORM. The original had one on this page, posting to a Formspree
 * endpoint whose id was literally the string "your-form-id". There is no backend
 * and no account, and a form that silently emails nobody is worse than no form.
 * Every button that says book on this site goes to Airbnb, where the calendar
 * and the price are the live ones.
 *
 * WHAT THIS PAGE DOES NOT ASSERT. It presents two houses without claiming they
 * sit on the same land. That claim, and the ones about a better view, dogs and
 * step-free access, came from a single verbal description that research could
 * not corroborate. `HouseCards` renders the two as peers and lets the copy in
 * `content/houses` say the only true thing about the relationship, which is that
 * it is not confirmed. If they do turn out to share a gate, one sentence in that
 * file changes and this page needs no edit.
 *
 * A server component. Nothing here is interactive except two outbound links.
 */

import type { Metadata } from 'next';

import ExperienceCards from '@/components/sections/ExperienceCards';
import { FactText } from '@/components/sections/Fact';
import HouseCards from '@/components/sections/HouseCards';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, closingCta, sectionMarkers } from '@/content/manifest';
import { pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/stay', ...PAGE_SEO['/stay'] });

export default function StayPage() {
  return (
    <>
      <header className="page-head shell">
        <SectionMarker label="Stay with us" />

        <h1 className="page-title mt-[var(--space-m)]">The houses</h1>

        {/*
         * The lead is `closingCta.sub`, which is verified and says the one thing
         * a visitor most needs to know before they read two blocks of house copy:
         * that the booking happens somewhere else. Writing a fresh sentence here
         * would mean writing a fresh claim, and there is nothing left to claim
         * that the listing confirms.
         */}
        <p className="lead">
          <FactText fact={closingCta.sub} />
        </p>
      </header>

      <div className="shell">
        <HouseCards />
      </div>

      <section className="section shell" aria-labelledby="stay-experiences">
        <SectionMarker
          code={sectionMarkers.experiences.code}
          kannada={sectionMarkers.experiences.kannada}
          label={sectionMarkers.experiences.title}
        />
        <h2 id="stay-experiences" className="section-title mt-[var(--space-m)]">
          Ways to spend a day here
        </h2>
        {/* `h2` above, so the cards are `h3`: the outline must not skip a level. */}
        <ExperienceCards detailed headingLevel="h3" />
      </section>
    </>
  );
}
