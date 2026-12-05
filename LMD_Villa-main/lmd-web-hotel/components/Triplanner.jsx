'use client';
// Travox (was Triplanner): floating assistant on every page. Talks to POST /api/triplanner (back end runs the AI with tools:
// location, search, cheapest, hotel details, rates, reviews, prebook, booking, cancel, amend…).
// The reply can carry blocks the widget renders: hotels, rooms/rates, payment form, booking, bookings, places.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { CONFIG } from '@/lib/config';
import { money, fmtDate, km } from '@/lib/format';
import { Icon, Star } from '@/lib/icons';
import { ImpactTag } from '@/components/ui';
import PaymentForm from './PaymentForm';
import { triplannerDemo } from './triplannerDemo';

const Bot = ({ size = 30, fill = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke={fill} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6.9" y="12.6" width="18.2" height="12.4" rx="6.1" />
    <path d="M16 12.6V9.1" />
    <path d="M13.4 16.9v2.8M18.6 16.9v2.8" strokeWidth="2.2" />
    <path d="M4.9 16.9v2.8M27.1 16.9v2.8" />
  </svg>
);

// The back end answers this when its AI key is not set, so the assistant would be a dead end.
const NO_AI = d => !d?.blocks?.length && /not switched on|not enabled/i.test(String(d?.reply || ''));

async function ask(messages, ctx) {
  if (CONFIG.DEMO) return triplannerDemo(messages, ctx);
  try {
    const r = await fetch('/api/travox', { method: 'POST', headers: { 'content-type': 'application/json', ...(ctx.token ? { authorization: `Bearer ${ctx.token}` } : {}) }, body: JSON.stringify({ messages, context: ctx }) });
    if (r.ok) {
      const data = await r.json();
      // Real AI reply from the back end, when it is switched on.
      if (!NO_AI(data) && (data?.reply || data?.blocks?.length)) return data;
    }
  } catch { /* fall through to the built-in assistant */ }
  // AI not available: run the same journey in the browser over the website's own API.
  return triplannerDemo(messages, ctx);
}

function PaymentBlock({ b, onAsk }) {
  const { s, set } = useStore();
  useEffect(() => { set({ pending: b.pending }); /* so /checkout/complete can finish the booking */ }, [b.prebook?.prebookId]);
  return <div style={{ margin: '6px 0', background: '#fff', borderRadius: 14, padding: 10, border: '1px solid #ECECEC' }}>
    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="lock" size={15} color="#3B4048" />{b.hotel.name} · {money(b.total, b.currency, s.lang)}</div>
    <PaymentForm prebook={b.prebook} returnPath="/checkout/complete" onDemoPaid={() => onAsk(`Payment done for ${b.prebook.prebookId}`)} />
  </div>;
}

function Blocks({ blocks, onAsk, ctx }) {
  const { s, set } = useStore(); const router = useRouter();
  return blocks.map((b, i) => {
    if (b.type === 'hotels') return <div key={i} style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', margin: '6px 0' }}>{b.items.map(h => (
      <Link key={h.hotelId} href={`/hotel/${h.hotelId}`} style={{ flex: '0 0 190px', border: '1px solid #ECECEC', borderRadius: 14, padding: 6, background: '#fff' }}>
        <div className="ph" style={{ height: 90, ...(h.photo ? { backgroundImage: `url('${h.photo}')` } : {}) }} />
        <div style={{ padding: '6px 4px 2px' }}><b style={{ fontSize: 13, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</b>
          <span className="meta" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>{h.rating && <><Star size={11} />{h.rating} · </>}{h.distanceKm != null ? km(h.distanceKm) : h.area}</span>
          <ImpactTag />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}><b style={{ fontSize: 14 }}>{money(h.price, h.currency || s.currency, s.lang)}</b>
            <button className="chip" style={{ padding: '4px 9px', fontSize: 11 }} onClick={e => { e.preventDefault(); onAsk(`Show rooms at ${h.name} (hotel ${h.hotelId})`); }}>Rooms</button></div></div>
      </Link>))}</div>;
    if (b.type === 'rates') return <div key={i} style={{ border: '1px solid #ECECEC', borderRadius: 14, background: '#fff', margin: '6px 0', overflow: 'hidden' }}>
      <div style={{ padding: '8px 10px', fontSize: 13, fontWeight: 800 }}>{b.hotel.name}</div>
      {b.rooms.flatMap(r => r.rates.map(x => ({ r, x }))).slice(0, 6).map(({ r, x }) => <div key={x.offerId} style={{ borderTop: '1px solid #ECECEC', padding: '8px 10px', display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
        <span style={{ minWidth: 0 }}><b style={{ fontSize: 12, display: 'block' }}>{r.name}</b><span className="meta" style={{ fontSize: 11 }}>{x.name} · {x.refundable ? 'Free cancellation' : 'Non-refundable'}</span></span>
        <span style={{ textAlign: 'right', flex: '0 0 auto' }}><b style={{ fontSize: 13, display: 'block' }}>{money(x.price, x.currency || s.currency, s.lang)}</b>
          <button className="btn sm" style={{ minHeight: 30, padding: '0 10px', fontSize: 12, marginTop: 3 }} onClick={() => onAsk(`Book ${r.name}, ${x.name} (offer ${x.offerId}) (hotel ${b.hotel.hotelId}) at ${b.hotel.name}`)}>Book</button></span></div>)}
    </div>;
    if (b.type === 'payment') return <PaymentBlock key={i} b={b} onAsk={onAsk} />;
    if (b.type === 'booking') return <div key={i} style={{ margin: '6px 0', background: '#F0F0F0', border: '1px solid #E0E0E0', borderRadius: 14, padding: 10, fontSize: 13 }}>
      <b>{b.booking.status === 'CANCELLED' ? 'Cancelled' : 'Confirmed'} · {b.booking.bookingId}</b><div>{b.booking.hotel?.name}</div><div className="meta">{fmtDate(b.booking.dates?.checkin, s.lang)} → {fmtDate(b.booking.dates?.checkout, s.lang)}</div>
      <Link href={`/trips/${b.booking.bookingId}`} style={{ color: '#3B4048', fontWeight: 800, fontSize: 12 }}>Open booking</Link></div>;
    if (b.type === 'bookings') return <div key={i} style={{ margin: '6px 0' }}>{b.items.length ? b.items.map(x => <Link key={x.bookingId} href={`/trips/${x.bookingId}`} style={{ display: 'block', background: '#fff', border: '1px solid #ECECEC', borderRadius: 12, padding: 8, marginBottom: 6, fontSize: 13 }}><b>{x.hotel?.name}</b><div className="meta">{x.bookingId} · {fmtDate(x.dates?.checkin, s.lang)} · {x.status}</div></Link>) : <div className="meta">No bookings yet.</div>}</div>;
    if (b.type === 'plan') return <div key={i} style={{ margin: '6px 0', background: '#fff', border: '1px solid #ECECEC', borderRadius: 14, padding: 10 }}>
      {b.title && <b style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>{b.title}</b>}
      {(b.days || []).map((d, j) => <div key={j} style={{ borderTop: j ? '1px solid #ECECEC' : 0, padding: '6px 0', fontSize: 13 }}><b style={{ color: 'var(--red)' }}>{d.title || `Day ${j + 1}`}</b><div style={{ whiteSpace: 'pre-wrap', lineHeight: '19px' }}>{d.text}</div></div>)}
      {b.note && <div className="meta" style={{ marginTop: 4 }}>{b.note}</div>}</div>;
    if (b.type === 'trips') return <div key={i} style={{ margin: '6px 0' }}>{b.items.map(t => <Link key={t.id} href={`/community/${t.id}`} style={{ display: 'block', background: '#fff', border: '1px solid #ECECEC', borderRadius: 12, padding: 8, marginBottom: 6, fontSize: 13 }}><b>{t.title}</b><div className="meta">{t.dest}{t.km != null ? ` · ${Math.round(t.km)} km` : ''} · {fmtDate(t.a, s.lang)} · {(t.members || []).length}/{t.seats} going</div></Link>)}</div>;
    if (b.type === 'moment') return <div key={i} style={{ margin: '6px 0', background: '#F0F0F0', border: '1px solid #E0E0E0', borderRadius: 14, padding: 10, fontSize: 13 }}><b>Saved to Moments · {b.moment?.title}</b>{b.moment?.place && <div className="meta">{b.moment.place}</div>}</div>;
    if (b.type === 'link') return <Link key={i} href={b.href} className="chip" style={{ margin: '4px 4px 0 0', fontSize: 12 }}>{b.label}</Link>;
    if (b.type === 'suggestions') return <div key={i} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>{b.items.map(t => <button key={t} className="chip" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => onAsk(t)}>{t}</button>)}</div>;
    return null;
  });
}

export default function Triplanner() {
  const { s, set } = useStore();
  const path = usePathname() || '/';
  const hideBtn = /^\/(guests|calendar|locale|checkout|signin|signup|newtrip|confirmed)(\/|$)|^\/hotel\/[^/]+\/room\//.test(path);
  const [open, setOpen] = useState(false), [msgs, setMsgs] = useState([]), [text, setText] = useState(''), [busy, setBusy] = useState(false);
  const list = useRef(null), input = useRef(null);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); }, [open]);
  useEffect(() => { list.current?.scrollTo({ top: 1e9, behavior: 'smooth' }); }, [msgs, busy]);
  useEffect(() => { try { const m = JSON.parse(sessionStorage.getItem('lmd.triplanner') || '[]'); setMsgs(m); } catch {} }, []);
  useEffect(() => { try { sessionStorage.setItem('lmd.triplanner', JSON.stringify(msgs.slice(-30))); } catch {} }, [msgs]);
  const ctx = { point: s.point, where: s.where, dates: s.dates, rooms: s.rooms, currency: s.currency, lang: s.lang, token: s.token, user: s.user, page: typeof location !== 'undefined' ? location.pathname : '/' };

  const send = async t => {
    const q = (t ?? text).trim(); if (!q || busy) return;
    setText(''); const next = [...msgs, { role: 'user', content: q }]; setMsgs(next); setBusy(true);
    try {
      const r = await ask(next.map(({ role, content }) => ({ role, content })), ctx);
      if (r.state) set(r.state);                      // e.g. Triplanner changed dates, guests or currency
      setMsgs(m => [...m, { role: 'assistant', content: r.reply || '', blocks: r.blocks || [] }]);
    } catch (e) { setMsgs(m => [...m, { role: 'assistant', content: e.message, blocks: [] }]); }
    setBusy(false);
  };

  return (
    <>
      {!open && !hideBtn && <button className="tp-btn" onClick={() => setOpen(true)} aria-label="Travox" style={{ position: 'fixed', right: 'max(16px, calc(50vw - 244px))', bottom: 88, zIndex: 40, width: 58, height: 58, borderRadius: '50%', background: '#141416', border: '3px solid #fff', boxShadow: '0 8px 20px rgba(20,20,22,.20)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'sp-bob 3s ease-in-out infinite' }}><Bot fill="#fff" /></button>}
      {open && <div className="tp-dlg" role="dialog" aria-label="Travox" style={{ position: 'fixed', inset: 'auto 0 0 0', zIndex: 55, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
        <div className="tp-panel" style={{ pointerEvents: 'auto', width: '100%', maxWidth: 520, height: 'min(82vh, 680px)', background: '#fafbfc', borderRadius: '24px 24px 0 0', boxShadow: '0 -18px 50px rgba(18,26,47,.22)', display: 'flex', flexDirection: 'column', overflow: 'hidden', animation: 'sp-up .25s ease-out' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'var(--hero)', borderBottom: '1px solid #E7E7E7' }}>
            <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--btn)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={24} fill="#fff" /></span>
            <b style={{ flex: 1, fontFamily: 'var(--display)', fontSize: 17 }}>Travox</b>
            {msgs.length > 0 && <button className="chip" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setMsgs([])}>New chat</button>}
            <button onClick={() => setOpen(false)} aria-label="Close" className="round"><Icon name="x" size={15} /></button>
          </div>
          <div ref={list} style={{ flex: 1, overflowY: 'auto', padding: '14px 12px' }}>
            {msgs.map((m, i) => <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
              <div style={{ maxWidth: m.blocks?.length ? '100%' : '85%', width: m.blocks?.length ? '100%' : 'auto' }}>
                {m.content && <div style={{ display: 'inline-block', background: m.role === 'user' ? 'var(--btn)' : '#fff', color: m.role === 'user' ? '#fff' : '#000', border: m.role === 'user' ? 0 : '1px solid #ECECEC', borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px', padding: '9px 12px', fontSize: 14, lineHeight: '20px', whiteSpace: 'pre-wrap' }}>{m.content}</div>}
                {m.blocks?.length > 0 && <Blocks blocks={m.blocks} onAsk={send} ctx={ctx} />}
              </div></div>)}
            {busy && <div style={{ display: 'inline-flex', gap: 4, background: '#fff', border: '1px solid #ECECEC', borderRadius: 16, padding: '12px 14px' }}>{[0, 1, 2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#D9263E', animation: `sp-dot 1s ${i * 0.15}s infinite` }} />)}</div>}
          </div>
          <form onSubmit={e => { e.preventDefault(); send(); }} style={{ display: 'flex', gap: 8, padding: '10px 12px calc(12px + env(safe-area-inset-bottom))', borderTop: '1px solid #ECECEC', background: '#fff' }}>
            <label className="sr" htmlFor="sp-in">Ask me anything</label>
            <input id="sp-in" ref={input} value={text} onChange={e => setText(e.target.value)} placeholder="Ask me anything" autoComplete="off" style={{ flex: 1, height: 46, border: '1px solid #e4e7ec', borderRadius: 14, padding: '0 14px', font: '500 15px var(--sans)', outline: 'none' }} />
            <button type="submit" aria-label="Send" disabled={!text.trim() || busy} style={{ width: 46, height: 46, borderRadius: 14, background: 'var(--btn)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: !text.trim() || busy ? 0.5 : 1 }}><Icon name="nav" size={18} color="#fff" /></button>
          </form>
        </div></div>}
    </>
  );
}
