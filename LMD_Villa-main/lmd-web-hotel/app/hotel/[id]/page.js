import { notFound } from 'next/navigation';
import { serverGet, serverLoad } from '@/lib/server';
import HotelLoader from '@/components/HotelLoader';
import { cleanText, placeLine, titlePlace } from '@/lib/format';
import Hotel from '@/components/views/Hotel';

export async function generateMetadata({ params }) {
  const h = await serverGet(`/hotels/${params.id}`);
  if (!h) return { title: 'Hotel' };
  const where = placeLine(cleanText(h.area), titlePlace(h.city)) || cleanText(h.address) || 'India';
  const title = `${h.name}, ${where} | Last Minute Deal Tonight`;
  const description = `${h.stars ? h.stars + ' star ' : ''}${(cleanText(h.type) || 'hotel').toLowerCase()} in ${where}${h.rating ? `, rated ${h.rating}` : ''}. Book tonight with true last minute prices, free cancellation on many rooms and check-in guaranteed.`;
  return { title: { absolute: title }, description, alternates: { canonical: `/hotel/${params.id}` }, openGraph: { title, description, images: h.photos?.filter(Boolean).slice(0, 1) } };
}
export default async function Page({ params }) {
  const r = await serverLoad(`/hotels/${params.id}`); if (r.status === 404) notFound(); if (!r.data) return <HotelLoader id={params.id} view="hotel" />; const h = r.data;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Hotel', name: h.name, address: { '@type': 'PostalAddress', streetAddress: cleanText(h.address) || undefined, addressLocality: titlePlace(h.city) || undefined, addressCountry: cleanText(h.country) || undefined }, geo: h.lat ? { '@type': 'GeoCoordinates', latitude: h.lat, longitude: h.lng } : undefined, starRating: h.stars ? { '@type': 'Rating', ratingValue: h.stars } : undefined, image: h.photos?.filter(Boolean), checkinTime: h.checkIn, checkoutTime: h.checkOut, amenityFeature: (h.facilities || []).map(f => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })), aggregateRating: h.rating ? { '@type': 'AggregateRating', ratingValue: h.rating, bestRating: 10, reviewCount: h.reviewCount } : undefined },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: '/' }, { '@type': 'ListItem', position: 2, name: `Hotels in ${h.city}`, item: `/hotels/${String(titlePlace(h.city) || 'india').toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }, { '@type': 'ListItem', position: 3, name: h.name }] },
      h.faqs?.length ? { '@type': 'FAQPage', mainEntity: h.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null].filter(Boolean)
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><Hotel h={h} /></>;
}
