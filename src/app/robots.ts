/**
 * robots.txt.
 *
 * Everything is crawlable. There is no private area, no search results page and
 * no faceted URL space on this site: five routes, all of them worth indexing. A
 * farm stay that cannot be found in a search may as well not have a site, which
 * is the whole reason this rebuild moved to server rendering.
 *
 * `/panoramas/` is deliberately NOT disallowed. The equirectangular images are
 * the site's only pictures, and a crawler fetching one is a crawler that might
 * show it. They are served with a one-year immutable cache header (see
 * `next.config.ts`), so the bandwidth cost of being crawled is paid once.
 *
 * The sitemap URL has to be absolute per the robots.txt spec, so it is built
 * from `SITE.url` like every other absolute URL on the site. Get that origin
 * wrong and the sitemap is simply never found, which is why its shape is
 * asserted in `lib/seo/jsonld.test.ts` rather than trusted.
 *
 * `host` is a Yandex extension rather than part of the spec. It is harmless to
 * the crawlers that ignore it and states the canonical host to the one that
 * does, which is worth a line given `www` is expected to redirect here.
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
