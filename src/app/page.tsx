/**
 * Home. The land at every hour.
 *
 * Five blocks, in the order the original site had them: the hero, a teaser for
 * the 360 tour, the things to do, the four seasons, and a closing call to
 * action. The one structural change is that the tour teaser now points at
 * `/farm` rather than at a photo gallery, because the gallery route is gone and
 * the panorama absorbed what it did.
 *
 * A SERVER COMPONENT, and every block below it is one too, except `LandHero`,
 * which owns its own client boundary for the WebGL land shapes. That is the
 * whole reason the page is laid out as a list of sections rather than wrapped in
 * anything: nothing here needs the browser, so nothing here ships to it.
 *
 * THE JSON-LD IS ON THIS ROUTE AND NOWHERE ELSE. Crawlers reconcile entities on
 * `@id`, so repeating an identical graph on all five routes buys nothing and
 * costs the bytes five times.
 */

import type { Metadata } from 'next';
import Link from 'next/link';

import LandHero from '@/components/hero/LandHero';
import SeasonTimeline from '@/components/sections/SeasonTimeline';
import ThingsToDo from '@/components/sections/ThingsToDo';
import Reveal from '@/components/ui/Reveal';
import SectionMarker from '@/components/ui/SectionMarker';
import TourTeaser from '@/components/sections/TourTeaser';
import JsonLd from '@/components/seo/JsonLd';
import { PAGE_SEO, closingCta, sectionMarkers } from '@/content/manifest';
import { homeJsonLd, pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({
  path: '/',
  ...PAGE_SEO['/'],
  // The title already names the property, so the layout's `%s · Chinnaswamy
  // Farm Stay` template would say it twice.
  standalone: true,
});

export default function HomePage() {
  return (
    <>
      {/*
       * The whole graph, and the only route that carries it: the `WebSite`, the
       * farm as a `LodgingBusiness`, and the two houses hanging off it. Crawlers
       * reconcile on `@id`, so repeating this on the inner routes would ship
       * bytes to describe something already described.
       */}
      <JsonLd data={homeJsonLd()} />

      <LandHero />

      <TourTeaser />

      <section className="section shell" aria-labelledby="home-experiences">
        <Reveal>
          <SectionMarker
            code={sectionMarkers.thingsToDo.code}
            kannada={sectionMarkers.thingsToDo.kannada}
            label={sectionMarkers.thingsToDo.title}
          />
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="home-experiences" className="section-title mt-[var(--space-m)]">
            Things to do while the day goes
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <ThingsToDo />
        </Reveal>
        <p className="mt-[var(--space-l)]">
          <Link href="/stay" className="btn btn--ghost">
            See both houses
          </Link>
        </p>
      </section>

      <section className="section shell" aria-labelledby="home-seasons">
        <Reveal>
          <SectionMarker
            code={sectionMarkers.seasons.code}
            kannada={sectionMarkers.seasons.kannada}
            label={sectionMarkers.seasons.title}
          />
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="home-seasons" className="section-title mt-[var(--space-m)]">
            The land at every hour, and every season
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <SeasonTimeline variant="strip" />
        </Reveal>
      </section>

      <section className="section shell" aria-labelledby="home-cta">
        <p className="eyebrow">{closingCta.eyebrow}</p>
        <h2 id="home-cta" className="page-title mt-[var(--space-xs)]">
          {closingCta.title}
        </h2>
        <p className="lead">{closingCta.sub}</p>
        <div className="mt-[var(--space-l)] flex flex-wrap gap-[var(--space-s)]">
          <Link href="/stay" className="btn btn--solid">
            {closingCta.primary}
          </Link>
          <Link href="/visit" className="btn btn--ghost">
            {closingCta.secondary}
          </Link>
        </div>
      </section>
    </>
  );
}
