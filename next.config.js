const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: false,
});

const isGithubPages = process.env.GITHUB_PAGES === 'true';
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self'",
  "connect-src 'self' https://search.google.com",
  "frame-src https://maps.google.com https://www.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  output: isGithubPages ? 'export' : undefined,
  basePath: isGithubPages ? '/KoskDugunSalonu' : '',
  trailingSlash: isGithubPages ? true : false,
  experimental: {
    outputFileTracingExcludes: { '*': ['.env*', '_originals/**'] },
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    unoptimized: isGithubPages ? true : false,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 320, 384, 512],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    if (isGithubPages) return [];
    return [
      {
        source: '/randevu',
        destination: '/iletisim',
        permanent: false,
      },
      {
        source: '/rezervasyon',
        destination: '/iletisim',
        permanent: false,
      },
      {
        source: '/booking',
        destination: '/iletisim',
        permanent: false,
      },
      {
        source: '/teklif',
        destination: '/iletisim',
        permanent: false,
      },
      {
        source: '/fiyat-teklifi',
        destination: '/iletisim',
        permanent: false,
      },
      {
        source: '/fiyatlar',
        destination: '/sss',
        permanent: false,
      },
      {
        source: '/galeri-modern',
        destination: '/galeri',
        permanent: false,
      },
    ];
  },
  async headers() {
    if (isGithubPages || process.env.NODE_ENV !== 'production') {
      return [];
    }
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy },
          ...(process.env.ENABLE_HSTS === 'true'
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]
            : []),
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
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

module.exports = (phase) => withBundleAnalyzer({
  ...nextConfig,
  // Keep hot-reload output separate from builds and bundle analysis.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
});
