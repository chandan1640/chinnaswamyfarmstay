/**
 * The Farm. The 360 walk.
 *
 * THIS ROUTE REPLACES THE GALLERY. The original site had six routes, one of them
 * a photo grid with time-of-day filter chips and a lightbox. A walkable panorama
 * and a photo grid are two answers to the same question ("what does it actually
 * look like"), and the panorama is the better one, so this page is where you go
 * to SEE the place and the grid is gone. That is why the tour gets the whole
 * viewport below a short header rather than sitting as one figure among many.
 *
 * The header is deliberately thin: a marker, a title, one paragraph of
 * instruction, one line of mono hint. Everything else on this page is the thing
 * itself.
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
import { FactText } from '@/components/sections/Fact';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, farmIntro } from '@/content/manifest';
import { isPlaceholder } from '@/content/facts';
import { pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/farm', ...PAGE_SEO['/farm'] });

/** Where the walk starts. Matches `farmIntro.lead`, which says "start at the pond". */
const START_NODE_ID = 'pond';

export default function FarmPage() {
  return (
    <>
      <header className="page-head shell">
        {/*
         * No `code`, so this marker follows the live hour rather than being
         * pinned: it says DAWN at dawn and NIGHT at night. The pinned form is for
         * the season markers in `content/manifest`, where HARVEST is a season and
         * must not drift to NOON at midday. A page header has no such constraint,
         * and the moving word is the concept the whole site is built on.
         */}
        <SectionMarker label="Walk the farmhouse" />

        <h1 className="page-title mt-[var(--space-m)]">
          <FactText fact={farmIntro.title} />
        </h1>

        <p className="lead">
          <FactText fact={farmIntro.lead} />
        </p>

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
         * been misled by us. The `isPlaceholder` guard means removing the notice
         * is one edit in `content/manifest`, not an edit here.
         */}
        {isPlaceholder(farmIntro.imageryNotice) ? (
          <p className="shell mt-[var(--space-m)] text-ink-muted">
            <FactText fact={farmIntro.imageryNotice} />
          </p>
        ) : null}
      </section>
    </>
  );
}
