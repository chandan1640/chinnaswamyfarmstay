/**
 * robots.txt.
 *
 * Everything is crawlable. There is no private area, no search results page and
 * no faceted URL space on this site: five routes, all of them worth indexing. A
 * farm stay that cannot be found in a search may as well not have a site, which
 * is the whole reason this rebuild moved to server rendering.
 *
 * `/airbnb-photos/` is deliberately NOT disallowed. Those are the site's only
 * pictures, a crawler fetching one is a crawler that might show it, and the
 * `/farm` sitemap entry offers all 26 of them to Google Images by name.
 *
 * The sitemap URL has to be absolute per the robots.txt spec, so it is built
 * from `SITE.url` like every other absolute URL on the site. Get that origin
 * wrong and the sitemap is simply never found, which is why its shape is
 * asserted in `lib/seo/jsonld.test.ts` rather than trusted.
 *
 * `host` is a Yandex extension rather than part of the spec. It is harmless to
 * the crawlers that ignore it and names the canonical host to the one that
 * does, which is worth a line given the apex redirects to `www`.
 */

import type { MetadataRoute } from 'next';

import { SITE } from '@/content/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
