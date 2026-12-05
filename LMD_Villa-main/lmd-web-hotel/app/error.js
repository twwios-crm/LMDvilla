'use client';
// Shown when a page could not load in time (for example the back end is slow). Errors are not cached, so the next visit tries again.
import { startTransition } from 'react';
import { useRouter } from 'next/navigation';

export default function Error({ reset }) {
  const router = useRouter();
  const retry = () => startTransition(() => { router.refresh(); reset(); });

  return (
    <div style={{ padding: '64px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 22 }}>This page is taking longer than usual</h1>
      <p className="meta" style={{ marginTop: 8 }}>Please try again in a moment.</p>
      <button type="button" className="btn" style={{ marginTop: 18 }} onClick={retry}>Try again</button>
    </div>
  );
}
