/**
 * The rest of the photographs, grouped by house.
 *
 * No lightbox. A lightbox is a client component, a focus trap, a keyboard
 * contract and a scroll lock, and what it buys on a page of 4:3 photographs at
 * up to 1200px is a slightly larger version of what is already on screen. If
 * somebody wants the file, the browser already opens it.
 *
 * Grouped rather than mixed, because the two houses look nothing alike and an
 * interleaved grid reads as one confusing building. `HOUSE_ORDER` decides which
 * group comes first, and a house with no photographs renders nothing at all.
 *
 * A server component.
 */

import Image from 'next/image';

import { HOUSES, HOUSE_ORDER } from '@/content/houses';
import { FARM_PHOTOS } from '@/content/photos';
import type { HouseId } from '@/content/types';

const GRID_CSS = `
.fs-photos {
  display: grid;
  gap: var(--space-m);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  margin: var(--space-m) 0 0;
  padding: 0;
  list-style: none;
}

.fs-photo {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  margin: 0;
}

.fs-photo__frame {
  overflow: hidden;
  aspect-ratio: 4 / 3;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-m);
  background: var(--paper-raised);
}

.fs-photo__frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.fs-photo figcaption {
  font-size: var(--step--1);
  line-height: var(--leading-snug);
  color: var(--ink-muted);
}

.fs-photos__house + .fs-photos__house {
  margin-top: var(--space-xl);
}
`;

function Group({ house }: { house: HouseId }) {
  const photos = FARM_PHOTOS.filter((p) => p.house === house);
  if (photos.length === 0) return null;

  return (
    <div className="fs-photos__house">
      <h3 className="eyebrow">{HOUSES[house].name}</h3>

      <ul className="fs-photos">
        {photos.map((photo) => (
          <li key={photo.src}>
            <figure className="fs-photo">
              <div className="fs-photo__frame">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={1200}
                  height={900}
                  sizes="(max-width: 40rem) 100vw, (max-width: 70rem) 50vw, 33vw"
                />
              </div>
              {photo.caption !== undefined && <figcaption>{photo.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PhotoGrid() {
  return (
    <>
      <style href="fs-photos" precedence="medium" dangerouslySetInnerHTML={{ __html: GRID_CSS }} />
      {HOUSE_ORDER.map((id) => (
        <Group key={id} house={id} />
      ))}
    </>
  );
}
