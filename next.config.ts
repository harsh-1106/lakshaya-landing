import type { NextConfig } from 'next';

// Lakshya-backend (FastAPI). In development the site proxies /api and /docs to it so the
// browser talks to one origin. In production set BACKEND_URL (server) or NEXT_PUBLIC_API_URL.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pages use the History API style URLs of the old site; no trailing slashes.
  trailingSlash: false,
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` },
      { source: '/docs', destination: `${BACKEND_URL}/docs` },
      { source: '/openapi.json', destination: `${BACKEND_URL}/openapi.json` },
    ];
  },
};

export default nextConfig;
