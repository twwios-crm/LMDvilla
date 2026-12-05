'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Icon } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { money, fmtDate, dateTime, todayIso } from '@/lib/format';
import { Topbar, Tabs, Photo, Empty, Chip } from '@/components/ui';
import PaymentForm from '@/components/PaymentForm';
import { toast } from '@/components/Providers';

// FX-Port ids arrive prefixed from the app API ("fxport:lotus_beach_resort"). They need one name block per
// searched room and person, and a price confirmation if the rate moved while it was locked.
const isFxId = hotelId => String(hotelId || '').startsWith('fxport:');
const nameBlocks = (rooms, guest) => (rooms || []).map((r, i) => ({
  adults: Array.from({ length: Number(r.adults) || 1 }, (_, j) => (i === 0 && j === 0 ? { firstName: guest?.firstName || '', lastName: guest?.lastName || '' } : { firstName: '', lastName: '' })),
  children: (r.children || []).map(age => ({ firstName: '', lastName: '', age }))
}));
const STATUS = {
  CONFIRMED: ['Confirmed', '#F0F0F0', '#3B4048'],
  PROCESSING: ['Confirming', '#F5F5F5', '#D9263E'],
  FAILED: ['Could not confirm', '#F5F5F5', '#D9263E'],
  CANCELLED: ['Cancelled', '#F5F5F5', '#D9263E'],
};
const statusOf = b => STATUS[b?.status] || STATUS.CONFIRMED;

export function Checkout() {
  const { s, set, nights, guestsLabel } = useStore(); const router = useRouter();
  const p = s.pending;
  const [guest, setGuest] = useState(s.pending?.guest || { firstName: s.user?.firstName || '', lastName: s.user?.lastName || '', email: s.user?.email || '', phone: s.user?.phone || '', request: '' });
  const [names, setNames] = useState(() => nameBlocks(s.rooms, s.pending?.guest));
  const [nameErr, setNameErr] = useState(null);
  const [errors, setErrors] = useState({}), [formErr, setFormErr] = useState(''), [pre, setPre] = useState(null), [busy, setBusy] = useState(false), [accepting, setAccepting] = useState(false), [left, setLeft] = useState(null);
  useEffect(() => {
    if (!pre?.expiresAt) return;
    const end = new Date(pre.expiresAt).getTime();
    if (!end || isNaN(end)) return;
    let t;
    const tick = () => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(l); if (l === 0) { clearInterval(t); setPre(null); } };
    tick();
    t = setInterval(tick, 1000); return () => clearInterval(t);
  }, [pre]);
  if (!s.ready) return null;
  if (!p) return <><Topbar title="Checkout" back="/" /><Empty title="Nothing to book yet" body="Pick a room on any hotel page."><Link className="btn sm" href="/search" style={{ margin: '14px auto 0', width: 'fit-content' }}>Find stays</Link></Empty></>;
  const roomCount = p?.roomCount || s.rooms.length || 1;
  const isFx = isFxId(p?.hotel?.hotelId);

const total =
  pre?.price ??
  (p.rate.total ?? p.rate.price * nights) * roomCount;  // the back end's locked price wins
  const validate = () => {
    const e = {};
    if (!guest.firstName.trim()) e.firstName = 'Enter the first name';
    if (!guest.lastName.trim()) e.lastName = 'Enter the last name';
    if (!/^\S+@\S+\.\S+$/.test(guest.email)) e.email = 'Enter a valid email';
    if (!/^\+?[0-9 ]{8,15}$/.test(guest.phone)) e.phone = 'Enter a valid mobile number';
    setErrors(e); return !Object.keys(e).length;
  };
  const setName = (ri, kind, j, k, v) => setNames(ns => ns.map((r, i) => i !== ri ? r : ({ ...r, [kind]: r[kind].map((x, idx) => idx !== j ? x : { ...x, [k]: v }) })));
  const prebook = async () => {
    if (!validate()) return;
    if (isFx && names.some(r => [...r.adults, ...r.children].some(x => !x.firstName.trim() || !x.lastName.trim()))) {
      setNameErr('Enter the first and last name of every guest.'); return;
    }
    setNameErr(null);
    if (!s.user) {
  set({ pending: { ...p, guest } });
  toast('Log in to confirm your stay');
  return router.push('/account?next=/checkout');
}
    setBusy(true);
    const body = {
      offerId: p.rate.offerId,
      hotelId: p.hotel.hotelId,
      guest,
      price: total,
      roomCount,
      occupancies: p.occupancies
    };
    if (isFx) body.rooms = names.map(r => ({
      adults: r.adults.map(a => ({ first_name: a.firstName.trim(), last_name: a.lastName.trim() })),
      children: r.children.map(c => ({ first_name: c.firstName.trim(), last_name: c.lastName.trim(), age: Number(c.age) })),
    }));
    try {
      const r = await api.prebook(body);
      set({ pending: { ...p, guest } });
      setPre(r);      // the locked price, expiry and payment options come from the back end
    }
    catch (e) { if (e.status === 401) { set({ token: null, pending: { ...p, guest } }); toast('Please log in again'); router.push('/account?next=/checkout'); } else { setFormErr(e.message); toast(e.message); } } setBusy(false);
  };
  const acceptPrice = async () => {
    setAccepting(true);
    try {
      const r = await api.acceptPrice({ prebookId: pre.prebookId, acceptedAmount: pre.price });
      setPre(x => ({ ...x, price: r.price ?? x.price, priceChanged: false }));
      toast('New total accepted');
    } catch (e) { toast(e.message); }
    setAccepting(false);
  };
  const demoPaid = async () => { const b = await api.book({ prebookId: pre.prebookId, transactionId: pre.transactionId, guest, hotel: p.hotel, room: p.room, rate: p.rate, price: total, currency: s.currency, dates: s.dates, roomCount, occupancies: p.occupancies }); set({ pending: null }); router.push(`/confirmed/${b.bookingId}`); };
  const F = ({ k, label, type = 'text', ...rest }) => <div key={k}><label className="lbl" htmlFor={k}>{label}</label><input id={k} className="field" type={type} value={guest[k]} onChange={e => setGuest(g => ({ ...g, [k]: e.target.value }))} aria-invalid={!!errors[k]} {...rest} />{errors[k] && <div role="alert" style={{ color: '#C8102E', fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>{errors[k]}</div>}</div>;
  return (
    <>
      <Topbar title="Confirm your stay" />
      {left != null && <div style={{ margin: '12px 16px 0', background: '#F5F5F5', borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ background: '#D9263E', color: '#fff', borderRadius: 8, padding: '4px 8px', fontSize: 13, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span><span style={{ fontSize: 13 }}>{left ? 'Price locked for you. Finish booking before the timer ends.' : 'The price lock ended. Tap Continue to lock the latest price.'}</span></div>}
      <section className="card" style={{ margin: '12px 16px 0', padding: 12, display: 'flex', gap: 12 }}>
        <Photo url={p.hotel.photo} h={84} style={{ width: 84, flex: '0 0 auto' }} />
        <div style={{ minWidth: 0 }}><b style={{ fontSize: 15 }}>{p.hotel.name}</b><div className="meta">{p.room.name} · {p.rate.boardName}</div>
          <div style={{ fontSize: 13, marginTop: 6, fontWeight: 600 }}>{fmtDate(s.dates.checkin, s.lang)} → {fmtDate(s.dates.checkout, s.lang)}</div><div className="meta">{nights} night{nights > 1 ? 's' : ''} · {guestsLabel}</div>
          <span className="tag save" style={{ marginTop: 6 }}>{p.rate.refundable ? `Free cancellation till ${dateTime(p.rate.freeCancelUntil, s.lang) || 'check-in'}` : 'Non-refundable'}</span></div>
      </section>
      <section className="card" style={{ margin: '12px 16px 0', padding: 16 }}>
        <h2 className="h2" style={{ fontSize: 17 }}>Guest details</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>{F({ k: "firstName", label: "First name", autoComplete: "given-name" })}{F({ k: "lastName", label: "Last name", autoComplete: "family-name" })}</div>
        {F({ k: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "name@email.com" })}
        {F({ k: "phone", label: "Mobile number", type: "tel", autoComplete: "tel", placeholder: "+91 98XXX XXXXX" })}
        {F({ k: "request", label: "Special request (optional)", placeholder: "Late check-in, extra pillow" })}
        <div className="meta" style={{ marginTop: 8 }}>Booking details come to your email and phone.</div>
      </section>
      {isFx && <section className="card" style={{ margin: '12px 16px 0', padding: 16 }}>
        <h2 className="h2" style={{ fontSize: 17 }}>Guest names</h2>
        <div className="meta">The hotel needs every guest’s name exactly as it appears on their ID.</div>
        {names.map((r, i) => <div key={i} style={{ marginTop: 12 }}>
          <b style={{ fontSize: 13 }}>Room {i + 1}</b>
          {r.adults.map((a, j) => <div key={'a' + j} style={{ marginTop: 8 }}>
            <div className="meta">Adult {j + 1}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 4 }}>
              <input className="field" placeholder="First name" value={a.firstName} onChange={e => setName(i, 'adults', j, 'firstName', e.target.value)} aria-label={`Room ${i + 1} adult ${j + 1} first name`} />
              <input className="field" placeholder="Last name" value={a.lastName} onChange={e => setName(i, 'adults', j, 'lastName', e.target.value)} aria-label={`Room ${i + 1} adult ${j + 1} last name`} />
            </div>
          </div>)}
          {r.children.map((c, j) => <div key={'c' + j} style={{ marginTop: 8 }}>
            <div className="meta">Child {j + 1} · age {c.age}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 4 }}>
              <input className="field" placeholder="First name" value={c.firstName} onChange={e => setName(i, 'children', j, 'firstName', e.target.value)} aria-label={`Room ${i + 1} child ${j + 1} first name`} />
              <input className="field" placeholder="Last name" value={c.lastName} onChange={e => setName(i, 'children', j, 'lastName', e.target.value)} aria-label={`Room ${i + 1} child ${j + 1} last name`} />
            </div>
          </div>)}
        </div>)}
        {nameErr && <div role="alert" style={{ color: '#C8102E', fontSize: 12.5, fontWeight: 600, marginTop: 8 }}>{nameErr}</div>}
      </section>}
      <section className="card" style={{ margin: '12px 16px 0', padding: 16 }}>
        <h2 className="h2" style={{ fontSize: 17, marginBottom: 6 }}>Price details</h2>
        <div className="row"><span style={{ color: '#000' }}>{p.room.name}, {nights} night{nights > 1 ? 's' : ''}</span><span>{money(total, pre?.currency || p.rate.currency || s.currency, s.lang)}</span></div>
        {s.currency !== 'INR' && <div className="meta" style={{ marginTop: 4 }}>You are charged {money(total, 'INR', 'en-IN', true)} (Indian rupees). Amounts in {s.currency} are approximate.</div>}
        <div className="row" style={{ marginTop: 4 }}><b style={{ fontSize: 16 }}>Total</b><b style={{ fontSize: 20 }}>{money(total, pre?.currency || p.rate.currency || s.currency, s.lang)}</b></div>
        <div className="meta" style={{ marginTop: 6 }}>True last minute price. Nothing added at payment.</div>
      </section>
      <section className="card" style={{ margin: '12px 16px 0', padding: 16 }}>
        <h2 className="h2" style={{ fontSize: 17, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="lock" size={18} color="#3B4048" />Payment</h2>
        {pre && pre.priceChanged ? (
          <div style={{ border: '1px solid #E7E7E7', background: '#F5F5F5', borderRadius: 14, padding: 14 }}>
            <b style={{ fontSize: 15 }}>The hotel changed its price</b>
            <div className="meta" style={{ marginTop: 4, lineHeight: '18px' }}>This rate moved while we locked it. Accept the new total to continue, or go back and pick another room.</div>
            <div className="row" style={{ marginTop: 10 }}><span>New total</span><b style={{ fontSize: 18 }}>{money(pre.price, pre.currency || s.currency, s.lang)}</b></div>
            <button className="btn" style={{ width: '100%', marginTop: 10 }} disabled={accepting} onClick={acceptPrice}>{accepting ? 'Confirming…' : 'Accept new total and continue'}</button>
          </div>
        ) : pre ? <>
          {/* Nuitee is merchant of record: show exactly what its card form charges (to the paise, in its currency). */}
          {pre.paymentProvider === 'nuitee' && pre.payableAmount != null && <div style={{ border: '1px solid #E7E7E7', background: '#F5F5F5', borderRadius: 12, padding: '10px 12px', marginBottom: 10, fontSize: 13 }}>
            You will be charged <b>{new Intl.NumberFormat(s.lang || undefined, { style: 'currency', currency: pre.payableCurrency || 'INR' }).format(pre.payableAmount)}</b> now, paid securely.</div>}
          <PaymentForm prebook={pre} onDemoPaid={demoPaid} guest={guest} />
        </> : <div className="meta">Enter guest details and tap Continue to open the secure payment form.</div>}
      </section>
      {formErr && <div role="alert" style={{ margin: '14px 20px 0', padding: '10px 12px', borderRadius: 12, background: '#FDECEE', border: '1px solid #F3B6BF', color: '#C8102E', fontSize: 13.5, fontWeight: 600 }}>{formErr}</div>}
      <div className="meta" style={{ padding: '14px 20px 0', lineHeight: '18px' }}>By booking you agree to the hotel’s house rules, the cancellation policy and our <Link href="/policy/terms" style={{ color: '#000' }}>Terms</Link>.</div>
      <div style={{ height: 20 }} />
      {!pre && <div className="sticky-bar"><div style={{ flex: 1 }}><b style={{ fontSize: 20 }}>{money(total, p.rate.currency || s.currency, s.lang)}</b><div className="meta">Total · secure payment</div></div><button className="btn" disabled={busy} onClick={prebook}>{busy ? 'Locking price…' : 'Continue to payment'}</button></div>}
    </>
  );
}

export function Complete() {   // returnUrl from the payment SDK
  const qp = useSearchParams(); const { s, set } = useStore(); const router = useRouter(); const [err, setErr] = useState(null);
  useEffect(() => {
    if (!s.ready) return;
    const p = s.pending;
    // The back end verifies the payment with the gateway and then books. For FX-Port the booking can come
    // back PROCESSING (the hotel confirms a few seconds later); /confirmed keeps polling its status.
    api.book({ prebookId: qp.get('prebookId'), method: qp.get('method') || undefined, transactionId: qp.get('transactionId'), signature: qp.get('signature') || undefined, guest: p?.guest, hotel: p?.hotel, room: p?.room, rate: p?.rate, dates: s.dates, currency: s.currency })
      .then(b => { set({ pending: null }); router.replace(`/confirmed/${b.bookingId}`); }).catch(e => setErr(e.message));
  }, [s.ready]);
  return <><Topbar title="Confirming your booking" />{err
    ? <Empty title="We couldn’t confirm the booking" body={`${err} If money was taken it is refunded automatically. Keep this reference for support: ${qp.get('prebookId') || '—'}.`}><Link className="btn sm" href="/trips" style={{ margin: '14px auto 0', width: 'fit-content' }}>Check my trips</Link></Empty>
    : <Empty title="Confirming your booking…" body="This takes a few seconds. Please don’t close this page." />}</>;
}

export function Confirmed({ id }) {
  const { s } = useStore(); const [b, setB] = useState(null);
  useEffect(() => {
    if (!s.ready) return;
    let stop = false, tries = 0, timer;
    const load = async () => {
      try {
        const x = await api.booking(id);
        if (stop) return;
        setB(x);
        if (x.status === 'PROCESSING' && tries < 45) { tries += 1; timer = setTimeout(load, 2000); } // 2s, up to 90s
      } catch { if (!stop) setB(false); }
    };
    load();
    return () => { stop = true; clearTimeout(timer); };
  }, [s.ready, id]);
  if (b === false) return <><Topbar title="Booking" back="/trips" /><Empty title="Booking not found" body="Check Trips or contact support." /></>;
  const pending = b?.status === 'PROCESSING', failed = b?.status === 'FAILED', cancelled = b?.status === 'CANCELLED';
  const tone = failed || cancelled ? '#D9263E' : pending ? '#D9263E' : '#3B4048';
  return (
    <>
      <section className="hero" style={{ textAlign: 'center', padding: '36px 20px 52px' }}>
        <span style={{ width: 64, height: 64, borderRadius: '50%', background: tone, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={failed || cancelled ? 'warn' : pending ? 'clock' : 'check'} size={pending ? 30 : 32} color="#fff" sw={2.4} /></span>
        <h1 style={{ margin: '16px 0 6px', fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em' }}>{failed ? 'We couldn’t confirm this booking' : cancelled ? 'This booking was cancelled' : pending ? 'Payment received. Confirming your hotel…' : 'You’re booked. See you soon!'}</h1>
        <p style={{ margin: 0, fontSize: 14, color: '#fff' }}>{failed || cancelled ? 'Our team has been alerted. If money was taken it will be refunded automatically.' : pending ? 'The hotel is confirming your stay. This page updates by itself; you can also check Trips later.' : `Booking ID ${id} · details sent to your email and phone`}</p>
      </section>
      {b && <section className="card" style={{ margin: '-28px 16px 0', padding: 16, position: 'relative' }}>
        <b style={{ fontSize: 16 }}>{b.hotel?.name}</b><div className="meta">{b.room?.name} · {b.rate?.boardName}</div>
        <div className="row" style={{ marginTop: 8 }}><span>Check-in</span><b>{fmtDate(b.dates?.checkin, s.lang)} · from {b.hotel?.checkIn || '—'}</b></div>
        <div className="row"><span>Check-out</span><b>{fmtDate(b.dates?.checkout, s.lang)}</b></div>
        <div className="row"><span>Paid</span><b>{money(b.price, b.currency, s.lang)}</b></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 12 }}>
          <Link className="btn sm" href={`/hotel/${b.hotel?.hotelId}/map`}><Icon name="nav" size={16} color="#fff" />Directions</Link>
          <Link className="btn sm ghost" href={`/trips/${id}`}>Manage booking</Link>
          {b.voucherUrl && <a className="btn sm ghost" href={b.voucherUrl} target="_blank" rel="noopener noreferrer" style={{ gridColumn: '1 / -1' }}><Icon name="file" size={16} />View voucher</a>}
        </div>
      </section>}
      <section className="card" style={{ margin: '12px 16px 0', padding: 16 }}><b>At check-in</b><div className="meta" style={{ fontSize: 14, lineHeight: '20px', marginTop: 4 }}>Show your booking ID and a government photo ID at the front desk.</div></section>
      <section className="mission" style={{ marginTop: 12 }}>
        <div style={{ fontSize: 21, lineHeight: '23px', fontWeight: 900, letterSpacing: '-0.045em' }}>Tonight, you helped build a greener world.</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 6, marginTop: 12 }}>{[['leaf', 'A night brought to life'], ['globe', 'Carbon impact, lowered'], ['trend', 'Real impact, today']].map(([k, t]) => <div key={t} style={{ background: '#fff', border: '1px solid #E0E0E0', borderRadius: 12, padding: '9px 6px', textAlign: 'center' }}><Icon name={k} size={16} color="#3B4048" /><b style={{ display: 'block', fontSize: 11, lineHeight: '13px', marginTop: 4 }}>{t}</b></div>)}</div>
        <Link href="/mission" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10, fontSize: 13, fontWeight: 800, color: '#3B4048' }}>See our mission <Icon name="chev" size={14} color="#3B4048" /></Link>
      </section>
      <div style={{ height: 24 }} /><Tabs />
    </>
  );
}

export function Trips() {
  const { s } = useStore(); const [list, setList] = useState(null), [tab, setTab] = useState('Upcoming');
  useEffect(() => {
  if (!s.ready) return;

  if (!s.user) {
    setList([]);
    return;
  }

  api.bookings()
    .then(setList)
    .catch(() => setList([]));
}, [s.ready, s.user]);
  const today = todayIso();
  const end = b => b.dates?.checkout || String(b.createdAt || '').slice(0, 10); // older orders have no stay dates: use the booking date
  const shown = (list || []).filter(b => tab === 'Cancelled' ? b.status === 'CANCELLED' : tab === 'Completed' ? b.status !== 'CANCELLED' && end(b) < today : b.status !== 'CANCELLED' && !(end(b) < today));
  return (
    <>
      <section className="hero" style={{ padding: '18px 20px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span className="logo" style={{ width: 52, height: 52, borderRadius: '50%', fontSize: 18 }}>{(s.user?.firstName || 'G')[0]}</span>
          <div><div style={{ fontSize: 18, fontWeight: 800 }}>Hi, {s.user?.firstName || 'there'}</div><div className="meta">{s.user ? s.user.contact || s.user.email || s.user.phone || '' : 'Log in to see all your trips'}</div></div>
          <Link href="/account" style={{ marginLeft: 'auto', background: '#fff', border: '1px solid #E7E7E7', borderRadius: 10, padding: '7px 12px', fontSize: 13, fontWeight: 700 }}>{s.user ? 'Edit' : 'Log in'}</Link></div>
      </section>
      <div className="chips" style={{ padding: '14px 16px 0' }}>{['Upcoming', 'Completed', 'Cancelled'].map(t => <Chip key={t} on={tab === t} onClick={() => setTab(t)}>{t}</Chip>)}</div>
      <section style={{ padding: '14px 16px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!list && <div className="skeleton" style={{ height: 220, borderRadius: 18 }} />}
        {list && !shown.length && <Empty title="No trips yet" body="Your next last minute stay is one search away."><Link className="btn sm" href="/" style={{ margin: '14px auto 0', width: 'fit-content' }}>Find stays</Link></Empty>}
        {shown.map(b => { const [label, bg, fg] = statusOf(b); return <div key={b.bookingId} className="card" style={{ overflow: 'hidden' }}>
          <div style={{ position: 'relative' }}><Photo url={b.hotel?.photo} h={130} style={{ borderRadius: 0 }} /><span className="tag" style={{ position: 'absolute', top: 10, left: 10, background: bg, color: fg }}>{label}</span></div>
          <div style={{ padding: '14px 16px 16px' }}><b style={{ fontSize: 16 }}>{b.hotel?.name}</b><div className="meta">{b.dates?.checkin ? `${fmtDate(b.dates.checkin, s.lang)} → ${fmtDate(b.dates.checkout, s.lang)}` : `Booked on ${fmtDate(String(b.createdAt || '').slice(0, 10), s.lang)}`}{b.room?.name ? ` · ${b.room.name}` : ''}</div><div className="meta">Booking ID {b.bookingId}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 12 }}><Link className="btn sm" href={`/hotel/${b.hotel?.hotelId}/map`}>Directions</Link><Link className="btn sm ghost" href={`/trips/${b.bookingId}`}>Manage</Link></div></div>
        </div>; })}
      </section>
      <section className="card" style={{ margin: '18px 16px 24px', padding: '4px 16px' }}>{[['heart', 'Saved stays', '/saved'], ['users', 'Rooms and guests', '/guests'], ['coin', 'Currency and language', '/locale'], ['help', 'Help center', '/help'], ['file', 'Policies', '/policy/terms'], ['building', 'About us', '/about']].map(([k, t, h]) => <Link key={t} href={h} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '1px solid #ECECEC', fontSize: 14, fontWeight: 600 }}><span style={{ width: 34, height: 34, borderRadius: 10, background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={k} size={18} /></span>{t}<Icon name="chev" size={16} color="#8a92a1" style={{ marginLeft: 'auto' }} /></Link>)}</section>
      <Tabs />
    </>
  );
}

export function Manage({ id }) {
  const { s } = useStore(); const [b, setB] = useState(null), [name, setName] = useState({ firstName: '', lastName: '' }), [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!s.ready) return;
    if (!s.user) { setErr('login'); return; }
    api.booking(id).then(x => { setB(x); setName({ firstName: x.guest?.firstName || '', lastName: x.guest?.lastName || '' }); }).catch(e => setErr(e.message || 'Booking not found'));
  }, [s.ready, s.user, id]);
  if (err) return <><Topbar title="Manage booking" back="/trips" /><Empty title={err === 'login' ? 'Log in to manage this booking' : 'We could not open this booking'} body={err === 'login' ? 'Bookings are linked to the account you booked with.' : err}><Link className="btn sm" href={err === 'login' ? `/signin?next=/trips/${id}` : '/trips'} style={{ margin: '14px auto 0', width: 'fit-content' }}>{err === 'login' ? 'Log in' : 'Back to my trips'}</Link></Empty></>;
  if (!b) return <><Topbar title="Manage booking" back="/trips" /><div className="skeleton" style={{ height: 200, margin: 16, borderRadius: 16 }} /></>;
  const [label, bg, fg] = statusOf(b);
  const cancelled = b.status === 'CANCELLED';
  const cancel = async () => { if (!confirm('Cancel this booking?')) return; setBusy(true); try { const x = await api.cancel(id); setB(x); toast(x.refund?.pending ? 'Cancellation requested. Refund initiated.' : 'Booking cancelled.'); } catch (e) { toast(e.message); } setBusy(false); };
  const amend = async () => { if (!name.firstName.trim() || !name.lastName.trim()) return toast('Enter the full guest name'); setBusy(true); try { setB(await api.amend(id, name)); toast('Guest name updated'); } catch (e) { toast(e.message); } setBusy(false); };
  const invoice = async () => {
    const tab = window.open('', '_blank');               // opened now, so pop-up blockers allow it
    try { const url = URL.createObjectURL(await api.invoice(id)); if (tab) tab.location = url; else window.location = url; }
    catch (e) { tab?.close(); toast(e.message); }
  };
  const steps = b.refund?.steps?.length ? b.refund.steps : ['Cancellation requested', 'Approved by hotel', 'Refund sent', 'Reached your account'];
  const done = b.refund?.steps?.length || 0;
  return (
    <>
      <Topbar title="Manage booking" sub={`Booking ID ${id}`} back="/trips" />
      <section className="card" style={{ margin: 16, padding: 12, display: 'flex', gap: 12 }}><Photo url={b.hotel?.photo} h={80} style={{ width: 80, flex: '0 0 auto' }} /><div><b>{b.hotel?.name}</b><div className="meta">{b.dates?.checkin ? `${fmtDate(b.dates.checkin, s.lang)} → ${fmtDate(b.dates.checkout, s.lang)}` : `Booked on ${fmtDate(String(b.createdAt || '').slice(0, 10), s.lang)}`}{b.room?.name ? ` · ${b.room.name}` : ''}</div><span className="tag" style={{ marginTop: 6, background: bg, color: fg }}>{label}</span></div></section>
      {b.status === 'PROCESSING' && <section className="block"><div style={{ border: '1px solid #E7E7E7', background: '#F5F5F5', borderRadius: 14, padding: 12, display: 'flex', gap: 10 }}><Icon name="clock" size={18} color="#000" /><span style={{ fontSize: 13, lineHeight: '19px' }}>The hotel is still confirming this stay. We will email you as soon as it is confirmed. Do not pay again.</span></div></section>}
      {b.voucherUrl && <section className="block"><h2 className="h2">Voucher</h2><div className="meta" style={{ fontSize: 13, margin: '4px 0 10px' }}>Show this at the front desk.</div><a className="btn sm ghost" href={b.voucherUrl} target="_blank" rel="noopener noreferrer" style={{ width: 'fit-content' }}><Icon name="file" size={16} />View voucher</a></section>}
      {b.status !== 'CANCELLED' && <section className="block"><h2 className="h2">Edit guest name</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}><div><label className="lbl" htmlFor="fn">First name</label><input id="fn" className="field" value={name.firstName} onChange={e => setName(n => ({ ...n, firstName: e.target.value }))} /></div><div><label className="lbl" htmlFor="ln">Last name</label><input id="ln" className="field" value={name.lastName} onChange={e => setName(n => ({ ...n, lastName: e.target.value }))} /></div></div>
        <button className="btn sm" style={{ marginTop: 12 }} disabled={busy} onClick={amend}>Save name</button></section>}
      <section className="block"><h2 className="h2">Invoice</h2><div className="meta" style={{ fontSize: 13, margin: '4px 0 10px' }}>Download a tax invoice for this stay.</div><button className="btn sm ghost" onClick={invoice} style={{ width: 'fit-content' }}>Download invoice</button></section>
      {cancelled ? <section className="block"><h2 className="h2" style={{ marginBottom: 8 }}>Refund status</h2>{steps.map((t, i) => <div key={t} style={{ display: 'flex', gap: 10, padding: '8px 0' }}><span style={{ width: 22, height: 22, borderRadius: '50%', background: i < done ? '#3B4048' : '#ECECEC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i < done && <Icon name="check" size={12} color="#fff" sw={2.4} />}</span><b style={{ fontSize: 14 }}>{t}</b></div>)}
          {b.refund?.amount != null && <div className="row" style={{ marginTop: 8 }}><span>Refund amount</span><b>{money(b.refund.amount, b.currency, s.lang)}</b></div>}
          {b.refund?.pending && <div className="meta" style={{ marginTop: 4 }}>Refund initiated. Card refunds reach your account in 5–7 working days.</div>}
        </section> : null}
    </>
  );
}
