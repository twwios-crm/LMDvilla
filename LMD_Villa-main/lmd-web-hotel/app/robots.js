import { CONFIG } from '@/lib/config';
export default function robots() {
  const site = CONFIG.SITE_URL;
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/checkout', '/trips', '/account', '/calendar', '/guests', '/locale', '/confirmed', '/api/', '/auth-api/', '/moments', '/newtrip', '/saved', '/profile', '/verify', '/oauth-callback'] }], sitemap: `${site}/sitemap/0.xml` };
}
