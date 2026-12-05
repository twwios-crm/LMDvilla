import { Policy } from '@/components/views/Info';
export function generateStaticParams() { return ['terms', 'privacy', 'cancellation'].map(slug => ({ slug })); }
export function generateMetadata({ params }) { return { title: { terms: 'Terms of Use', privacy: 'Privacy Policy', cancellation: 'Cancellation and Refunds' }[params.slug] || 'Policies' }; }
export default function Page({ params }) { return <Policy slug={params.slug} />; }
