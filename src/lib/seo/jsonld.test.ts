/**
 * Gates on the SEO surface.
 *
 * WHY THIS FILE EXISTS. Every other kind of bug on this site shows up when you
 * look at the site. An SEO bug does not: a canonical pointing at a domain that
 * cannot resolve, a share card referenced but never generated, a rating nobody
 * confirmed quietly added to the graph. All three render a perfect page, and the
 * first person to notice is a crawler weeks later. So the claims that cannot be
 * seen get asserted here instead.
 *
 * Two of these are about provenance rather than correctness. `no invented
 * commercial data` and `every amenity traces to a fact row` exist because this
 * project deleted a real Airbnb rating at the owner's request and refuses to
 * assert an unverified amenity, and structured data is the easiest place in the
 * codebase to quietly undo both. A future contributor adding `aggregateRating`
 * because a rich-results tool suggested it should have to delete a test that
 * explains why not.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { HOUSES, HOUSE_ORDER } from '@/content/houses';
import { PAGE_SEO, faqs } from '@/content/manifest';
import { NAV, ROUTES } from '@/content/nav';
import { OG_CARDS, OG_HEIGHT, OG_WIDTH } from '@/content/og';
import { SITE } from '@/content/site';
import type { Route } from '@/content/types';
import {
  AMENITY_BY_LABEL,
  breadcrumbJsonLd,
  faqJsonLd,
  homeJsonLd,
  pageMetadata,
} from '@/lib/seo/jsonld';

/** Repo root, from `src/lib/seo`. Used to check generated assets exist. */
const PUBLIC = join(__dirname, '..', '..', '..', 'public');
const underPublic = (sitePath: string) => join(PUBLIC, sitePath.replace(/^\//, ''));

/** Only the home page passes `standalone`, so only it escapes the title template. */
const renderedTitle = (route: Route) =>
  route === '/' ? PAGE_SEO[route].title : `${PAGE_SEO[route].title} · ${SITE.name}`;

/**
 * Reads a field back off a schema-dts value.
 *
 * schema-dts types every property as a wide readonly union (`Thing | Role<...> |
 * IdReference | string | ...`), which is right for authoring and useless for
 * asserting: narrowing one properly would mean a type guard per field. These are
 * assertions about a literal this file just built, so the cast is the honest
 * shape of what is going on rather than a claim the compiler could check.
 */
const read = <T,>(value: unknown): T => value as T;

/** Walks a JSON-LD value and yields every key, at any depth. */
function* everyKey(value: unknown): Generator<string> {
  if (Array.isArray(value)) {
    for (const item of value) yield* everyKey(item);
  } else if (value !== null && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) {
      yield key;
      yield* everyKey(inner);
    }
  }
}

/** Every object in a JSON-LD value, at any depth, including the root. */
function nodesDeep(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(nodesDeep);
  if (value !== null && typeof value === 'object') {
    return [value as Record<string, unknown>, ...Object.values(value).flatMap(nodesDeep)];
  }
  return [];
}

/** Walks a JSON-LD value and yields every string that looks like a URL. */
function* everyUrl(value: unknown): Generator<string> {
  if (typeof value === 'string') {
    if (/^https?:\/\//.test(value)) yield value;
  } else if (Array.isArray(value)) {
    for (const item of value) yield* everyUrl(item);
  } else if (value !== null && typeof value === 'object') {
    for (const inner of Object.values(value)) yield* everyUrl(inner);
  }
}

describe('the production origin', () => {
  /*
   * This one test is the reason the file exists. `SITE.url` was the reserved
   * `.example` placeholder for the whole build of this site, and every
   * canonical, every `og:url`, all five sitemap entries, the `Sitemap:` line in
   * robots.txt and every `@id` in the graph are concatenated onto it. Shipping
   * that placeholder is a site that renders perfectly and cannot be indexed.
   */
  it('is absolute, https, and not a placeholder', () => {
    expect(() => new URL(SITE.url)).not.toThrow();
    expect(SITE.url).toMatch(/^https:\/\//);
    expect(SITE.url).not.toMatch(/\.example$/);
    expect(SITE.url).not.toMatch(/localhost|to-be-confirmed/);
  });

  it('has no trailing slash, because callers concatenate a path onto it', () => {
    expect(SITE.url).not.toMatch(/\/$/);
  });
});

describe('page titles and descriptions', () => {
  it('covers exactly the routes in the nav, and no others', () => {
    expect(Object.keys(PAGE_SEO).sort()).toEqual([...ROUTES].sort());
  });

  it.each(ROUTES)('%s has a title that survives truncation', (route) => {
    /*
     * Google renders roughly 580px of title, which is about 60 characters at
     * the width of ordinary prose. Past that the tail is replaced by an
     * ellipsis, so anything load-bearing has to be before it.
     */
    expect(renderedTitle(route).length).toBeLessThanOrEqual(60);
  });

  it.each(ROUTES)('%s has a description in snippet range', (route) => {
    /*
     * Under ~110 and Google tends to write its own from the page instead; over
     * ~160 and the end is cut. Neither is fatal, both waste a sentence somebody
     * wrote on purpose.
     */
    const { length } = PAGE_SEO[route].description;
    expect(length).toBeGreaterThanOrEqual(110);
    expect(length).toBeLessThanOrEqual(160);
  });

  it('never repeats a title or a description across routes', () => {
    const titles = ROUTES.map((route) => PAGE_SEO[route].title);
    const descriptions = ROUTES.map((route) => PAGE_SEO[route].description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('names the property in the home title, since that one stands alone', () => {
    expect(PAGE_SEO['/'].title).toContain(SITE.name);
  });
});

describe('share cards', () => {
  it('has one for every route', () => {
    expect(Object.keys(OG_CARDS).sort()).toEqual([...ROUTES].sort());
  });

  it('uses a different picture on every route', () => {
    const sources = ROUTES.map((route) => OG_CARDS[route].source);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it.each(ROUTES)('%s names a source photograph that exists', (route) => {
    expect(existsSync(underPublic(OG_CARDS[route].source))).toBe(true);
  });

  /*
   * The generated card, not the source. `scripts/build-og-images.mjs --check`
   * also asserts this and asserts the pixel size, which this cannot do without
   * pulling sharp into the test run. Both gates are cheap; the build runs the
   * thorough one.
   */
  it.each(ROUTES)('%s names a generated card that exists', (route) => {
    expect(existsSync(underPublic(OG_CARDS[route].url))).toBe(true);
  });

  it.each(ROUTES)('%s has alt text that is not the filename', (route) => {
    const { alt } = OG_CARDS[route];
    expect(alt.length).toBeGreaterThan(40);
    expect(alt).not.toMatch(/photo-\d|\.jpe?g/);
  });

  it('states the size on every card, so an unfurler need not fetch it', () => {
    for (const route of ROUTES) {
      const images = pageMetadata({ path: route, ...PAGE_SEO[route] }).openGraph?.images;
      expect(images).toEqual([
        {
          url: OG_CARDS[route].url,
          width: OG_WIDTH,
          height: OG_HEIGHT,
          alt: OG_CARDS[route].alt,
        },
      ]);
    }
  });
});

describe('per-route metadata', () => {
  it.each(ROUTES)('%s canonicalises to its own bare path', (route) => {
    /*
     * Bare path, no query. This is what makes `/stay?houses=copy` fold back
     * into `/stay` instead of competing with it while that switch is still on
     * the page.
     */
    expect(pageMetadata({ path: route, ...PAGE_SEO[route] }).alternates?.canonical).toBe(route);
  });

  it('asks for the large twitter card, having a photograph to put in it', () => {
    const meta = pageMetadata({ path: '/', ...PAGE_SEO['/'] });
    expect(read<{ card?: string }>(meta.twitter).card).toBe('summary_large_image');
  });
});

describe('the home graph', () => {
  const graph = homeJsonLd();
  const nodes = read<Record<string, unknown>[]>(graph['@graph']);
  const farm = nodes.find((node) => node['@type'] === 'LodgingBusiness')!;
  const site = nodes.find((node) => node['@type'] === 'WebSite')!;

  it('carries exactly one business and one website', () => {
    expect(nodes).toHaveLength(2);
    expect(farm).toBeDefined();
    expect(site).toBeDefined();
  });

  it('hangs the website off the business by @id, not by repeating it', () => {
    expect(site.publisher).toEqual({ '@id': farm['@id'] });
  });

  it('contains both houses, in order', () => {
    const places = read<Record<string, unknown>[]>(farm.containsPlace);
    expect(places.map((place) => place.name)).toEqual(
      HOUSE_ORDER.map((id) => HOUSES[id].name),
    );
  });

  /*
   * Every URL in the graph is either ours, or one of the three kinds of URL
   * that are deliberately somebody else's: the schema.org vocabulary that
   * `@context` names, the Airbnb listings in `sameAs`, and the Google Maps pin
   * in `hasMap`. Anything else is a relative path that escaped, or a leftover
   * from another domain.
   */
  it('points only at this origin, the two listings and the map pin', () => {
    const foreign = [...everyUrl(graph)].filter(
      (url) =>
        !url.startsWith(SITE.url) &&
        !url.startsWith('https://schema.org') &&
        !url.startsWith('https://www.airbnb.co.in/') &&
        !url.startsWith('https://www.google.com/maps/'),
    );
    expect(foreign).toEqual([]);
  });

  /*
   * Caught in review: the accommodation ids were built by appending
   * `#accommodation` to a href that already ended in `#tank-house`, producing
   * `.../stay#tank-house#accommodation`. A URI has at most one fragment, and
   * `@id` is precisely the field a crawler reconciles nodes on, so a malformed
   * one is the difference between two houses and two unidentifiable things.
   */
  it('gives every node an @id with at most one fragment', () => {
    const ids = nodesDeep(graph)
      .map((node) => node['@id'])
      .filter((id): id is string => typeof id === 'string');

    expect(ids.length).toBeGreaterThan(3);
    for (const id of ids) {
      expect(id.split('#').length, `${id} has more than one fragment`).toBeLessThanOrEqual(2);
      expect(() => new URL(id)).not.toThrow();
    }
  });

  /*
   * Definitions only, meaning objects carrying an `@type`. A bare `{'@id': ...}`
   * is a reference and is supposed to repeat an id defined elsewhere: that is
   * how `publisher` points the website at the business without restating it.
   */
  it('defines each @id exactly once', () => {
    const ids = nodesDeep(graph)
      .filter((node) => typeof node['@type'] === 'string')
      .map((node) => node['@id'])
      .filter((id): id is string => typeof id === 'string');

    expect(ids.length).toBeGreaterThan(3);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points every reference at an id the graph defines', () => {
    const all = nodesDeep(graph);
    const defined = new Set(
      all.filter((n) => typeof n['@type'] === 'string').map((n) => n['@id']),
    );
    const references = all
      .filter((n) => n['@type'] === undefined && typeof n['@id'] === 'string')
      .map((n) => n['@id'] as string);

    expect(references.length).toBeGreaterThan(0);
    for (const reference of references) expect(defined).toContain(reference);
  });

  it('makes every one of its own URLs absolute', () => {
    const ours = [...everyUrl(graph)].filter((url) => url.startsWith(SITE.url));
    /* Sanity: the filter above must actually be matching something. */
    expect(ours.length).toBeGreaterThan(5);
    for (const url of ours) expect(() => new URL(url)).not.toThrow();
  });

  /*
   * THE PROVENANCE GATE. Prices live on Airbnb where they are the live ones,
   * and the rating this site used to carry was removed at the owner's request
   * on 2026-07-25. Neither may come back through the graph. If you are here
   * because this test failed, the question is not how to satisfy it: it is
   * where the number came from and who confirmed it.
   */
  it('states no price, no rating and no offer', () => {
    const keys = new Set(everyKey(graph));
    expect(keys).not.toContain('aggregateRating');
    expect(keys).not.toContain('priceRange');
    expect(keys).not.toContain('offers');
    expect(keys).not.toContain('review');
    expect(keys).not.toContain('starRating');
  });

  /*
   * The tank house has a `Pool: Infinity pool` fact row and the word "infinity"
   * appears nowhere on its listing; the photographs show a shallow lined basin.
   * A fact row a reader can weigh is one thing. See the NEEDED-INFO.md notes.
   */
  it('does not assert the unverified pool as an amenity', () => {
    expect(JSON.stringify(graph)).not.toMatch(/infinity/i);
    expect(Object.keys(AMENITY_BY_LABEL)).not.toContain('Pool');
  });

  it('every amenity traces to a fact row on that house', () => {
    const places = read<Record<string, unknown>[]>(farm.containsPlace);

    places.forEach((place, index) => {
      const house = HOUSES[HOUSE_ORDER[index]];
      const amenities = read<{ name: string }[]>(place.amenityFeature ?? []);
      expect(amenities.length).toBeGreaterThan(0);

      /*
       * What this house is entitled to claim: the mapped name of every fact row
       * it actually carries. An amenity outside this set is one asserted about
       * a house whose facts do not mention it, which is the mistake worth
       * catching -- most likely a row deleted from `houses.ts` while the
       * amenity map kept translating it.
       */
      const allowed = new Set(
        house.facts.flatMap((fact) =>
          AMENITY_BY_LABEL[fact.label] ? [AMENITY_BY_LABEL[fact.label]] : [],
        ),
      );

      expect(amenities.map((amenity) => amenity.name).sort()).toEqual([...allowed].sort());
    });
  });

  it('maps no amenity label that neither house carries', () => {
    const carried = new Set(
      HOUSE_ORDER.flatMap((id) => HOUSES[id].facts.map((fact) => fact.label)),
    );
    const orphaned = Object.keys(AMENITY_BY_LABEL).filter((label) => !carried.has(label));
    expect(orphaned).toEqual([]);
  });

  /*
   * The numbers in `HOUSE_NUMBERS` are restated from prose. These assertions
   * are what stops the prose being rewritten without the numbers following.
   */
  it('agrees with the prose it restates', () => {
    expect(HOUSES['tank-house'].facts.find((f) => f.label === 'Size')?.value).toMatch(
      /^One bedroom, one bathroom/,
    );
    expect(HOUSES['tank-house'].facts.find((f) => f.label === 'Sleeps')?.value).toMatch(/\b4\b/);
    expect(HOUSES['tree-house'].facts.find((f) => f.label === 'Size')?.value).toMatch(
      /^One bedroom, one bed, one bathroom/,
    );
  });

  it('gives the tree house no occupancy, its listing not saying', () => {
    const places = read<Record<string, unknown>[]>(farm.containsPlace);
    const treeHouse = places[HOUSE_ORDER.indexOf('tree-house')];
    expect(treeHouse.occupancy).toBeUndefined();
  });
});

describe('the FAQ graph', () => {
  it('carries every question the page shows, and no extras', () => {
    const page = faqJsonLd();
    const questions = read<{ name: string }[]>(page.mainEntity);
    expect(questions.map((q) => q.name)).toEqual(faqs.map((faq) => faq.q));
  });

  it('answers every one of them', () => {
    const questions = read<{ acceptedAnswer: { text: string } }[]>(faqJsonLd().mainEntity);
    for (const question of questions) {
      expect(question.acceptedAnswer.text.length).toBeGreaterThan(0);
    }
  });
});

describe('breadcrumbs', () => {
  it('gives the home page none, it being the root', () => {
    expect(breadcrumbJsonLd('/')).toBeNull();
  });

  it.each(ROUTES.filter((route) => route !== '/'))('%s is Home then itself', (route) => {
    const crumb = breadcrumbJsonLd(route)!;
    const items = read<{ position: number; name: string; item: string }[]>(crumb.itemListElement);

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ position: 1, name: 'Home', item: SITE.url });
    /* The label is the nav's, so the crumb and the nav link cannot disagree. */
    expect(items[1]).toMatchObject({
      position: 2,
      name: NAV.find((entry) => entry.href === route)!.label,
      item: `${SITE.url}${route}`,
    });
  });
});
