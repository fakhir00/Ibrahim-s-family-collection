/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The cropped logo PNG is served by app/api/logo/route.ts (the PNG bytes
  // live as base64 text in lib/logo-data.ts — a binary public/logo.png
  // cannot travel through the UTF-8 snapshot push). Serve it at the
  // conventional /logo.png URL so header/footer/admin can use <img src="/logo.png">.
  async rewrites() {
    return [{ source: '/logo.png', destination: '/api/logo' }];
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
};
module.exports = nextConfig;
