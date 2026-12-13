const fs = require('fs');
const path = require('path');

// Sitewide indexing switch: the single source of truth is SITE_INDEXABLE
// in lib/seo.ts (owner order 2026-12-13 — no indexing until he says so).
// This config cannot import TypeScript, so it reads the flag's literal
// value from that file; flipping the flag there is the only change needed
// to restore indexing everywhere, including this header. If the flag
// cannot be read, default to noindex (the owner's current order).
function siteIndexable() {
  try {
    const seo = fs.readFileSync(path.join(__dirname, 'lib', 'seo.ts'), 'utf8');
    const match = seo.match(/export const SITE_INDEXABLE\s*=\s*(true|false)/);
    return match ? match[1] === 'true' : false;
  } catch {
    return false;
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // While SITE_INDEXABLE is false, every response (HTML and non-HTML
  // alike) carries X-Robots-Tag: noindex, nofollow. When the flag flips
  // to true this header disappears.
  async headers() {
    if (siteIndexable()) return [];
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  // The cropped logo PNG is served by app/api/logo/route.ts (the PNG bytes
  // live as base64 text in lib/logo-data.ts — a binary public/logo.png
  // cannot travel through the UTF-8 snapshot push). Serve it at the
  // conventional /logo.png URL so header/footer/admin can use <img src="/logo.png">.
  // Same pattern for the favicon and Apple touch icon (base64 in
  // lib/favicon-data.ts, served by app/api/favicon and
  // app/api/apple-touch-icon): browsers request /favicon.ico automatically.
  async rewrites() {
    return [
      { source: '/logo.png', destination: '/api/logo' },
      { source: '/favicon.ico', destination: '/api/favicon' },
      { source: '/apple-touch-icon.png', destination: '/api/apple-touch-icon' },
    ];
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
};
module.exports = nextConfig;
