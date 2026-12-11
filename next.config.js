/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
