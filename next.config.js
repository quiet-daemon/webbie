/** @type {import('next').NextConfig} */
module.exports = {
  poweredByHeader: false,
  // Its CommonJS build require()s the ESM-only `refractor`, which crashes the
  // article pages at runtime with ERR_REQUIRE_ESM unless it is bundled.
  transpilePackages: ['react-syntax-highlighter'],
  env: {
    // Canonical site URL used for Open Graph tags and the sitemap. Fixed here on
    // purpose, so a deployment URL set in the host's env can't override it.
    NEXT_PUBLIC_FRONT_END_DOMAIN: 'https://krishnakishore.co.in',
    // DEV.to username used for profile links.
    NEXT_PUBLIC_DEV_TO_USERNAME:
      process.env.NEXT_PUBLIC_DEV_TO_USERNAME
  },
  async rewrites() {
    // Serve the generated sitemap at the conventional location.
    return [{ source: '/sitemap.xml', destination: '/api/sitemap' }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ]
      }
    ];
  }
};
