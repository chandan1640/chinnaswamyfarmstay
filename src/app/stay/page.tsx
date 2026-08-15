/**
 * Stay. The houses, and what there is to do.
 *
 * NO BOOKING FORM. The original had one on this page, posting to a Formspree
 * endpoint whose id was literally the string "your-form-id". There is no backend
 * and no account, and a form that silently emails nobody is worse than no form.
 * Every button that says book on this site goes to Airbnb, where the calendar
 * and the price are the live ones.
 *
 * SAYING THERE IS MORE THAN ONE HOUSE. The owner looked at the site and asked
 * for the second house to be added, which was already on it (2026-08-02). Two
 * things caused that. The page opened with a heading, a lead about Airbnb, and
 * then a card three paragraphs and nineteen fact rows tall, so the second house
 * sat a long way below the fold with nothing above it saying so. And it was
 * labelled "Prakruthi Nilaya", a name this project invented, rather than the
 * tree house, which is what the owner calls it.
 *
 * THE ANSWER WAS THE JUMP INDEX. `HouseIndex` sits directly under the lead and
 * names both houses above the fold, so the page says how many there are before
 * it starts describing any of them. Two other treatments were built and compared
 * behind a `?houses=` switch (a "next house" link at the foot of each card, and
 * a lead that named the houses in prose instead of an index); this one was
 * chosen and the other two were deleted. That switch read `searchParams`, which
 * is the one thing that forces a route out of static rendering, so `/stay` was
 * the only page on the site rendered per request. It is static again.
 *
 * WHAT THIS PAGE DOES NOT ASSERT. Nothing confirms the tree house stands on the
 * same land; see the local NEEDED-INFO.md notes. The copy here therefore counts
 * the houses and says they are listed separately on Airbnb, both of which are
 * checkable, and adds no claim about the land.
 *
 * A server component. Nothing here is interactive except the outbound links.
 */

import type { Metadata } from 'next';

import HouseCards from '@/components/sections/HouseCards';
import HouseIndex from '@/components/sections/HouseIndex';
import ThingsToDo from '@/components/sections/ThingsToDo';
import JsonLd from '@/components/seo/JsonLd';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, sectionMarkers, stayIntro } from '@/content/manifest';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/stay', ...PAGE_SEO['/stay'] });

export default function StayPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('/stay')} />

      <header className="page-head shell">
        <SectionMarker label="Stay with us" />

        <h1 className="page-title mt-[var(--space-m)]">The houses</h1>

        {/*
         * The lead says the one thing a visitor most needs to know before two
         * blocks of house copy: how many houses there are, and that the booking
         * happens somewhere else. The index below names them.
         */}
        <p className="lead">{stayIntro.lead}</p>

        <HouseIndex />
      </header>

      <div className="shell">
        <HouseCards />
      </div>

      <section className="section shell" aria-labelledby="stay-experiences">
        <SectionMarker
          code={sectionMarkers.thingsToDo.code}
          kannada={sectionMarkers.thingsToDo.kannada}
          label={sectionMarkers.thingsToDo.title}
        />
        <h2 id="stay-experiences" className="section-title mt-[var(--space-m)]">
          Things to do here
        </h2>
        {/* `h2` above, so the cards are `h3`: the outline must not skip a level. */}
        <ThingsToDo headingLevel="h3" />
      </section>
    </>
  );
}
