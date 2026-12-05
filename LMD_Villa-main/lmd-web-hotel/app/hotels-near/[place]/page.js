// Template 4: hotels near a place, e.g. /hotels-near/pune-railway-station, /hotels-near/mumbai-airport.
// Places (stations, airports, hospitals, landmarks) are found automatically from OpenStreetMap for every city.
import { serverGet } from '@/lib/server';
import { seoMeta, seoRender } from '@/components/views/seoRender';
export const revalidate = 21600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
const load = p => serverGet('/seo/page', { place: p.place }, revalidate);
export async function generateMetadata({ params }) { return seoMeta(await load(params)); }
export default async function Page({ params }) { return seoRender(await load(params)); }
