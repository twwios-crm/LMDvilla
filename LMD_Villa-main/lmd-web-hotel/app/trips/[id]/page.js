import { Manage } from '@/components/views/Booking';
export const metadata = { title: 'Manage booking', robots: { index: false } };
export default function Page({ params }) { return <Manage id={params.id} />; }
