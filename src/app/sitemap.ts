/**
 * The sitemap, generated from `ROUTES`.
 *
 * `content/nav` is the module that owns the order of the site and holds no
 * prose, so listing the routes from it means a route added to the nav appears
 * here without anybody remembering to, and importing it costs nothing. Hand
 * listing five URLs works exactly until the sixth.
 *
 * NO `lastModified`. Nothing in `content/` carries a date, so the only value
 * available is `new Date()` at build time, which tells a crawler that all five
 * pages changed on every deploy. That is worse than saying nothing: it trains
 * the crawler to ignore the field. Add real dates to the content types first.
 *
 * `priority` and `changeFrequency` are hints Google has said publicly that it
 * ignores. They are here for the crawlers that still read them, and set
 * honestly: the home page is the entry point, `/stay` is the page that matters
 * commercially, and none of it changes often.
 *
 * `SITE.url` is still the reserved `.example` placeholder domain, so every URL
 * in this file currently points somewhere that cannot resolve. That is the
 * intended failure mode: a sitemap of invented URLs on a plausible real domain
 * would be far worse than one that obviously has not been configured yet.
 */

import type { MetadataRoute } from 'next';

import { ROUTES } from '@/content/nav';
import { SITE } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: route === '/' ? SITE.url : `${SITE.url}${route}`,
    changeFrequency: 'yearly',
    priority: route === '/' ? 1 : route === '/stay' ? 0.9 : 0.7,
  }));
}
