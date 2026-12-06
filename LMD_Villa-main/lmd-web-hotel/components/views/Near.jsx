'use client';
import Link from 'next/link';
import { SearchBox } from '@/components/views/Home';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Icon } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { useLocation } from '@/components/useLocation';
import { RowCard, Tabs, Chip, Empty, useInfinite } from '@/components/ui';
import Ending from '@/components/Ending';
const LiveMap = dynamic(() => import('@/components/LiveMap'), { ssr: false });

export const NEEDS = [['best-price', 'Best price near me', 'tag'], ['couple-friendly', 'Couple friendly near me', 'heart'], ['hourly', 'Hourly hotels near me', 'clock'], ['pool', 'Hotels with pool near me', 'pool'], ['pet-friendly', 'Pet friendly near me', 'paw'], ['5-star', '5-star near me', 'crown'], ['family', 'Family hotels near me', 'family'], ['villas', 'Villas near me', 'villa']];
export const PLACES = [['station', 'railway station', 'train'], ['airport', 'airport', 'plane'], ['metro', 'metro', 'train'], ['hospital', 'hospital', 'hospital'], ['landmark', 'landmarks', 'monument']];

export default function Near({ need }) {
  const { s } = useStore();
  const { where, ready, locate } = useLocation();
  const [radius, setRadius] = useState(25);
  const [showMap, setShowMap] = useState(false);
  const [filters, setFilters] = useState(new Set());
  const key = [...filters].sort().join(',');
  const narrowed = !!need || !!key;   // route need or a chip narrows the list; the API total is pre-filter
  const list = useInfinite(off => (!ready ? Promise.resolve({ items: [], next: 0 })
    : need ? api.near(need, { offset: off, radiusKm: radius, filters: key }) : api.nearby({ offset: off, radiusKm: radius, filters: key })),
    [ready, need, radius, key, s.currency, s.point?.lat, s.point?.lng, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms)]);
  const title = list.meta.title || (need === 'best-price' ? 'Best hotel deals near me tonight' : need ? 'Hotels near me' : 'Last minute hotels tonight near me');
  const centre = list.meta.place?.lat ? list.meta.place : s.point;
  const toggle = k => setFilters(f => { const n = new Set(f); n.has(k) ? n.delete(k) : n.add(k); return n; });

  return (
    <>
      <header className="top"><Link className="back" href="/" aria-label="Back"><Icon name="back" size={18} sw={2} /></Link><span><h1 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{title}</h1><span className="meta">{narrowed ? `${list.items.length}${list.meta.next != null && list.items.length >= 20 ? '+' : ''} matching stay${list.items.length === 1 ? '' : 's'}` : list.meta.total != null ? `${list.meta.total} live stays` : 'Finding stays around you…'}</span></span></header>
      <div style={{ padding: '10px 12px 0' }}><SearchBox compact /></div>
      {/* Red location box: white text (dark text was hard to read on red) */}
        <section style={{ margin: '14px 16px 0', background: 'var(--hero)', borderRadius: 20, padding: 14, display: 'flex', gap: 12, alignItems: 'center', borderBottom: '1px solid #E7E7E7' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name="loc" size={20} color="#fff" /></span>
        <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 14, color: '#fff' }}>{where ? `Showing stays near ${[where.area, where.city].filter(Boolean).join(', ') || 'you'}` : 'Finding your location…'}</b><div className="meta" style={{ color: 'rgba(255,255,255,.85)' }}>Using your location{where?.country ? ` · ${where.country}` : ''}</div></div>
        <button onClick={() => locate(true)} style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)', background: '#fff', border: '1px solid #E7E7E7', borderRadius: 10, padding: '6px 10px', flex: '0 0 auto', whiteSpace: 'nowrap' }}>Refresh</button>
      </section>
      <section style={{ margin: '14px 16px 0' }}>
        <button className="btn sm ghost" onClick={() => setShowMap(v => !v)}>{showMap ? "List" : "Map"}</button>
        {showMap && centre && <LiveMap items={list.items} centre={centre} />}
        <div className="chips" style={{ marginTop: 10 }} hidden>
          <Chip on={radius === 20} onClick={() => setRadius(20)}>Within 20 km</Chip><Chip on={radius === 5} onClick={() => setRadius(5)}>Within 5 km</Chip>
          {[['free', 'Free cancellation'], ['couple', 'Couple friendly'], ['pah', 'Pay at hotel']].map(([k, l]) => <Chip key={k} on={filters.has(k)} onClick={() => toggle(k)}>{l}</Chip>)}
        </div>
      </section>
      <section style={{ marginTop: 20 }}><h2 className="h2" style={{ padding: '0 16px', marginBottom: 10 }}>{need === 'best-price' ? 'Cheap rooms near me tonight' : need ? title : 'Available hotels near me for tonight'}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 16px' }}>
          {list.items.map(h => <RowCard key={h.hotelId} h={h} />)}
          {list.busy && <div className="skeleton" style={{ height: 124, borderRadius: 16 }} />}
          {list.error && <Empty title="Unable to load stays" body="Please refresh and try again." />}
          {!list.error && !list.busy && list.done && !list.items.length && <Empty title="No live stays here right now" body="Try a wider radius or another area." />}
          <div ref={list.sentinel} style={{ minHeight: 1 }} />
        </div></section>
      <section style={{ marginTop: 24 }}><h2 className="h2" style={{ padding: '0 16px', marginBottom: 10 }}>Near me, for every need</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, padding: '0 16px' }}>{NEEDS.map(([k, t, i]) => <Link key={k} href={`/near/${k}`} className="card" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, fontSize: 13, lineHeight: '16px', fontWeight: 700 }}><span style={{ width: 32, height: 32, borderRadius: 10, background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name={i} size={18} color="#000" /></span>{t}</Link>)}</div></section>
      <section style={{ marginTop: 24 }}><h2 className="h2" style={{ padding: '0 16px', marginBottom: 10 }}>Near places around you</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '0 16px' }}>{PLACES.map(([k, t, i]) => <Link key={k} href={`/near/${k}`} className="chip"><Icon name={i} size={16} color="#000" />Hotels near {t}</Link>)}</div></section>
      <section style={{ margin: '24px 16px 0' }}><h2 className="h2" style={{ marginBottom: 6 }}>Hotels near me: FAQs</h2>
        {[['How do I find a hotel near me for tonight?', 'Allow location and we show live stays around you, closest first, within 20 km.'], ['How do I check hotel availability tonight near me?', 'Every stay on this page is a live deal from the hotel’s current availability for your dates. Prices update through the day.'], ['Can I check in right now?', 'Most stays accept same-day check-in. The check-in time is on every hotel page.'], ['Which cities are covered?', 'Cities across India. Last Minutes Deal shows last minute stays near you, wherever you are in India.']].map(([q, a]) => <details key={q} style={{ borderTop: '1px solid #ECECEC', padding: '12px 0' }}><summary style={{ fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{q}</summary><p className="meta" style={{ fontSize: 13, lineHeight: '19px', margin: '6px 0 0' }}>{a}</p></details>)}</section>
      <Ending />
      <Tabs />
    </>
  );
}
