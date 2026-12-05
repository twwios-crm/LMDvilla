import { OAuthCallback } from '@/components/views/Auth';

export const metadata = { title: 'Signing in with Google', robots: { index: false, follow: false } };

export default function Page() {
  return <OAuthCallback />;
}
