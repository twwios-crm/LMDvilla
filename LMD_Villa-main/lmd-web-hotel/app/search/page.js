import { Suspense } from 'react';
import Search from '@/components/views/Search';
export const metadata = { title: 'Last Minute Hotel Deals Tonight', description: 'Live last minute stays with filters for free cancellation, pay at hotel, couple friendly and more.' };
import Loading from './loading';
export default function Page() { return <Suspense fallback={<Loading />}><Search /></Suspense>; }
