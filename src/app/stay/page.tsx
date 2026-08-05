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
 * tree house, which is what the owner calls it. The name is fixed in
 * `content/houses`. The three treatments below are candidates for the other
 * half, and are TEMPORARY: once one is chosen the other two, the `?houses=`
 * switch and the dev switcher all come out, and this route goes back to static.
 *
 * WHAT THIS PAGE DOES NOT ASSERT. Nothing confirms the tree house stands on the
 * same land; see the local NEEDED-INFO.md notes. The copy here therefore counts
 * the houses and says they are listed separately on Airbnb, both of which are
 * checkable, and adds no claim about the land.
 *
 * A server component. Nothing here is interactive except the outbound links.
 */

import type { Metadata } from 'next';
import Link from 'next/link';

import HouseCards from '@/components/sections/HouseCards';
import HouseIndex from '@/components/sections/HouseIndex';
import ThingsToDo from '@/components/sections/ThingsToDo';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, sectionMarkers, stayIntro } from '@/content/manifest';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/stay', ...PAGE_SEO['/stay'] });

/* --- TEMPORARY: the three candidate treatments ---------------------------- */

const VARIANTS = ['index', 'next', 'copy'] as const;
type Variant = (typeof VARIANTS)[number];

const DEFAULT_VARIANT: Variant = 'index';

/** What each `?houses=` value is, for the dev switcher's labels. */
const VARIANT_LABELS: Record<Variant, string> = {
  index: 'Jump index',
  next: 'Index + next house',
  copy: 'Copy only',
};

const isVariant = (value: string | undefined): value is Variant =>
  VARIANTS.includes(value as Variant);

const SWITCHER_CSS = `
.fs-variant-switch {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2xs) var(--space-s);
  margin-bottom: var(--space-m);
  padding: var(--space-2xs) var(--space-s);
  border: 1px dashed var(--hairline);
  border-radius: var(--radius-m);
  font-family: var(--font-mono);
  font-size: var(--step--1);
  color: var(--ink-muted);
}

.fs-variant-switch a { color: var(--accent); }

.fs-variant-switch [aria-current="true"] {
  color: var(--ink);
  text-decoration: none;
  font-weight: 600;
}
`;

/* -------------------------------------------------------------------------- */

export default async function StayPage({
  searchParams,
}: {
  // A promise in Next 16. Reading it opts this route into dynamic rendering,
  // which is the cost of the comparison and goes away with the switch.
  searchParams: Promise<{ houses?: string }>;
}) {
  const { houses } = await searchParams;
  const variant: Variant = isVariant(houses) ? houses : DEFAULT_VARIANT;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd('/stay')} />

      <header className="page-head shell">
        {process.env.NODE_ENV === 'development' && (
          <>
            <style
              href="fs-variant-switch"
              precedence="medium"
              dangerouslySetInnerHTML={{ __html: SWITCHER_CSS }}
            />
            <div className="fs-variant-switch">
              <span>Candidate:</span>
              {VARIANTS.map((candidate) => (
                <Link
                  key={candidate}
                  href={`/stay?houses=${candidate}`}
                  aria-current={candidate === variant}
                >
                  {VARIANT_LABELS[candidate]}
                </Link>
              ))}
            </div>
          </>
        )}

        <SectionMarker label="Stay with us" />

        <h1 className="page-title mt-[var(--space-m)]">The houses</h1>

        {/*
         * The lead says the one thing a visitor most needs to know before two
         * blocks of house copy: how many houses there are, and that the booking
         * happens somewhere else.
         */}
        <p className="lead">{variant === 'copy' ? stayIntro.leadNamesHouses : stayIntro.lead}</p>

        {variant !== 'copy' && <HouseIndex />}
      </header>

      <div className="shell">
        <HouseCards showNextLink={variant === 'next'} />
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
