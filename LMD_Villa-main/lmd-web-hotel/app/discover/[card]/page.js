// Travel card page: suggested destinations for a home page card, then live stays (developer handover 02, 03).
import { Suspense } from 'react';
import Discover from '@/components/views/Discover';
import { findCard } from '@/lib/discovery';
export function generateMetadata({ params }) {
  const f = findCard(params.card);
  const t = f ? f.card.title : 'Travel ideas';
  // Kept out of Google until the destination data is live (the page depends on the guest's location).
  return { title: `${t}: places to go and last minute stays`, description: `${t}: destinations near you and live last minute stays for your dates.`, robots: { index: false, follow: true } };
}
// Suspense: the view reads ?dest / ?lat / ?lng from the URL (useSearchParams).
export default function Page({ params }) { return <Suspense fallback={null}><Discover card={params.card} /></Suspense>; }
