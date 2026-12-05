// Template 1: city page, e.g. /hotels/pune. Built on first visit, refreshed every 6 hours (ISR).
import { serverGet } from '@/lib/server';
import { seoMeta, seoRender } from '@/components/views/seoRender';
export const revalidate = 21600;
export const dynamicParams = true;
export async function generateStaticParams() { const cs = await serverGet('/seo/cities'); return (cs || []).slice(0, 50).map(c => ({ city: c.slug })); }
const load = p => serverGet('/seo/page', { city: p.city, slug: p.slug, place: p.place }, revalidate);
export async function generateMetadata({ params }) { return seoMeta(await load(params)); }
export default async function Page({ params }) { return seoRender(await load(params)); }
