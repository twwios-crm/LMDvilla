'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { Icon } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { km, cleanText, placeLine, titlePlace } from '@/lib/format';
import { Topbar, Photo, Chip, Empty, ImpactTag } from '@/components/ui';
import { RateRow, rateMatches } from './Hotel';
const LiveMap = dynamic(() => import('@/components/LiveMap'), { ssr: false });

const RATE_FILTERS = [['all', 'All'], ['free', 'Free cancellation'], ['bf', 'Breakfast'], ['pah', 'Pay at hotel'], ['nr', 'Non-refundable']];

export function Room({ h, roomId }) {
  const { s } = useStore();
  const [rooms, setRooms] = useState(null), [rf, setRf] = useState('all');
  useEffect(() => { api.rates(h.hotelId).then(r => setRooms(r.rooms || [])); }, [h.hotelId, s.currency, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms)]);
  const room = rooms?.find(r => r.roomId === roomId);
  if (rooms && !room) return <><Topbar title="Room" back={`/hotel/${h.hotelId}`} /><Empty title="This room is no longer available" body="Pick another room on the hotel page." /></>;
  const rates = (room?.rates || []).filter(x => x.price != null && rateMatches(x, rf));
  const locality = placeLine(cleanText(h.area), titlePlace(h.city)) || cleanText(h.address);
  return (
    <>
      <Topbar title={room?.name || 'Room details'} sub={h.name} back={`/hotel/${h.hotelId}`} />
      <div className="rail" style={{ padding: '12px 16px', gap: 8 }}>{(room?.photos?.length ? room.photos : [null, null, null]).map((p, i) => <Photo key={i} url={p} h={220} style={{ flex: '0 0 82%' }} alt={`${room?.name || 'Room'} at ${h.name}`} />)}</div>
      <section style={{ padding: '4px 16px 16px' }}>
        <h1 style={{ margin: 0, fontSize: 24, lineHeight: '26px', fontWeight: 900, letterSpacing: '-0.045em' }}>{room?.name || '…'}</h1>
        <div className="meta" style={{ marginTop: 4 }}>{h.name}{locality ? ` · ${locality}` : ''}</div>
        <div style={{ marginTop: 6 }}><ImpactTag /></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 14 }}>{[['size', 'Room size', room?.size], ['bed', 'Beds', room?.bed], ['users', 'Sleeps', room?.maxOccupancy && `${room.maxOccupancy} guests`], ['monument', 'View', room?.view]].filter(x => x[2]).map(([k, t, v]) => <div key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#f8f9fb', borderRadius: 12, padding: 10 }}><Icon name={k} size={18} color="#000" /><span><span className="meta" style={{ display: 'block' }}>{t}</span><b style={{ fontSize: 13 }}>{v}</b></span></div>)}</div>
        {room?.description && <p style={{ margin: '14px 0 0', fontSize: 14, lineHeight: '20px', color: '#000' }}>{room.description}</p>}
      </section>
      <section className="block"><h2 className="h2">All options for this room</h2><div className="meta">{room ? `${room.rates.length} options · all-in prices` : 'Checking live prices…'}</div>
        <div className="chips" style={{ marginTop: 10, flexWrap: 'wrap' }}>{RATE_FILTERS.map(([k, l]) => <Chip key={k} on={rf === k} onClick={() => setRf(k)}>{l}</Chip>)}</div>
        <div style={{ border: '1px solid #ECECEC', borderRadius: 14, marginTop: 10, overflow: 'hidden' }}>{room && rates.map((x, i) => <RateRow key={x.offerId} hotel={h} room={room} rate={x} primary={i === 0} />)}{room && !rates.length && <Empty title="No options match" body="Try another filter." />}</div>
      </section>
      <section className="block"><h2 className="h2" style={{ marginBottom: 6 }}>Room amenities</h2><div className="meta" style={{ fontSize: 13, lineHeight: '19px' }}>{(room?.amenities || []).join(' · ')}</div></section>
      <section className="block"><h2 className="h2" style={{ marginBottom: 6 }}>Good to know</h2>
        <div className="row"><span>Check-in</span><b>From {h.checkIn}</b></div><div className="row"><span>Check-out</span><b>By {h.checkOut}</b></div>{h.policies?.children && <div className="row"><span>Children</span><b style={{ textAlign: 'right' }}>{h.policies.children}</b></div>}</section>
      {rooms && rooms.length > 1 && <section className="block"><h2 className="h2" style={{ marginBottom: 10 }}>Other rooms in this hotel</h2><div className="rail" style={{ padding: 0 }}>{rooms.filter(r => r.roomId !== roomId).map(r => <Link key={r.roomId} href={`/hotel/${h.hotelId}/room/${r.roomId}`} className="card" style={{ flex: '0 0 62%', maxWidth: 230, padding: 6 }}><Photo url={r.photos?.[0]} h={110} /><div style={{ padding: '8px 4px' }}><b style={{ fontSize: 14 }}>{r.name}</b><div className="meta">{r.size} · {r.bed}</div></div></Link>)}</div></section>}
    </>
  );
}

const VIEW_ARROW = { position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: 46, height: 46, borderRadius: '50%', background: 'rgba(255,255,255,.16)', border: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, cursor: 'pointer' };
// Full-screen photo viewer: click any photo to open it, then move with the arrow buttons, the keyboard arrows or Escape to close.
function PhotoViewer({ photos, index, label, onClose, onMove }) {
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onMove(1);
      else if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose, onMove]);
  const photo = photos[index] || {};
  const many = photos.length > 1;
  return (
    <div role="dialog" aria-modal="true" aria-label={`${label} photo ${index + 1} of ${photos.length}`} onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(8,10,16,.96)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <button type="button" aria-label="Close" onClick={e => { e.stopPropagation(); onClose(); }}
        style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,.16)', border: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, cursor: 'pointer' }}>
        <Icon name="x" size={20} color="#fff" sw={2} />
      </button>
      <div style={{ position: 'absolute', top: 24, left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 13, fontWeight: 700, pointerEvents: 'none' }}>{index + 1} / {photos.length}</div>
      {many && <button type="button" aria-label="Previous photo" onClick={e => { e.stopPropagation(); onMove(-1); }} style={{ ...VIEW_ARROW, left: 10 }}><Icon name="back" size={22} color="#fff" sw={2} /></button>}
      {photo.url
        ? <img key={index} src={photo.url} alt={`${label} photo ${index + 1}`} onClick={e => e.stopPropagation()} style={{ maxWidth: '94vw', maxHeight: '84vh', objectFit: 'contain', borderRadius: 8 }} />
        : <div onClick={e => e.stopPropagation()} style={{ width: '84vw', maxWidth: 560, height: '46vh', borderRadius: 12, background: 'rgba(255,255,255,.08)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>No photo available</div>}
      {many && <button type="button" aria-label="Next photo" onClick={e => { e.stopPropagation(); onMove(1); }} style={{ ...VIEW_ARROW, right: 10 }}><Icon name="back" size={22} color="#fff" sw={2} style={{ transform: 'rotate(180deg)' }} /></button>}
      <div className="d-only" style={{ position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,.7)', fontSize: 12, pointerEvents: 'none' }}>Use ← → to change photo · Esc to close</div>
    </div>
  );
}

export function Photos({ h }) {
  // The API sends photoGroups: {} when the supplier has no categories, so treat an empty object as absent and show every photo.
  const cats = h.photoGroups && Object.keys(h.photoGroups).length ? h.photoGroups : null;
  const photos = h.photos || [];
  const groups = cats || (photos.length ? { All: photos } : {});
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState(null);
  const shown = cat === 'All' ? Object.entries(groups) : Object.entries(groups).filter(([k]) => k === cat);
  const chips = [...new Set(['All', ...Object.keys(groups)])];
  let n = 0;
  const sections = shown.map(([k, list]) => ({ k, items: (list.length ? list : [null, null]).map(url => ({ url, k, i: n++ })) }));
  const flat = sections.flatMap(s => s.items);
  const move = d => setOpen(i => (i == null || !flat.length ? i : (i + d + flat.length) % flat.length));
  const close = () => setOpen(null);
  return (
    <>
      <Topbar title="All photos" sub={`${h.name} · ${h.photoCount || h.photos?.length || 0} photos`} back={`/hotel/${h.hotelId}`} />
      <div className="chips" style={{ padding: '12px 16px', position: 'sticky', top: 59, background: '#fff', zIndex: 3 }}>{chips.map(c => <Chip key={c} on={cat === c} onClick={() => { setCat(c); setOpen(null); }}>{c}</Chip>)}</div>
      {sections.map(({ k, items }) => <section key={k} id={k} style={{ padding: '6px 16px 12px' }}>{cats && <h2 className="h2" style={{ fontSize: 15, marginBottom: 8 }}>{k} <span className="meta">· {items.length}</span></h2>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 6 }}>{items.map((it, j) => (
          <button key={it.i} type="button" onClick={() => setOpen(it.i)} aria-label={`Open ${k} photo ${it.i + 1} of ${flat.length}`}
            style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'zoom-in', gridColumn: j === 0 ? '1 / -1' : undefined }}>
            <Photo url={it.url} h={j === 0 ? 210 : 120} alt={`${k} at ${h.name}`} />
          </button>))}</div></section>)}
      {open != null && <PhotoViewer photos={flat} index={open} label={`${flat[open]?.k || 'Hotel'} at ${h.name}`} onClose={close} onMove={move} />}
    </>
  );
}

const TYPES = ['All', 'Couple', 'Family', 'Solo', 'Business', 'Group'];
export function Reviews({ h }) {
  const [type, setType] = useState('All'), [sort, setSort] = useState('recent');
  const [data, setData] = useState(null);
  const [error, setError] = useState(false), [retry, setRetry] = useState(0), [limit, setLimit] = useState(10);
  useEffect(() => { let active = true; setData(null); setError(false); setLimit(10); api.reviews(h.hotelId).then(r => { if (!Array.isArray(r?.items)) throw new Error('Invalid reviews'); if (active) setData(r); }).catch(() => { if (active) setError(true); }); return () => { active = false; }; }, [h.hotelId, retry]);
  useEffect(() => setLimit(10), [type, sort]);
  const sc = data?.scores || h.scores || {};
  const items = (data?.items || []).filter(r => type === 'All' || r.type === type).sort((a,b) => sort === 'recent' ? (Date.parse(b.date)||0)-(Date.parse(a.date)||0) : (a.score == null ? 1 : b.score == null ? -1 : sort === 'high' ? Number(b.score)-Number(a.score) : Number(a.score)-Number(b.score)));
  const reviewCount = Number(h.reviewCount) || 0;
  const rated = h.rating != null && Number(h.rating) > 0;
  return (
    <>
      <Topbar title="Guest reviews" sub={h.name} back={`/hotel/${h.hotelId}`} />
      <section style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center' }}><div style={{ textAlign: 'center' }}>{rated ? <><div style={{ fontSize: 38, fontWeight: 900, lineHeight: '40px' }}>{h.rating}</div><b style={{ fontSize: 13 }}>{h.ratingLabel || 'Guest rating'}</b>{reviewCount > 0 && <div className="meta">{reviewCount} review{reviewCount === 1 ? '' : 's'}</div>}</> : <b style={{ fontSize: 14 }}>Not rated yet</b>}</div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>{Object.entries(sc).map(([k, v]) => <div key={k}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>{k}</span><b>{v}</b></div><div style={{ height: 6, borderRadius: 6, background: '#ECECEC', overflow: 'hidden', marginTop: 3 }}><i style={{ display: 'block', height: '100%', width: `${v * 10}%`, background: '#3B4048' }} /></div></div>)}</div></section>
      <div className="chips" style={{ padding: '0 16px 8px' }}>{TYPES.map(t => <Chip key={t} on={type === t} onClick={() => setType(t)}>{t === 'All' && reviewCount > 0 ? `All ${reviewCount}` : t}</Chip>)}</div>
      <div className="chips" style={{ padding: '0 16px 6px' }}>{[['recent', 'Most recent'], ['high', 'Highest score'], ['low', 'Lowest score']].map(([k, l]) => <Chip key={k} on={sort === k} onClick={() => setSort(k)} style={{ padding: '5px 10px', fontSize: 12 }}>{l}</Chip>)}</div>
      <section style={{ padding: '0 16px 24px' }}>
        {error && <div role="alert">Reviews could not be loaded. <button className="btn sm ghost" onClick={() => setRetry(v => v + 1)}>Retry</button></div>}
        {!data && !error && <div className="skeleton" style={{ height: 200, borderRadius: 16 }} />}
        {data && !items.length && <Empty title="No reviews of this type yet" body="Try All." />}
        {items.slice(0, limit).map((r, i) => <div key={i} style={{ borderTop: '1px solid #ECECEC', padding: '14px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ width: 36, height: 36, borderRadius: '50%', background: '#F5F5F5', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{r.name?.[0]}</span><span><b style={{ fontSize: 14 }}>{r.name}</b><span className="meta" style={{ display: 'block' }}>{r.type} · {r.country} · {r.date}</span></span></span><span style={{ background: '#3B4048', color: '#fff', borderRadius: 8, padding: '2px 8px', fontSize: 12, fontWeight: 800 }}>{r.score}</span></div>
          <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: '19px' }}>{r.headline && <><b>{r.headline}</b><br /></>}{r.pros && <><b>Liked:</b> {r.pros}<br /></>}{r.cons && <><b>Could be better:</b> {r.cons}</>}{r.text}</p></div>)}
        {items.length > limit && <button className="btn ghost" onClick={() => setLimit(v => v + 10)}>Load more reviews</button>}
      </section>
    </>
  );
}

export function Amenities({ h }) {
  const facilities = (h.facilities || []).map(cleanText).filter(Boolean);
  const groups = h.facilityGroups || {};
  // Only rows that actually have a value, so an empty facility list never renders blank headings.
  const rows = Object.entries({ Popular: facilities.slice(0, 8).join(' · '), ...groups })
    .map(([k, v]) => [k, cleanText(Array.isArray(v) ? v.join(' · ') : v)])
    .filter(([, v]) => v);
  return (<><Topbar title="Amenities" sub={h.name} back={`/hotel/${h.hotelId}`} />
    <section style={{ padding: '6px 16px 24px' }}>
      {rows.map(([k, v]) => <div key={k} className="row" style={{ flexDirection: 'column', gap: 4, padding: '14px 0' }}><b style={{ fontSize: 15 }}>{k}</b><span style={{ fontSize: 13, lineHeight: '19px', color: '#000' }}>{v}</span></div>)}
      {!rows.length && <Empty title="Amenities not listed yet" body="This property has not shared its facilities. Ask the hotel at check-in." />}
    </section></>);
}

const NI = { train: 'train', plane: 'plane', monument: 'monument', hospital: 'hospital', food: 'food' };
export function HotelMap({ h }) {
  const share = async () => { try { await navigator.share({ title: h.name, text: h.address, url: location.href }); } catch {} };
  return (<><Topbar title="Location" sub={placeLine(cleanText(h.area), titlePlace(h.city)) || cleanText(h.address) || h.name} back={`/hotel/${h.hotelId}`} />
    {h.lat && <LiveMap items={[{ ...h, price: null }]} centre={{ lat: h.lat, lng: h.lng }} height={440} zoom={15} showCentre={false} />}
    <section style={{ padding: 16 }}><b style={{ fontSize: 16 }}>{h.name}</b>{cleanText(h.address) && <div className="meta" style={{ marginTop: 2 }}>{cleanText(h.address)}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6, marginTop: 12 }}>
        <a className="btn sm" href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer"><Icon name="nav" size={16} color="#fff" />Directions</a>
        {h.phone ? <a className="btn sm ghost" href={`tel:${h.phone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />Call</a> : <span />}
        <button className="btn sm ghost" onClick={share}><Icon name="share" size={16} />Share</button></div></section>
    <section className="block"><h2 className="h2" style={{ marginBottom: 6 }}>Around the property</h2>{(h.nearby || []).map(n => <div key={n.name} className="row"><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Icon name={NI[n.type] || 'pin'} size={18} color="#000" />{n.name}</span><span className="meta">{km(n.distanceKm)}</span></div>)}</section></>);
}
