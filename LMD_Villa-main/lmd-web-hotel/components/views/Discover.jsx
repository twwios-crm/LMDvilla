'use client';
// Card selection > suggested destinations > selected destination > live stays (developer handover 02 and 03).
// Back end (mounted at the API root, see next.config.js):
//   GET /api/discovery/destinations?card=&lat=&lng=          suggested destinations near the origin
//   GET /api/discovery/destinations/:slug                    destination details
//   GET /api/discovery/destinations/:slug/stays?checkIn=...  live stays (existing unified hotel search)
// Origin = the place in the URL (?lat&lng) if one was chosen, otherwise the guest's own location.
// A typed or chosen place is never replaced by GPS.
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Icon } from '@/lib/icons';
import { CONFIG } from '@/lib/config';
import { useStore } from '@/lib/store';
import { useLocation } from '@/components/useLocation';
import { RowCard, Tabs, Empty, Photo } from '@/components/ui';
import Ending from '@/components/Ending';
import { findCard, IDEA_FALLBACK } from '@/lib/discovery';
const LiveMap = dynamic(() => import('@/components/LiveMap'), { ssr: false });

async function getJson(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) { const e = new Error(String(r.status)); e.status = r.status; throw e; }
  return r.json();
}

const LABEL = { hotel: 'Hotel', villa: 'Villa', 'luxury-villa': 'Luxury villa', resort: 'Resort', camping: 'Camping', bnb: 'BnB', homestay: 'Homestay' };
// Stays come from the unified hotel search: map them to the card shape the list and map use.
const toCard = h => {
  const [lng, lat] = h?.location?.coordinates || [];
  return {
    hotelId: h.hotelId || h.id, name: h.name, type: h.type || LABEL[h.category] || 'Stay', area: h.area || h.city || '', city: h.city,
    lat: lat ?? h.lat, lng: lng ?? h.lng, distanceKm: h.distanceKm, rating: h.rating ?? null, reviewCount: h.reviewCount ?? 0,
    photo: h.photo || h.image || null, price: h.price ?? null, currency: h.currency || 'INR', liveDeal: true,
    tags: h.tags || [h.freeCancellation && 'Free cancellation', h.payAtHotel && 'Pay at hotel', h.breakfastIncluded && 'Breakfast included'].filter(Boolean)
  };
};
const km = m => (m == null ? '' : m < 1000 ? `${Math.round(m)} m away` : `${Math.round(m / 1000)} km away`);
const names = list => (Array.isArray(list) ? list.map(x => (typeof x === 'string' ? x : x?.name || x?.title)).filter(Boolean) : []);

export default function Discover({ card: cardId }) {
  const qp = useSearchParams();
  const { s } = useStore();
  const urlLat = qp.get('lat'), urlLng = qp.get('lng'), dest = qp.get('dest') || '';
  const { where, locate } = useLocation({ auto: !(urlLat && urlLng) });
  const found = findCard(cardId);
  const title = found?.card.title || 'Travel ideas';
  const origin = urlLat && urlLng ? { lat: +urlLat, lng: +urlLng } : s.point ? { lat: s.point.lat, lng: s.point.lng } : null;
  const keep = [urlLat && `lat=${urlLat}`, urlLng && `lng=${urlLng}`].filter(Boolean).join('&');
  const pageUrl = d => `/discover/${cardId}${d || keep ? '?' : ''}${[d && `dest=${encodeURIComponent(d)}`, keep].filter(Boolean).join('&')}`;

  // 1. Suggested destinations for this card, near the origin
  const [dests, setDests] = useState(null);       // null = loading | { items } | { error }
  useEffect(() => {
    if (dest || !s.ready) return;
    if (CONFIG.DEMO) { setDests({ error: 503 }); return; }
    if (!origin) return;
    const c = new AbortController(); setDests(null);
    getJson(`/api/discovery/destinations?card=${encodeURIComponent(cardId)}&lat=${origin.lat}&lng=${origin.lng}`, c.signal)
      .then(d => setDests({ items: Array.isArray(d?.items) ? d.items : [] }))
      .catch(e => { if (e.name !== 'AbortError') setDests({ error: e.status || 0 }); });
    return () => c.abort();
  }, [cardId, dest, s.ready, origin?.lat, origin?.lng]);

  // 2. Selected destination: details + live stays for the guest's dates and rooms
  const [detail, setDetail] = useState(null);
  const [stays, setStays] = useState(null);       // null = loading | { items, total } | { error }
  const [showMap, setShowMap] = useState(false);
  const adults = s.rooms.reduce((n, r) => n + (r.adults || 0), 0), children = s.rooms.reduce((n, r) => n + (r.children?.length || 0), 0);
  useEffect(() => {
    if (!dest || !s.ready) return;
    const c = new AbortController(); setDetail(null); setStays(null); setShowMap(false);
    getJson(`/api/discovery/destinations/${encodeURIComponent(dest)}`, c.signal).then(setDetail).catch(e => { if (e.name !== 'AbortError') setDetail({ error: e.status || 0 }); });
    const q = new URLSearchParams({ checkIn: s.dates.checkin, checkOut: s.dates.checkout, adults: String(adults || 2), children: String(children), rooms: String(s.rooms.length || 1) });
    getJson(`/api/discovery/destinations/${encodeURIComponent(dest)}/stays?${q}`, c.signal)
      .then(r => { const list = (r?.results || r?.items || []).map(toCard).filter(h => h.hotelId); setStays({ items: list, total: r?.total ?? list.length, partial: !!r?.partial }); })
      .catch(e => { if (e.name !== 'AbortError') setStays({ error: e.status || 0 }); });
    return () => c.abort();
  }, [dest, s.ready, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms)]);

  const fallback = IDEA_FALLBACK[cardId];
  const comingSoon = (
    <Empty title={`Destination ideas for “${title}” are coming soon`} body="We are adding handpicked places for this. Meanwhile, see live stays near you.">
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>
        {fallback && <Link className="btn sm" href={fallback[0]}>See {fallback[1].toLowerCase()} ideas</Link>}
        <Link className={`btn sm${fallback ? ' ghost' : ''}`} href="/search">See stays near you</Link>
      </div>
    </Empty>
  );
  const placeName = d => (d ? [d.name, d.state].filter(Boolean).join(', ') : '');
  const destName = detail && !detail.error ? placeName(detail) : (dests?.items || []).map(placeName).find((_, i) => dests.items[i].slug === dest) || dest.replace(/-/g, ' ');
  const centre = stays?.items?.find(h => h.lat != null) || (detail?.location?.coordinates ? { lat: detail.location.coordinates[1], lng: detail.location.coordinates[0] } : null);

  return (
    <>
      <header className="top">
        <Link className="back" href={dest ? pageUrl('') : '/'} aria-label="Back"><Icon name="back" size={18} sw={2} /></Link>
        <span><h1 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{dest ? destName : title}</h1><span className="meta">{dest ? title : found?.group.title || 'Travel ideas'}</span></span>
      </header>

      {!dest && <>
        {/* Red location box: white text (dark text was hard to read on red) */}
        <section style={{ margin: '14px 16px 0', background: 'var(--hero)', borderRadius: 20, padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name="loc" size={20} color="#fff" /></span>
          <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 14, color: '#fff' }}>{origin ? `Places for “${title}” near ${urlLat ? 'your chosen place' : [where?.area, where?.city].filter(Boolean).join(', ') || 'you'}` : 'Finding your location…'}</b><div className="meta" style={{ color: 'rgba(255,255,255,.85)' }}>Pick a place to see live stays for your dates</div></div>
          {!urlLat && <button onClick={() => locate(true)} style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)', background: '#fff', border: '1px solid #E7E7E7', borderRadius: 10, padding: '6px 10px', flex: '0 0 auto', whiteSpace: 'nowrap' }}>Refresh</button>}
        </section>
        <section style={{ margin: '18px 16px 0' }}>
          <h2 className="h2" style={{ marginBottom: 10 }}>Suggested destinations</h2>
          {!dests && <div style={{ display: 'grid', gap: 10 }}>{[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ height: 96, borderRadius: 16 }} />)}</div>}
          {dests?.error != null && comingSoon}
          {dests?.items && !dests.items.length && <Empty title="No destinations near you for this yet" body="Try another card, or see live stays near you."><div style={{ marginTop: 14 }}><Link className="btn sm" href="/search">See stays near you</Link></div></Empty>}
          {!!dests?.items?.length && <div className="destlist">{dests.items.map((d, i) => (
            <Link key={d.slug} href={pageUrl(d.slug)} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 10 }}>
              <span style={{ width: 84, flex: '0 0 84px' }}><Photo url={d.image} h={72} radius={12} seed={i} alt={d.name} /></span>
              <span style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 15 }}>{d.name}</b><span className="meta">{[d.state, km(d.distanceM)].filter(Boolean).join(' · ')}</span></span>
            </Link>))}</div>}
        </section>
      </>}

      {dest && <>
        {detail && !detail.error && <section style={{ margin: '14px 16px 0' }}>
          {detail.image && <Photo url={detail.image} h={180} radius={18} alt={detail.name} />}
          {[['Places to Visit', names(detail.attractions)], ['Ready-made Trip Plans', names(detail.itinerary)]].filter(([, l]) => l.length).map(([h, l]) => (
            <div key={h} style={{ marginTop: 14 }}><h2 className="h2" style={{ marginBottom: 8 }}>{h}</h2><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{l.slice(0, 12).map(n => <span key={n} className="chip">{n}</span>)}</div></div>
          ))}
        </section>}
        <section style={{ margin: '18px 16px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <h2 className="h2" style={{ margin: 0 }}>Live stays{stays?.items ? ` · ${stays.total}` : ''}</h2>
            {!!stays?.items?.length && centre && <button className="btn sm ghost" onClick={() => setShowMap(v => !v)}>{showMap ? 'List' : 'Map'}</button>}
          </div>
          {showMap && centre && <div style={{ marginBottom: 12 }}><LiveMap items={stays.items} centre={centre} height={300} zoom={12} /></div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!stays && [0, 1].map(i => <div key={i} className="skeleton" style={{ height: 124, borderRadius: 16 }} />)}
            {stays?.items?.map(h => <RowCard key={h.hotelId} h={h} />)}
            {stays?.partial && <div className="meta">Some suppliers did not answer in time, so a few stays may be missing.</div>}
            {stays?.error != null && (stays.error === 404 ? comingSoon : <Empty title="Unable to load live stays" body="Please refresh and try again." />)}
            {stays?.items && !stays.items.length && <Empty title="No live stays here for your dates" body="Try other dates or another destination." />}
          </div>
        </section>
      </>}

      <Ending />
      <Tabs />
    </>
  );
}
