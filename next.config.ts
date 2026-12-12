import type { NextConfig } from 'next';

// Front-end-only static site: every invitation is pre-rendered at build time
// and served from `out/` by any static host. No server runtime is required.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  allowedDevOrigins: ['192.168.1.37'],
};

export default nextConfig;
