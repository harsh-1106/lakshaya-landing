import type { NextConfig } from 'next';

// lakshya-backend (Node.js, /api/v1). The site proxies /api to it so the browser talks to one
// origin (needed for the login refresh cookie). In production set BACKEND_URL, or
// NEXT_PUBLIC_API_URL to call the API directly.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pages use the History API style URLs of the old site; no trailing slashes.
  trailingSlash: false,
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` },
    ];
  },
};

export default nextConfig;
