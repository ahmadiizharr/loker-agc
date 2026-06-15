/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  images: { unoptimized: true },
  experimental: { serverComponentsExternalPackages: ['better-sqlite3'] },
  async headers() {
    return [
      { source: '/sitemap:path*', headers: [{ key: 'Content-Type', value: 'application/xml' }] },
    ];
  },
};
module.exports = nextConfig;
