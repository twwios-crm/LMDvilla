// Templates 2, 3 and 5 share this address:
//   area      /hotels/pune/koregaon-park
//   need      /hotels/pune/couple-friendly  (pet-friendly, family, pool, hourly, 5-star, villas, resorts, budget)
//   time      /hotels/pune/tonight, /hotels/pune/this-weekend
// The back end decides which one from the slug. Unknown slugs return 404.
import { serverGet } from '@/lib/server';
import { seoMeta, seoRender } from '@/components/views/seoRender';
export const revalidate = 21600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
const load = p => serverGet('/seo/page', { city: p.city, slug: p.slug }, revalidate);
export async function generateMetadata({ params }) { return seoMeta(await load(params)); }
export default async function Page({ params }) { return seoRender(await load(params)); }
