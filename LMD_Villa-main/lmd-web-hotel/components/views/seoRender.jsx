// Shared by the SEO page routes: metadata and page body from GET /api/seo/page data.
import { notFound } from 'next/navigation';
import { seoCopy, seoLd } from '@/lib/seo';
import SeoPage from '@/components/views/SeoPage';
import { CONFIG } from '@/lib/config';
export function seoMeta(d) {
  if (!d || !d.city) return { title: 'Hotels', robots: { index: false } };
  const c = seoCopy(d);
  const thin = (d.stats?.total || 0) < 3;   // keep near-empty pages out of Google until they have stays
  return { title: { absolute: c.title }, description: c.description, alternates: { canonical: c.canonical }, robots: thin ? { index: false, follow: true } : undefined, openGraph: { title: c.title, description: c.description, url: c.canonical, images: d.hotels?.map(h => h.photo).filter(Boolean).slice(0, 1) } };
}
export function seoRender(d) {
  if (!d || !d.city) notFound();
  const copy = seoCopy(d);
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seoLd(d, copy, CONFIG.SITE_URL)) }} /><SeoPage d={d} copy={copy} /></>;
}
