import { Trip } from '@/components/views/Community';
export const metadata = { title: 'Trip', robots: { index: false } };
export default function Page({ params }) { return <Trip id={params.id} />; }
