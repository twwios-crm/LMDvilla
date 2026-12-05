// Template 1: city page, e.g. /hotels/pune. Built on first visit, refreshed every 6 hours (ISR).
import { seoLoad, seoMeta, seoRender } from '@/components/views/seoRender';
export const revalidate = 21600;
export const dynamicParams = true;
// Built on first visit, not at deploy: a slow back end during the build would fail it or save city pages as 404.
export async function generateStaticParams() { return []; }
const load = p => seoLoad({ city: p.city, slug: p.slug, place: p.place }, revalidate);
export async function generateMetadata({ params }) { return seoMeta(await load(params)); }
export default async function Page({ params }) { return seoRender(await load(params)); }
