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
 * IMAGES, AND WHY ONLY ONE ROUTE HAS THEM
 *
 * `/farm` is the only route that renders photographs, so it is the only route
 * that lists any. An image sitemap is a claim that these pictures are on this
 * page, and Google treats it that way; padding the other four with the share
 * cards from `content/og` would be listing images that are in the `<head>` and
 * nowhere in the document. Those are already declared as `og:image` and do not
 * want indexing as page content besides.
 *
 * The panoramas are also left out, deliberately. Every file under
 * `public/panoramas` is generated placeholder art, and an equirectangular
 * projection is unreadable as a picture anyway: a crawler that indexed one
 * would be offering searchers a smeared band of sky. Revisit when the real
 * photography lands.
 */

import type { MetadataRoute } from 'next';

import { ROUTES } from '@/content/nav';
import { FARM_PHOTOS } from '@/content/photos';
import { SITE } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const farmImages = FARM_PHOTOS.map((photo) => `${SITE.url}${photo.src}`);

  return ROUTES.map((route) => ({
    url: route === '/' ? SITE.url : `${SITE.url}${route}`,
    changeFrequency: 'yearly',
    priority: route === '/' ? 1 : route === '/stay' ? 0.9 : 0.7,
    ...(route === '/farm' ? { images: farmImages } : {}),
  }));
}
