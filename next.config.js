// The resume repo (github.com/quiet-daemon/resume) rebuilds this PDF and publishes
// it to GitHub Pages on every push. Point at this exact file only: that repo also
// builds a private version that must not be published.
const RESUME_PDF_URL =
  'https://quiet-daemon.github.io/resume/krishnakishore.pdf';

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
    return [
      // Serve the generated sitemap at the conventional location.
      { source: '/sitemap.xml', destination: '/api/sitemap' },
      // Passed through instead of copied, so resume updates need no deploy here.
      { source: '/resume.pdf', destination: RESUME_PDF_URL }
    ];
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
