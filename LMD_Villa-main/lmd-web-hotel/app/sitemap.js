// Sitemaps, split in files of 40,000 URLs: /sitemap/0.xml (main pages and SEO pages), then more files as the site grows.
// SEO URLs come from GET /api/seo/sitemap (every city, need, time, area and "hotels near" page); hotels from GET /api/sitemap/hotels.
import { serverGet } from '@/lib/server';
import { STAY_SLUGS } from '@/lib/stays';
import { CONFIG } from '@/lib/config';
const SIZE = 40000;
const site = () => CONFIG.SITE_URL;
const NEAR = ['station', 'airport', 'metro', 'hospital', 'landmark', 'couple-friendly', 'pet-friendly', 'pool', 'hourly', '5-star', 'family', 'villas', 'best-price'];
// Keyword pages from the SEO team: listed even when the back end SEO sitemap is empty.
const KEYWORD = ['/hotels/mumbai', '/hotels/mumbai/budget', '/hotels/mumbai/resorts', '/hotels/mumbai/5-star', '/hotels/mumbai/tonight', '/hotels/pune', '/hotels/pune/resorts', '/hotels/pune/tonight'];
const MAIN = ['', ...KEYWORD, ...STAY_SLUGS.map(n => `/stays/${n}`), '/near', '/search', '/getaways', '/destinations', '/mission', '/about', '/help', '/contact', '/partner', '/guide', '/policy/terms', '/policy/privacy', '/policy/cancellation', ...NEAR.map(n => `/near/${n}`), '/community', ...['short', 'next', 'long', 'couple', 'solo', 'family', 'spiritual'].map(k => `/idea/${k}`)];
async function all() {
  const arr = x => (Array.isArray(x) ? x : []);
  const seo = arr(await serverGet('/seo/sitemap', {}, 86400));
  const hotels = (process.env.NEXT_PUBLIC_DEMO === 'true' ? [] : arr(await serverGet('/sitemap/hotels', {}, 86400))).map(id => `/hotel/${id}`);
  return [...MAIN.map(p => [p, 1, 'daily']), ...seo.filter(p => !KEYWORD.includes(p)).map(p => [p, p.split('/').length === 3 ? 0.9 : 0.8, 'daily']), ...hotels.map(p => [p, 0.6, 'daily'])];
}
export async function generateSitemaps() { const n = Math.max(1, Math.ceil((await all()).length / SIZE)); return Array.from({ length: n }, (_, id) => ({ id })); }
export default async function sitemap({ id }) {
  const now = new Date();
  return (await all()).slice(id * SIZE, (id + 1) * SIZE).map(([p, priority, changeFrequency]) => ({ url: site() + p, lastModified: now, changeFrequency, priority: p === '' ? 1 : priority }));
}
