'use client';
// Saved stays: hotels the guest hearted (kept in the browser), with live details from GET /api/hotels/:id.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { Topbar, Tabs, GridCard, Empty, Skeletons } from '@/components/ui';

export default function Saved() {
  const { s } = useStore(); const [items, setItems] = useState(null);
  useEffect(() => {
    if (!s.ready) return;
    Promise.all((s.favs || []).map(id => api.hotel(id).catch(() => null))).then(r => setItems(r.filter(Boolean)));
  }, [s.ready, (s.favs || []).join(','), s.currency]);
  return (<>
    <Topbar title="Saved stays" back="/trips" />
    {items === null ? <div style={{ padding: 16 }}><Skeletons n={2} w="100%" h={220} r={18} /></div>
      : !items.length ? <Empty title="No saved stays yet" body="Tap the heart on any stay to keep it here."><Link className="btn sm" href="/search" style={{ margin: '14px auto 0', width: 'fit-content' }}>Find stays</Link></Empty>
      : <div className="dgrid g3" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12, padding: 16 }}>{items.map(h => <GridCard key={h.hotelId} h={h} />)}</div>}
    <div style={{ flex: 1 }} />
    <Tabs />
  </>);
}
