/** @type {import('next').NextConfig} */
// BACKEND_URL = your existing back end, e.g. https://api.lastminutessdeal.com
// The website calls /api/*, which is proxied to BACKEND_URL/lmd/api/v1/app/* (the app module), so no CORS is needed.
const OLD = [ // old lastminutessdeal.com URLs -> new pages (301, keeps Google ranking)
  ['/goa', '/hotels/goa'], ['/pune', '/hotels/pune'], ['/mumbai', '/hotels/mumbai'], ['/lonavala', '/hotels/lonavala'],
  ['/hotels', '/search?type=hotel'], ['/villas', '/search?type=villa'], ['/resort', '/search?type=resort'], ['/resorts', '/search?type=resort'],
  ['/camping', '/search?type=camping'], ['/luxury-villas', '/search?type=luxury-villa'], ['/homestays', '/search?type=bnb'], ['/stays/homestays', '/stays/bnb'], ['/hotels/:city/homestays', '/hotels/:city'],
  ['/about-us', '/about'], ['/help-center', '/help'], ['/contact-us', '/contact'], ['/booking-guide', '/guide'],
  ['/terms-of-service', '/policy/terms'], ['/terms', '/policy/terms'], ['/privacy-policy', '/policy/privacy'], ['/privacy', '/policy/privacy'],
  ['/cancellation-policy', '/policy/cancellation'], ['/refund-policy', '/policy/cancellation'],
  ['/my-bookings', '/trips'], ['/bookings', '/trips'], ['/wishlist', '/saved']
];
module.exports = {
  reactStrictMode: true,
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  async rewrites() {
  // Google looks for /sitemap.xml first; the real sitemap files are /sitemap/0.xml, /sitemap/1.xml ...
  const sitemap = { source: '/sitemap.xml', destination: '/sitemap/0.xml' };
  if (!process.env.BACKEND_URL) return [sitemap];

  const backend = process.env.BACKEND_URL.replace(/\/$/, '');

  return [
    sitemap,

    // New travel discovery and universal search routes live at the back end root (/api/discovery, /api/universal),
    // not under /lmd/api/v1/app. They must stay ABOVE the general /api rule: the first matching rewrite wins.
    { source: '/api/discovery/:path*', destination: `${backend}/api/discovery/:path*` },
    { source: '/api/universal/:path*', destination: `${backend}/api/universal/:path*` },

    // Existing hotel, search, booking and payment APIs
    {
      source: '/api/:path*',
      destination: `${backend}/lmd/api/v1/app/:path*`
    },

    // Authentication APIs from the old website
    {
      source: '/auth-api/:path*',
      destination: `${backend}/lmd/api/v1/:path*`
    }
  ];
},
  async redirects() {
    return [
      { source: '/login', destination: '/signin', permanent: true },
      { source: '/register', destination: '/signup', permanent: true },
      { source: '/forgot', destination: '/forgot-password', permanent: true },
      ...OLD.map(([source, destination]) => ({ source, destination, permanent: true })),
      { source: '/partner-login', destination: process.env.NEXT_PUBLIC_PARTNER_URL || 'https://admin.lastminutessdeal.com/login', permanent: false }
    ];
  }
};
