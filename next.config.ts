import { existsSync } from 'node:fs'
import path from 'node:path'
import type { NextConfig } from 'next'

/**
 * The home hero shows a 3D cake when public/models/cake.glb exists, and a
 * photograph when it does not. The check happens here, once, at build time:
 * a page that is re-rendered on the server later (after an admin edit) has no
 * access to the public folder, so it could not look for the file itself.
 */
const hasCakeModel = existsSync(path.join(process.cwd(), 'public', 'models', 'cake.glb'))

const immutable = [
  { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,

  env: {
    NEXT_PUBLIC_CAKE_MODEL: hasCakeModel ? '1' : '',
  },

  // Every photograph on this site is served from public/img/ as a pre-generated
  // AVIF / WebP / JPEG set built by scripts/build-images.mjs, delivered through a
  // native <picture>. Next's image optimizer is deliberately not in the path:
  // it would re-encode work that is already done, and it cannot art-direct across
  // the many different aspect ratios in the source set.
  images: {
    unoptimized: true,
  },

  async redirects() {
    return [
      // The photo gallery used to live at /menu. Links from Instagram and from
      // Google still point there.
      { source: '/menu', destination: '/gallery', permanent: true },
    ]
  },

  async headers() {
    return [
      { source: '/fonts/:path*', headers: immutable },
      { source: '/img/:path*', headers: immutable },
      // The model is replaced by overwriting the file, so it must not be cached
      // forever the way fingerprinted assets are.
      {
        source: '/models/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
    ]
  },
}

export default nextConfig
