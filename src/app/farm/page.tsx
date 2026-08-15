/**
 * The Farm. The photographs.
 *
 * WHAT THIS PAGE USED TO BE. A 360 virtual tour: six equirectangular viewpoints
 * in a Photo Sphere Viewer, with arrows between them, over a page-height frame.
 * Every one of those images was generated placeholder art waiting on a shoot,
 * and the shoot came back as phone panoramas, which sweep a cylinder rather than
 * a sphere and cannot drive a viewer at all. The tour, the viewer, the three
 * WebGL dependencies and the placeholder assets are all gone; DEV-NOTES.md
 * records why so nobody rebuilds it on the same assumption.
 *
 * WHAT IT IS NOW. The 26 photographs that are real, grouped under the two house
 * names and ordered best-first inside each group. That ordering is the whole
 * design: a gallery is judged on its first row, so `content/photos` is sorted by
 * how good the picture is rather than by narrative sequence.
 *
 * NO HEADING OVER THE GRID. `PhotoGrid` heads each group with the house's own
 * name as an `h2`, directly under this page's `h1`. Adding a section heading
 * between them would either duplicate "Photographs" or push the house names down
 * to `h3` for nothing.
 *
 * A server component. Nothing on this page is interactive.
 */

import type { Metadata } from 'next';

import JsonLd from '@/components/seo/JsonLd';
import PhotoGrid from '@/components/sections/PhotoGrid';
import SectionMarker from '@/components/ui/SectionMarker';
import { PAGE_SEO, farmIntro } from '@/content/manifest';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo/jsonld';

export const metadata: Metadata = pageMetadata({ path: '/farm', ...PAGE_SEO['/farm'] });

export default function FarmPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('/farm')} />

      <header className="page-head shell">
        {/*
         * No `code`, so this marker follows the live hour rather than being
         * pinned: it says DAWN at dawn and NIGHT at night. The pinned form is for
         * the season markers in `content/manifest`, where HARVEST is a season and
         * must not drift to NOON at midday.
         */}
        <SectionMarker label="Both houses, and the land" />

        <h1 className="page-title mt-[var(--space-m)]">{farmIntro.title}</h1>

        <p className="lead">{farmIntro.lead}</p>
      </header>

      <section className="section shell" aria-label="Photographs of the two houses">
        <PhotoGrid />
      </section>
    </>
  );
}
