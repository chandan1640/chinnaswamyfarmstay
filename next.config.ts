/**
 * Next configuration.
 *
 * One rule, and it exists because the panoramas do not go through `next/image`.
 *
 * WHY THEY DO NOT. An equirectangular panorama is only a panorama while it is
 * exactly 2:1. The image optimizer resizes to whatever width it thinks the
 * viewport needs and rounds; a 2048x1024 source coming back as 1920x961 is no
 * longer a sphere, and the seam and the poles go wrong in a way that looks like
 * a bug in the viewer rather than a bug in the pipeline. It also re-encodes
 * large sources at a quality tuned for photographs in an `<img>`, and every
 * transform is billed per image per size on most hosts. So these are plain
 * static files served straight out of `public/panoramas`.
 *
 * That means nothing is caching them for us, hence this header. The filenames
 * are stable and content-addressed by hand (`<node-id>/<phase>.webp`), so
 * `immutable` is the truthful answer: a given path's bytes never change. When
 * the real photographs replace the placeholders, the node ids stay the same and
 * the paths do not, so bust the cache by changing the file names, not by
 * weakening this header. There are only six nodes; it is a five-minute job.
 *
 * `max-age=31536000, immutable` tells the browser never to revalidate, which is
 * the difference between a repeat visitor re-downloading four megabytes of
 * spheres and re-downloading nothing.
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/panoramas/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
