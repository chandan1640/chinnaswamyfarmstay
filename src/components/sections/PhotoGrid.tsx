/**
 * The photographs on `/farm`, grouped under the two house names.
 *
 * NO CAPTIONS, NO CHROME. The photographs carry themselves; a caption under
 * every frame restating what is plainly in it is noise. `alt` is still written
 * for every one of them in `content/photos`, and is still never displayed.
 *
 * No lightbox either. A lightbox is a client component, a focus trap, a keyboard
 * contract and a scroll lock, and what it buys on a page of 4:3 photographs at
 * up to 1200px is a slightly larger version of what is already on screen.
 *
 * Grouped rather than mixed, because the two houses look nothing alike and an
 * interleaved grid reads as one confusing building. `HOUSE_ORDER` decides which
 * group comes first, and a house with no photographs renders nothing at all.
 *
 * A server component. `next/image` does the resizing and the lazy loading.
 */

import Image from 'next/image';

import { HOUSES, HOUSE_ORDER } from '@/content/houses';
import { FARM_PHOTOS } from '@/content/photos';
import type { HouseId } from '@/content/types';

const GRID_CSS = `
.fs-photos {
  display: grid;
  gap: var(--space-s);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  margin: var(--space-m) 0 0;
  padding: 0;
  list-style: none;
}

.fs-photos__figure {
  overflow: hidden;
  aspect-ratio: 4 / 3;
  margin: 0;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-m);
  background: var(--paper-raised);
}

.fs-photos__figure img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.fs-photos__house + .fs-photos__house {
  margin-top: var(--space-xl);
}
`;

function Group({ house, first }: { house: HouseId; first: boolean }) {
  const photos = FARM_PHOTOS.filter((p) => p.house === house);
  if (photos.length === 0) return null;

  return (
    <div className="fs-photos__house">
      <h2 className="section-title">{HOUSES[house].name}</h2>

      <ul className="fs-photos">
        {photos.map((photo, index) => {
          /* Only the very first frame on the page, not the first of each group. */
          const eager = first && index === 0;
          return (
          <li key={photo.src}>
            <figure className="fs-photos__figure">
              <Image
                src={photo.src}
                alt={photo.alt}
                /*
                 * The file's real size, off `photos.ts`. This used to be a
                 * hardcoded 1200x900 for every photograph while the tree house
                 * set is mostly 1200x800 and one entry was 1200x537. The figure
                 * below is a fixed 4:3 box with `object-fit: cover`, so the lie
                 * was not shifting the layout, but it put a wrong intrinsic
                 * ratio on every `<img>` in the document and it would start
                 * shifting the day that box stops being fixed.
                 */
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 40rem) 100vw, (max-width: 70rem) 50vw, 33vw"
                /*
                 * The first photograph is the largest thing above the fold on
                 * `/farm` now that the viewer is gone, so it is the LCP element
                 * and must not be lazy. Everything after it stays lazy.
                 */
                priority={eager}
              />
            </figure>
          </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function PhotoGrid() {
  return (
    <>
      <style href="fs-photos" precedence="medium" dangerouslySetInnerHTML={{ __html: GRID_CSS }} />
      {HOUSE_ORDER.map((id, index) => (
        <Group key={id} house={id} first={index === 0} />
      ))}
    </>
  );
}
