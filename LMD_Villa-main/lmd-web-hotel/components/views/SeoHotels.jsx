'use client';
// Hotel list on SEO pages. Google gets the server-rendered list; visitors then get live prices in their own currency and dates.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { ListCard, Chip } from '@/components/ui';

const QUICK = [['', 'All'], ['free', 'Free cancellation'], ['pah', 'Pay at hotel'], ['couple', 'Couple friendly'], ['r4', '8+ rating']];

export default function SeoHotels({ initial, centre, radiusKm = 15, query = {}, searchHref, total }) {
  const { s } = useStore();
  const [items, setItems] = useState(initial);
  const [f, setF] = useState('');
  const [sort, setSort] = useState(query.sort || 'rating');
  useEffect(() => {
    if (!s.ready) return;
    const filters = [query.filters, f].filter(Boolean).join(',');
    api.search({ lat: centre.lat, lng: centre.lng, radiusKm, sort, type: query.type || 'all', filters }).then(r => r?.items && setItems(r.items.slice(0, 24))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.ready, s.currency, s.dates.checkin, s.dates.checkout, f, sort]);
  return (
    <section className="sec" id="stays">
      <div className="hd" style={{ flexWrap: 'wrap', gap: 8 }}><h2 className="h2">Stays with rooms now</h2>
        <div className="meta" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>Sort {[['rating', 'Top rated'], ['price', 'Lowest price'], ['distance', 'Nearest']].map(([k, l]) => <Chip key={k} on={sort === k} onClick={() => setSort(k)} style={{ padding: '5px 10px', fontSize: 12 }}>{l}</Chip>)}</div></div>
      <div className="chips" style={{ padding: '0 16px 12px' }}>{QUICK.map(([k, l]) => <Chip key={l} on={f === k} onClick={() => setF(k)}>{l}</Chip>)}</div>
      <div className="results seo-list" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '0 16px' }}>
        {items.map(h => <ListCard key={h.hotelId} h={h} />)}
        {!items.length && <div className="meta full" style={{ padding: 20, textAlign: 'center' }}>No stays match right now. Try All.</div>}
      </div>
      <div style={{ padding: '16px 16px 0', display: 'flex', justifyContent: 'center' }}><Link href={searchHref} className="btn ghost" style={{ minWidth: 260 }}>See all {total || ''} stays with your dates</Link></div>
    </section>
  );
}
