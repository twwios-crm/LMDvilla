import { Confirmed } from '@/components/views/Booking';
export const metadata = { title: 'Booking confirmed', robots: { index: false } };
export default function Page({ params }) { return <Confirmed id={params.id} />; }
