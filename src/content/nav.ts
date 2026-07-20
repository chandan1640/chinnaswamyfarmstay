/**
 * The five routes, in order, with the labels the original nav used.
 *
 * KEEP THIS FILE TINY. The nav renders on every route, the sitemap and the 404
 * both read it, and a module that also held prose would drag every word of the
 * site into all three. It imports one type and nothing else, and it must stay
 * that way: no copy, no facts, no imports from `manifest` or `houses`.
 *
 * The original had six entries. `/gallery` is gone: the 360 tour on `/farm`
 * replaces it entirely, and a photo grid alongside a walkable panorama is two
 * answers to the same question.
 */

import type { NavItem } from '@/content/types';

export const NAV: readonly NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/farm', label: 'The Farm' },
  { href: '/stay', label: 'Stay' },
  { href: '/story', label: 'Story' },
  { href: '/visit', label: 'Visit' },
] as const;

/**
 * Every route, for the sitemap and for the "here is what does exist" list on
 * the 404 page. Derived, so a route can never be in the nav and out of the
 * sitemap.
 */
export const ROUTES: readonly NavItem['href'][] = NAV.map((item) => item.href);
