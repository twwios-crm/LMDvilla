import { Community } from '@/components/views/Community';
export const metadata = { title: 'Join travel — trips near you', description: 'Find travel buddies, treks, rides and long weekend trips near you, or start your own and invite friends.', alternates: { canonical: '/community' } };
export default function Page({ searchParams }) { return <Community initialKind={searchParams?.kind || ''} />; }
