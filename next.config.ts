/**
 * Next configuration.
 *
 * Deliberately empty.
 *
 * This file used to carry one rule: a one-year immutable `Cache-Control` header
 * on `/panoramas/:path*`, because the equirectangular spheres were served as
 * plain static files rather than through `next/image` (resizing a 2:1 panorama
 * to whatever width the viewport wanted broke the projection). The 360 tour is
 * gone and so are those files.
 *
 * Every picture on the site now goes through `next/image` from
 * `public/airbnb-photos/`, and the optimizer sets its own long-lived cache
 * headers on what it emits. Nothing left to configure.
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
