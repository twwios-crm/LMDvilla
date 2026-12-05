import { Suspense } from 'react';
import { Locale } from '@/components/views/Pickers';
export const metadata = { title: 'Currency and language', robots: { index: false } };
export default function Page() { return <Suspense><Locale /></Suspense>; }
