export default function robots() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://lastminutessdeal.com';
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/checkout', '/trips', '/account', '/calendar', '/guests', '/locale', '/confirmed', '/api/', '/auth-api/', '/moments', '/newtrip', '/saved', '/profile', '/verify', '/oauth-callback'] }], sitemap: `${site}/sitemap/0.xml` };
}
