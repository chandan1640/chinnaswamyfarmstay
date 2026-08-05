/**
 * The Farm. The 360 walk.
 *
 * THE TOUR, THEN THE PHOTOGRAPHS. The original site had a photo grid with
 * time-of-day filter chips and a lightbox. It was deleted on the argument that a
 * walkable panorama and a photo grid answer the same question ("what does it
 * actually look like") and the panorama answers it better. That argument was
 * right in principle and wrong in fact: every panorama here is generated
 * placeholder art, and the page said so in a notice while 62 real photographs of
 * the property sat unused in `public/airbnb-photos`.
 *
 * So the photographs are back, under the tour and under that notice, grouped by
 * house and otherwise unadorned: no headings over them, no captions under them,
 * no filter chips, no lightbox. The tour still gets the viewport first, and when
 * real panoramas land it will deserve it.
 *
 * The header is deliberately thin: a marker, a title, one paragraph of
 * instruction, one line of mono hint.
 *
 * `PanoramaViewer` is a client component that holds `dynamic(..., { ssr: false })`
 * and an intersection gate. THIS PAGE STAYS A SERVER COMPONENT because of that
 * split: it renders the element and nothing else, and the viewer's server-
 * rendered fallback is a real `<img>` with real alt text, which is the crawler's
 * only view of the property and the whole experience for a visitor without
 * JavaScript.
 *
 * The tour opens on the pond because the lead says it does, and because the pond
 * looks back at the tank the house is built inside, which is the reason to walk
 * any of this.
 */

import type { Metadata } from 'next';

import PanoramaViewer from '@/components/panorama/PanoramaViewer';
import PhotoGrid from '@/components/sections/PhotoGrid';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, farmIntro } from '@/content/manifest';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/farm', ...PAGE_SEO['/farm'] });

/** Where the walk starts. Matches `farmIntro.lead`, which says "start at the pond". */
const START_NODE_ID = 'pond';

export default function FarmPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('/farm')} />
      <header className="page-head shell">
        {/*
         * No `code`, so this marker follows the live hour rather than being
         * pinned: it says DAWN at dawn and NIGHT at night. The pinned form is for
         * the season markers in `content/manifest`, where HARVEST is a season and
         * must not drift to NOON at midday. A page header has no such constraint,
         * and the moving word is the concept the whole site is built on.
         */}
        <SectionMarker label="Walk the farmhouse" />

        <h1 className="page-title mt-[var(--space-m)]">{farmIntro.title}</h1>

        <p className="lead">{farmIntro.lead}</p>

        {/*
         * `aria-hidden` because it repeats the lead above in shorthand. A screen
         * reader user has already been told to drag and to use the arrows, and
         * the middot-separated fragment reads as three broken sentences.
         */}
        <p className="eyebrow mt-[var(--space-m)]" aria-hidden="true">
          {farmIntro.hint}
        </p>
      </header>

      <section aria-label="360 degree virtual tour of the farm">
        <PanoramaViewer nodeId={START_NODE_ID} tour heightVh={78} />

        {/*
         * DELETE THIS NOTICE THE DAY THE REAL PANORAMAS LAND, and not before. The
         * files under `public/panoramas` are generated placeholder art, and a
         * visitor who mistook a generated gradient for the property would have
         * been misled by us. Emptying `farmIntro.imageryNotice` in
         * `content/manifest` removes it; no edit here.
         */}
        {farmIntro.imageryNotice ? (
          <p className="shell mt-[var(--space-m)] text-ink-muted">{farmIntro.imageryNotice}</p>
        ) : null}
      </section>

      {/*
       * The photographs sit immediately under the placeholder notice on
       * purpose: a visitor who has just been told the tour is drawn should not
       * have to scroll to find out what the place actually looks like. No
       * heading and no lead over them, and no captions under them: each house's
       * name heads its own group and the photographs do the rest. The section
       * carries an `aria-label` because it has no visible heading of its own.
       */}
      <section className="section shell" aria-label="Photographs of the two houses">
        <PhotoGrid />
      </section>
    </>
  );
}
