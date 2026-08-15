# Chinnaswamy Farm Stay

The site for a small family-run farm stay near Sarjapura, on the south-eastern
edge of Bengaluru. Two houses on one farm: the Tank House, built inside an eighty
year old stone water tank, and the Tree House. Booking happens on Airbnb.

Production: <https://www.chinnaswamyfarm.in> (the apex 308s here; `SITE.url` in
`src/content/site.ts` must always name the host that answers 200, or every
canonical points at a redirect)

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run check    # tsc, eslint, stylelint, design tokens, vitest
npm run build    # runs the prebuild asset gates first
```

## How it is put together

Next.js App Router, React 19, Tailwind v4, no database and no backend. Five
static routes, and every word on them lives in `src/content` rather than in JSX,
so copy changes never touch a component.

- `src/content/` is the whole site as typed data: `site.ts` (identity, address,
  the two Airbnb URLs), `manifest.ts` (page copy, FAQs, per-route titles and
  descriptions), `houses.ts`, `photos.ts`, `og.ts`, `nav.ts`.
- `src/lib/theme/` drives "The Land at Every Hour": the page moves through dawn,
  noon, dusk and night, and the palette is generated into CSS and into a blocking
  boot script so the correct hour is painted before React hydrates.
- `src/lib/seo/jsonld.ts` is the entire SEO surface: per-route metadata and the
  structured-data graph.
- `src/components/sections/PhotoGrid.tsx` is the gallery on `/farm`.

### Generated assets

Four scripts write or check committed assets, and each runs in `prebuild`, so a
missing or wrong asset fails the build instead of shipping:

| Script | Writes | Gate |
| --- | --- | --- |
| `npm run gen:og` | `public/og/*.jpg`, 1200x630 share cards | `gen:og -- --check` |
| `npm run gen:icons` | `apple-icon.png`, `public/icons/*` | `gen:icons -- --check` |
| `npm run gen:boot` | the inline theme boot script | `gen:boot -- --check` |
| `npm run verify:photos` | nothing; asserts photos exist and their declared dimensions match | runs directly |

## Two things to know before editing

**Nothing on this site claims a fact nobody checked.** There is no rating and no
price in the copy or in the structured data, and unverified details are left out
rather than guessed at. `src/lib/seo/jsonld.test.ts` enforces the machine-readable
half of that: it fails if `aggregateRating`, `priceRange` or `offers` appear in
the graph. If one of those tests fails, the question is not how to satisfy it but
where the number came from.

**A photograph goes on the site only once somebody has opened it.** The alt text
in `src/content/photos.ts` is content: it says what is in the frame and cannot be
written from a filename. `public/airbnb-photos/` holds all 62 source images; the
26 in `photos.ts` are the ones the site shows, ordered best-first within each
house. Several are excluded on purpose and that file records why.

There is no 360 tour any more, and rebuilding one needs real equirectangular
imagery rather than phone panoramas. See `DEV-NOTES.md`, which is the fuller
handover document: decisions, what is deliberately absent, and what is next.
