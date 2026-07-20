/**
 * Home. The land at every hour.
 *
 * Five blocks, in the order the original site had them: the hero, a teaser for
 * the 360 tour, the three experiences, the four seasons, and a closing call to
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
import ExperienceCards from '@/components/sections/ExperienceCards';
import { FactText } from '@/components/sections/Fact';
import SeasonTimeline from '@/components/sections/SeasonTimeline';
import Reveal from '@/components/ui/Reveal';
import SectionMarker from '@/components/ui/SectionMarker';
import TourTeaser from '@/components/sections/TourTeaser';
import { PAGE_SEO, closingCta, sectionMarkers } from '@/content/manifest';
import { farmJsonLd, pageMetadata } from '@/lib/seo/jsonld';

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
       * `dangerouslySetInnerHTML` is how you get unescaped JSON into a script
       * tag, and it is safe here in the only sense that matters: every string in
       * the graph comes from a typed module in this repository, none of it from
       * a request, a URL or a database.
       */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(farmJsonLd()) }}
      />

      <LandHero />

      <TourTeaser />

      <section className="section shell" aria-labelledby="home-experiences">
        <Reveal>
          <SectionMarker
            code={sectionMarkers.experiences.code}
            kannada={sectionMarkers.experiences.kannada}
            label={sectionMarkers.experiences.title}
          />
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="home-experiences" className="section-title mt-[var(--space-m)]">
            Three ways to spend a day on the land
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <ExperienceCards />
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
        {/* Read through `FactText` rather than `.value`, even though all three
            are verified today: the badge then appears by itself if one is ever
            downgraded to a placeholder, instead of the downgrade going unnoticed. */}
        <p className="eyebrow">
          <FactText fact={closingCta.eyebrow} />
        </p>
        <h2 id="home-cta" className="page-title mt-[var(--space-xs)]">
          <FactText fact={closingCta.title} />
        </h2>
        <p className="lead">
          <FactText fact={closingCta.sub} />
        </p>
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
