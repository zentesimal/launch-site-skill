import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }]
  },
  // Shows every Sanity fetch with its cache status in the dev terminal.
  logging: { fetches: { fullUrl: true } }
}

export default nextConfig
