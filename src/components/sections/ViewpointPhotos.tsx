/**
 * The tour's viewpoints, photographed.
 *
 * Every panorama on this site is generated placeholder art, and `/farm` says so
 * in a notice under the viewer. This strip sits below that notice and answers
 * it: for each viewpoint the tour walks, the real photograph of the same place,
 * in the same order the tour visits them.
 *
 * A VIEWPOINT WITH NO PHOTOGRAPH GETS A GAP, NOT A SUBSTITUTE. `pool` currently
 * has none: the listing names both a man-made pond and an infinity pool, and the
 * photographs show one lined basin among the orchard and nothing anybody here
 * can identify as an infinity pool. Captioning the pond twice would be the easy
 * fix and the dishonest one, so the slot renders as an empty frame that says the
 * place has not been photographed. When a photograph turns up, one entry in
 * `content/photos` fills it and this file does not change.
 *
 * ORDER COMES FROM `PANO_ORDER`, not from the photo list, so the strip and the
 * tour can never disagree about what comes after what.
 *
 * A server component. `next/image` handles the resizing and lazy loading; these
 * are 1200px JPEGs and there are a lot of them.
 */

import Image from 'next/image';

import { PANO_NODES, PANO_ORDER } from '@/content/panoramas';
import { VIEWPOINT_PHOTOS } from '@/content/photos';

const STRIP_CSS = `
.fs-viewpoints {
  display: grid;
  gap: var(--space-m);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

.fs-viewpoint {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
  margin: 0;
}

.fs-viewpoint__frame {
  position: relative;
  overflow: hidden;
  /* The photographs are 4:3 and the empty frames must match, or the row
     develops a step where a missing one sits. */
  aspect-ratio: 4 / 3;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-m);
  background: var(--paper-raised);
}

.fs-viewpoint__frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* The stand-in for a viewpoint nobody has photographed. */
.fs-viewpoint__frame--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-m);
  border-style: dashed;
  text-align: center;
  font-size: var(--step--1);
  color: var(--ink-muted);
}

.fs-viewpoint__label {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.fs-viewpoint__name {
  font-family: var(--font-mono);
  font-size: var(--step--1);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--accent);
}

.fs-viewpoint__caption {
  font-size: var(--step--1);
  line-height: var(--leading-snug);
  color: var(--ink-muted);
}
`;

export default function ViewpointPhotos() {
  const byNode = new Map(
    VIEWPOINT_PHOTOS.filter((p) => p.panoNodeId !== undefined).map((p) => [p.panoNodeId, p]),
  );

  return (
    <>
      <style
        href="fs-viewpoints"
        precedence="medium"
        dangerouslySetInnerHTML={{ __html: STRIP_CSS }}
      />
      <ol className="fs-viewpoints">
        {PANO_ORDER.map((nodeId) => {
          const node = PANO_NODES[nodeId];
          if (node === undefined) return null;
          const photo = byNode.get(nodeId);

          return (
            <li key={nodeId}>
              <figure className="fs-viewpoint">
                <div
                  className={`fs-viewpoint__frame${photo === undefined ? ' fs-viewpoint__frame--empty' : ''}`}
                >
                  {photo === undefined ? (
                    <span>Not photographed yet</span>
                  ) : (
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={1200}
                      height={900}
                      sizes="(max-width: 40rem) 100vw, (max-width: 70rem) 50vw, 25vw"
                    />
                  )}
                </div>

                <figcaption className="fs-viewpoint__label">
                  <span className="fs-viewpoint__name">{node.name}</span>
                  {photo?.caption !== undefined && (
                    <span className="fs-viewpoint__caption">{photo.caption}</span>
                  )}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ol>
    </>
  );
}
