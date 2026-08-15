/**
 * The block on the home page that sends people to the photographs.
 *
 * This slot used to hold a teaser for the 360 tour: a still off the pond node
 * with a `360°` pill over it. The tour is gone (see DEV-NOTES.md), so the slot
 * now does the same job with the thing that replaced it, four real photographs.
 *
 * WHY FOUR, AND WHY THESE FOUR. `FARM_PHOTOS` is ordered best-first within each
 * house, so taking the first two of each gives the two strongest frames of each
 * building without anybody maintaining a second list that can drift out of step
 * with the first. Two apiece rather than the top four overall, because the top
 * four overall are all the tank house, and the one thing this block has to say
 * is that there are two houses.
 *
 * The whole right column is one link. The left column's button is the same
 * destination, kept because a button is what people look for and because the
 * images are decorative here: their `alt` is empty, since the link's own text
 * already says where it goes and the photographs are described properly on the
 * page it goes to.
 *
 * A server component. `next/image` does the resizing and the lazy loading.
 */

import Image from 'next/image';
import Link from 'next/link';

import SectionMarker from '@/components/ui/SectionMarker';
import { HOUSE_ORDER } from '@/content/houses';
import { photoTeaser, sectionMarkers } from '@/content/manifest';
import { FARM_PHOTOS } from '@/content/photos';

const TEASER_CSS = `
.fs-teaser-grid {
  display: grid;
  gap: var(--space-2xs);
  grid-template-columns: 1fr 1fr;
  margin: 0;
  padding: 0;
  list-style: none;
}

.fs-teaser-grid li {
  overflow: hidden;
  aspect-ratio: 4 / 3;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-m);
  background: var(--paper-raised);
}

.fs-teaser-grid img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
`;

/** The two best frames of each house, in `FARM_PHOTOS` order. */
const TEASER_PHOTOS = HOUSE_ORDER.flatMap((house) =>
  FARM_PHOTOS.filter((photo) => photo.house === house).slice(0, 2),
);

export default function PhotoTeaser() {
  return (
    <section className="section shell" aria-labelledby="photo-teaser-heading">
      <style href="fs-teaser" precedence="medium" dangerouslySetInnerHTML={{ __html: TEASER_CSS }} />

      <SectionMarker
        code={sectionMarkers.photos.code}
        kannada={sectionMarkers.photos.kannada}
        label={sectionMarkers.photos.title}
      />

      <div className="mt-[var(--space-xl)] grid items-center gap-[var(--space-xl)] lg:grid-cols-[1fr_1.05fr]">
        <div>
          <h2 id="photo-teaser-heading" className="section-title">
            {photoTeaser.heading}
          </h2>

          <p className="lead mt-[var(--space-m)]">{photoTeaser.body}</p>

          <Link href="/farm" className="btn btn--solid mt-[var(--space-l)]">
            {photoTeaser.cta}
          </Link>
        </div>

        {/*
         * `aria-hidden` and `tabIndex={-1}`: this is the same destination as the
         * button above, and a screen reader user has already been offered it.
         * Two links to one place, one of them four unlabelled images, is noise.
         */}
        <Link href="/farm" aria-hidden="true" tabIndex={-1}>
          <ul className="fs-teaser-grid">
            {TEASER_PHOTOS.map((photo) => (
              <li key={photo.src}>
                <Image
                  src={photo.src}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 64rem) 50vw, 25vw"
                />
              </li>
            ))}
          </ul>
        </Link>
      </div>
    </section>
  );
}
