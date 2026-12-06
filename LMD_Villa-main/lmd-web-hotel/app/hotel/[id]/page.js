import { notFound } from 'next/navigation';
import { serverGet, serverLoad } from '@/lib/server';
import HotelLoader from '@/components/HotelLoader';
import { cleanText, placeLine, titlePlace } from '@/lib/format';
import Hotel from '@/components/views/Hotel';
import { CONFIG } from '@/lib/config';

// Hotel, resort or villa: used in the title and description so each page matches what it is.
// The name is checked too: the details API often sends type "Hotel" for villas.
const kindOf = h => { const t = `${cleanText(h.type)} ${h.kind || ''} ${h.name || ''}`.toLowerCase(); return t.includes('resort') ? 'Resort' : t.includes('villa') ? 'Villa' : t.includes('homestay') || t.includes('bnb') || t.includes('bed and breakfast') ? 'Homestay' : 'Hotel'; };

export async function generateMetadata({ params }) {
  const h = await serverGet(`/hotels/${params.id}`);
  if (!h) return { title: 'Hotel' };
  const where = placeLine(cleanText(h.area), titlePlace(h.city)) || cleanText(h.address) || 'India';
  // Unique per stay, from the real listing: name, area and city, type, stars, guest rating. No availability claims (prices load live on the page).
  const kind = kindOf(h), city = titlePlace(h.city);
  const reviews = Number(h.reviewCount) || 0;
  const title = `${h.name}, ${where} | Last Minute ${kind} Deals`;
  const description = `${h.name} is a ${h.stars ? h.stars + ' star ' : ''}${(kind !== 'Hotel' ? kind : cleanText(h.type) || kind).toLowerCase()} in ${where}${h.rating && reviews ? `, rated ${h.rating}/10 by ${reviews} guests` : ''}. See live last minute ${kind.toLowerCase()} deals${city ? ` in ${city}` : ''}, room photos, amenities and location, with instant confirmation.`;
  return { title: { absolute: title }, description, alternates: { canonical: `/hotel/${params.id}` }, openGraph: { title, description, images: h.photos?.filter(Boolean).slice(0, 1) } };
}
export default async function Page({ params }) {
  const r = await serverLoad(`/hotels/${params.id}`); if (r.status === 404) notFound(); if (!r.data) return <HotelLoader id={params.id} view="hotel" />; const h = r.data;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Hotel', name: h.name, address: { '@type': 'PostalAddress', streetAddress: cleanText(h.address) || undefined, addressLocality: titlePlace(h.city) || undefined, addressCountry: cleanText(h.country) || undefined }, geo: h.lat ? { '@type': 'GeoCoordinates', latitude: h.lat, longitude: h.lng } : undefined, starRating: h.stars ? { '@type': 'Rating', ratingValue: h.stars } : undefined, image: h.photos?.filter(Boolean), checkinTime: h.checkIn, checkoutTime: h.checkOut, amenityFeature: (h.facilities || []).map(f => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })), aggregateRating: h.rating && Number(h.reviewCount) > 0 ? { '@type': 'AggregateRating', ratingValue: h.rating, bestRating: 10, reviewCount: h.reviewCount } : undefined },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${CONFIG.SITE_URL}/` }, { '@type': 'ListItem', position: 2, name: `Hotels in ${h.city}`, item: `${CONFIG.SITE_URL}/hotels/${String(titlePlace(h.city) || 'india').toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }, { '@type': 'ListItem', position: 3, name: h.name }] },
      h.faqs?.length ? { '@type': 'FAQPage', mainEntity: h.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null].filter(Boolean)
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><Hotel h={h} /></>;
}
