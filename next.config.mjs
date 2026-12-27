/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  trailingSlash: true,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  serverExternalPackages: ['@resvg/resvg-js', 'harfbuzzjs'],
  outputFileTracingIncludes: {
    '/[[...slug]]/page': ['./locales/**', './src/layout.html', './src/sprite.svg', './src/pages/**', './.build-id'],
    '/api/[fn]/route': ['./locales/**', './src/layout.html', './src/sprite.svg', './src/pages/**', './.build-id', './lib/fonts/**']
  },
  async redirects() {
    return [
      {
        source: '/app.apk',
        destination: 'https://github.com/dhruvboghani/jyotish/releases/download/android-latest/grahavani.apk',
        permanent: false
      },
      {
        source: '/:path((?!api/).*)',
        has: [{ type: 'host', value: 'grahavani-mu.vercel.app' }],
        destination: 'https://grahavanii.com/:path',
        permanent: true
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'grahavani.dhruvboghani.com' }],
        destination: 'https://grahavanii.com/:path*',
        permanent: true
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.grahavanii.com' }],
        destination: 'https://grahavanii.com/:path*',
        permanent: true
      },
      { source: '/methodology/', destination: '/en/methodology/', permanent: true },
      { source: '/about/', destination: '/en/about/', permanent: true },
      { source: '/editorial-policy/', destination: '/en/editorial-policy/', permanent: true },
      { source: '/contact/', destination: '/en/contact/', permanent: true },
      { source: '/:lang(gu|ta|te|kn)/:slug(methodology|about|editorial-policy|contact)/', destination: '/en/:slug/', permanent: true },
      { source: '/hi/', destination: '/', permanent: true },
      { source: '/hi/:path*/', destination: '/:path*/', permanent: true }
    ];
  },
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' }
        ]
      }
    ];
  }
};

export default nextConfig;
