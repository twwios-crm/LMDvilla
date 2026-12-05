import { Suspense } from 'react';
import { Complete } from '@/components/views/Booking';
export const metadata = { title: 'Confirming your booking', robots: { index: false } };
export default function Page() { return <Suspense><Complete /></Suspense>; }
