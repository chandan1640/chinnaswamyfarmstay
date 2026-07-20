/**
 * The home page's advertisement for the 360 tour.
 *
 * Copy on the left, a still from the tour on the right, both linking to `/farm`.
 * The original had this same two-column block with a placeholder rectangle where
 * the still is; now that the panorama pipeline exists, the real (currently
 * generated) still goes there instead, which means the home page's one picture
 * and the tour it advertises can never drift apart.
 *
 * WHY THE STILL AND NOT THE VIEWER. The viewer is several hundred kilobytes of
 * three.js and it belongs on the page whose whole job is the tour. Here it would
 * compete with the hero for the first bytes of a visit, to show a panorama
 * nobody has yet decided to look at. `PanoramaPoster` is plain markup with no
 * client boundary, so this stays in the server-rendered HTML and costs one lazy
 * image.
 *
 * The picture is decorative HERE, specifically, and not in general: the link
 * around it already carries an accessible name that says where it goes, and the
 * heading beside it describes the same view in the same words. Two descriptions
 * of one thumbnail is noise for a screen reader, not richness. On `/farm` the
 * same node's `alt` is announced in full.
 *
 * A server component.
 */

import Link from 'next/link';

import PanoramaPoster from '@/components/panorama/PanoramaPoster';
import SectionMarker from '@/components/ui/SectionMarker';
import { FactText } from '@/components/sections/Fact';
import { PANO_NODES } from '@/content/panoramas';
import { sectionMarkers, tourTeaser } from '@/content/manifest';

/**
 * The pond looks back at the tank the house is built inside, which is the one
 * thing about this property nobody else has. If this id ever changes in
 * `content/panoramas`, this is the only place on the home page that reads it.
 */
const TEASER_NODE_ID = 'pond';

export default function TourTeaser() {
  const node = PANO_NODES[TEASER_NODE_ID];

  return (
    <section className="section shell" aria-labelledby="tour-teaser-heading">
      {/* `code` is passed, so the marker is PINNED to DAWN rather than following
          the hour: these four markers are the site's own section names and the
          home page reads DAWN, NOON, HARVEST down the column by design. */}
      <SectionMarker
        code={sectionMarkers.tour.code}
        kannada={sectionMarkers.tour.kannada}
        label={sectionMarkers.tour.title}
      />

      <div className="mt-[var(--space-xl)] grid items-center gap-[var(--space-xl)] lg:grid-cols-[1fr_1.05fr]">
        <div>
          <h2 id="tour-teaser-heading" className="section-title">
            <FactText fact={tourTeaser.heading} />
          </h2>

          <p className="lead">
            <FactText fact={tourTeaser.body} />
          </p>

          <p className="mt-[var(--space-l)]">
            <Link href="/farm" className="btn btn--solid">
              {tourTeaser.cta}
            </Link>
          </p>
        </div>

        {node ? (
          <Link
            href="/farm"
            className="group relative block overflow-hidden rounded-[var(--radius-m)] border border-hairline"
            style={{ boxShadow: 'var(--shadow-soft)' }}
          >
            <PanoramaPoster
              node={node}
              decorative
              className="aspect-[16/10] w-full object-cover"
            />

            {/* Over the image, so both sit on the scrim rather than on whatever
                the photograph happens to be doing at that corner. */}
            <span
              className="absolute top-[var(--space-s)] left-[var(--space-s)] rounded-full px-[var(--space-xs)] py-[2px] font-mono text-[0.75rem] tracking-[var(--tracking-wide)]"
              style={{ background: 'var(--accent-fill)', color: 'var(--accent-text)' }}
            >
              {tourTeaser.badge}
            </span>

            <span
              className="absolute right-0 bottom-0 left-0 px-[var(--space-s)] pt-[var(--space-l)] pb-[var(--space-xs)] font-mono text-[0.8rem] tracking-[var(--tracking-wide)] uppercase"
              style={{
                // Solid through the text and fading out well above it, so the
                // bar melts into the photo instead of cutting across it with a
                // hard edge.
                background:
                  'linear-gradient(to top, var(--scrim) 0%, var(--scrim) 50%, transparent 100%)',
                color: 'var(--mist)',
              }}
            >
              {tourTeaser.stillCaption}
            </span>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
