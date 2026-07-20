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
 * The sitemap URL has to be absolute per the robots.txt spec, which is the
 * second reason `SITE.url` needs the owner's confirmation before launch: get it
 * wrong here and the sitemap is simply never found.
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
