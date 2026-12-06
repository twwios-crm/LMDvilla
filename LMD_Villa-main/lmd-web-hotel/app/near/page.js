import Near from '@/components/views/Near';
// Approved keywords: last minute hotel deals tonight near me, hotels near me right now, hotel availability tonight near me.
// The page uses the guest's real location, so these near-me claims are true.
export const metadata = { title: { absolute: 'Last Minute Hotel Deals Tonight Near Me | Last Minutes Deal' }, description: 'Hotels near me right now, closest first: see hotel availability tonight near you, with live last minute prices across India. Check-in guaranteed.', alternates: { canonical: '/near' } };
export default function Page() { return <Near />; }
