'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { CONFIG } from '@/lib/config';
import { Topbar, Tabs } from '@/components/ui';
import Ending from '@/components/Ending';
import { toast } from '@/components/Providers';

const Serif = ({ c = '#3B4048', children }) => <span className="serif" style={{ color: c }}>{children}</span>;

const withNext = (path, qs = '') => { const n = new URLSearchParams(qs).get('next'); return n && n.startsWith('/') ? `${path}?next=${encodeURIComponent(n)}` : path; };

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const PHONE_RE = /^\+?[0-9 ]{8,15}$/;
const FieldError = ({ id, children }) => children ? <div id={`${id}-err`} role="alert" style={{ color: '#000', fontSize: 12, marginTop: 4 }}>{children}</div> : null;

export function Account() {
  const { s, set } = useStore();
  const [qs, setQs] = useState('');
  useEffect(() => { setQs(window.location.search); }, []);
  if (!s.ready) {
  return (
    <>
      <Topbar title="Account" back="/" />
      <div className="meta" style={{ padding: 20 }}>
        Loading account...
      </div>
      <Tabs />
    </>
  );
}
  if (s.user) return (<><Topbar title="Account" back="/" /><section style={{ padding: 16 }}><b style={{ fontSize: 18 }}>Hi, {s.user?.firstName || 'there'}</b><div className="meta">{s.user?.contact}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
  <Link className="btn ghost" href="/profile">Edit profile</Link>
  <Link className="btn ghost" href="/trips">My trips</Link><Link className="btn ghost" href="/community">Join travel</Link><Link className="btn ghost" href="/moments">Moments</Link><Link className="btn ghost" href="/saved">Saved stays</Link><Link className="btn ghost" href="/locale">Currency and language</Link><button className="btn ghost" onClick={() => { set({ token: null, user: null }); toast('Logged out'); }}>Log out</button></div></section><Tabs /></>);
  return (<>
    <section className="hero auth-hero"><Link className="back" href="/" aria-label="Back" style={{ background: '#fff' }}><Icon name="back" size={18} sw={2} /></Link>
      <h1 style={{ margin: '20px 0 6px', fontFamily: 'var(--display)', fontSize: 26, fontWeight: 700 }}>Log in or <Serif c="#fff">sign up</Serif></h1><p className="meta" style={{ margin: 0, fontSize: 14 }}>Track your trips and get your last minute deals faster.</p></section>
    <section className="card auth-card">
      <h2 className="h2" style={{ fontSize: 17 }}>Sign in to continue</h2>
      <p className="meta" style={{ margin: '6px 0 0', fontSize: 14 }}>Your trips, saved stays and last minute deals, in one place.</p>
      <Link className="btn" href={withNext('/signin', qs)} style={{ width: '100%', marginTop: 16 }}>Sign in</Link>
      <Link className="btn ghost" href={withNext('/signup', qs)} style={{ width: '100%', marginTop: 10 }}>Create account</Link>
      {CONFIG.OTP_LOGIN && <div className="meta" style={{ marginTop: 14, textAlign: 'center', fontSize: 'clamp(10px,3.3vw,13px)', whiteSpace: 'nowrap' }}>Prefer no password? <Link href={withNext('/verify', qs)} style={{ color: '#000', fontWeight: 700 }}>Sign in with a one-time code</Link></div>}
      <div className="meta" style={{ marginTop: 14 }}>By continuing you agree to our <Link href="/policy/terms" style={{ color: '#000' }}>Terms</Link> and <Link href="/policy/privacy" style={{ color: '#000' }}>Privacy policy</Link>.</div>
    </section><div style={{ height: 24 }} /><Tabs /></>);
}

export function Partner() {
  const [f, setF] = useState({ property: '', city: '', name: '', phone: '', email: '', type: 'Hotel', rooms: '' }), [busy, setBusy] = useState(false), [ok, setOk] = useState(false), [err, setErr] = useState('');
  const [errs, setErrs] = useState({});
  const setVal = (k, v) => { setF(x => ({ ...x, [k]: v })); if (errs[k]) setErrs(x => ({ ...x, [k]: '' })); };
  const submit = async () => {
    const e = {};
    if (!f.property.trim()) e.property = 'Enter your property name';
    if (!f.city.trim()) e.city = 'Enter the city your property is in';
    if (!f.name.trim()) e.name = 'Enter your name';
    if (!f.phone.trim()) e.phone = 'Enter your mobile number'; else if (!PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid mobile number, 8 to 15 digits';
    if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email, like name@email.com';
    setErrs(e);
    if (Object.keys(e).length) { setErr(''); return; }
    setErr(''); setBusy(true); try { await api.partnerLead(f); setOk(true); } catch (e2) { setErr(e2.message); } setBusy(false);
  };
  const field = (k, l, p = {}) => <div key={k}><label className="lbl" htmlFor={k}>{l}</label><input id={k} className="field" value={f[k]} onChange={e => setVal(k, e.target.value)} aria-invalid={errs[k] ? 'true' : undefined} aria-describedby={errs[k] ? `${k}-err` : undefined} style={errs[k] ? { borderColor: '#000' } : undefined} {...p} /><FieldError id={k}>{errs[k]}</FieldError></div>;
  return (<>
    <section className="hero" style={{ padding: '16px 20px 28px' }}><Link className="back" href="/" aria-label="Back" style={{ background: '#fff' }}><Icon name="back" size={18} sw={2} /></Link>
      <h1 style={{ margin: '18px 0 8px', fontFamily: 'var(--display)', fontSize: 28, lineHeight: 1.22, fontWeight: 700 }}><Serif c="#fff">Partner</Serif> with us,<br />list your <Serif c="#fff">property</Serif>.</h1>
      <p style={{ margin: 0, fontSize: 14, color: '#fff' }}>Connect travellers nearby with your last minute availability, anywhere in the world.</p></section>
    <section style={{ padding: '20px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>{[['bolt', 'Guests who book today', 'Reach travellers looking for a stay right now.'], ['tag', 'You control the price', 'Set your last minute rate and when it starts.'], ['coin', 'No listing fee', 'Pay a commission only when you get a booking.'], ['refund', 'Works with your tools', 'Connect your channel manager or update by hand.'], ['cal', 'Paid every week', 'Clear statements and weekly payouts.'], ['chat', 'A real partner manager', 'One person to call, any time.']].map(([k, t, d]) => <div key={t} className="card" style={{ padding: 16, display: 'flex', gap: 12 }}><span style={{ width: 40, height: 40, borderRadius: 12, background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name={k} color="#000" /></span><span><b style={{ display: 'block', fontSize: 15 }}>{t}</b><span className="meta" style={{ fontSize: 13 }}>{d}</span></span></div>)}</section>
    <section className="card" style={{ margin: '20px 16px 0', padding: 16, background: '#F5F5F5', borderColor: '#E7E7E7' }}><h2 className="h2">Register your property</h2>
      {[['1', 'Create your partner account'], ['2', 'Add your property, rooms and prices'], ['3', 'We verify and approve, then you go live']].map(([n, t]) => <div key={n} style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 }}><span style={{ width: 24, height: 24, borderRadius: '50%', background: '#D9263E', color: '#fff', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>{n}</span><span style={{ fontSize: 14 }}>{t}</span></div>)}
      <a className="btn amber" href={CONFIG.PARTNER_URL} target="_blank" rel="noopener" style={{ width: '100%', marginTop: 16 }}>Register or log in as partner</a>
      <div className="meta" style={{ marginTop: 8 }}>Already a partner? Use the same link to manage rooms, prices and bookings.</div></section>
    <section className="card" style={{ margin: '12px 16px 0', padding: 16 }}><h2 className="h2">Prefer a call?</h2>
      {ok ? <div style={{ padding: '16px 0' }}><b>Thank you!</b><div className="meta" style={{ fontSize: 14 }}>Our partner team will call you within 24 hours.</div></div> : <>
        {field('property', 'Property name')}{field('city', 'City')}<div><label className="lbl" htmlFor="type">Property type</label><select id="type" className="field" value={f.type} onChange={e => setF(x => ({ ...x, type: e.target.value }))}>{['Hotel', 'Resort', 'Villa', 'Homestay & BnB', 'Camp', 'Apartment'].map(t => <option key={t}>{t}</option>)}</select></div>
        {field('rooms', 'Number of rooms', { inputMode: 'numeric' })}{field('name', 'Your name', { autoComplete: 'name' })}{field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel' })}{field('email', 'Email', { type: 'email', autoComplete: 'email' })}
        {err && <div role="alert" style={{ color: '#000', fontSize: 13, marginTop: 8 }}>{err}</div>}<button className="btn amber" style={{ width: '100%', marginTop: 16 }} disabled={busy} onClick={submit}>{busy ? 'Sending…' : 'Partner with us'}</button></>}</section>
    <Ending /><Tabs /></>);
}

const VISION = [['2027', 'Every major city', 'True last minute stays live in every major city on every continent.'], ['2028', 'Partners on the mission', 'Every partner hotel tracks the nights it brings to life with LMD.'], ['2029', 'Climate on every booking', 'Each stay shows its carbon impact, right on the confirmation.'], ['2030', 'The way the world books tonight', 'LMD becomes the first place travellers open when plans change.'], ['2031', 'Sustainable hospitality, at global scale', 'A world where every night of hospitality finds its purpose.']];
export function Mission() {
  return (<>
    <Topbar title="Our mission" back="/" />
    <section style={{ background: '#F2F2F2', padding: '28px 18px 30px', borderBottom: '1px solid #E0E0E0' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: 30, lineHeight: 1.22, letterSpacing: '-0.01em' }}>Transforming <Serif>hospitality</Serif> by connecting <Serif>last minute</Serif> stays.</h1>
      <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: '20px', color: '#000' }}>Every night, hotels hold availability that travellers nearby are searching for. Last Minutes Deal connects the two, in real time, on one specialised platform.</p></section>
    <section style={{ padding: '26px 18px 0' }}><h2 className="h2" style={{ marginBottom: 6 }}>How we connect travellers with nearby true stays</h2>
      {[['building', 'Hotels share tonight’s rooms', 'Hotels, resorts, homestays and BnBs put their last minute availability live on LMD.'], ['loc', 'We match nearby travellers', 'Our platform reads where you are and what you need, then shows true live deals around you first.'], ['bed', 'The room becomes a stay', 'You book in seconds. Tonight’s availability becomes a real stay.']].map(([k, t, d]) => <div key={t} style={{ display: 'flex', gap: 12, padding: '14px 0', borderTop: '1px solid #ECECEC' }}><span style={{ width: 40, height: 40, borderRadius: 12, background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name={k} color="#000" /></span><span><b style={{ display: 'block', fontSize: 16 }}>{t}</b><span className="meta" style={{ fontSize: 13 }}>{d}</span></span></div>)}</section>
    <section style={{ padding: '22px 18px 0' }}><h2 className="h2" style={{ marginBottom: 10 }}>Climate impact</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>{[['leaf', 'CO₂', 'Carbon impact, lowered'], ['bolt', 'Energy', 'Already running, put to use'], ['building', '0', 'New buildings needed']].map(([k, v, l]) => <div key={l} style={{ background: '#F4F4F4', border: '1px solid #E0E0E0', borderRadius: 16, padding: '12px 8px', textAlign: 'center' }}><Icon name={k} size={18} color="#3B4048" /><div style={{ fontSize: 15, fontWeight: 900, color: '#3B4048', marginTop: 6 }}>{v}</div><div style={{ fontSize: 11, lineHeight: '13px', color: '#000' }}>{l}</div></div>)}</div></section>
    <section id="vision" style={{ margin: '24px 18px 0', borderRadius: 24, padding: '20px 16px 6px', background: '#F5F5F5', border: '1px solid #E7E7E7' }}>
      <div style={{ fontSize: 24, lineHeight: '25px', fontWeight: 900, letterSpacing: '-0.05em', marginBottom: 16 }}>Our 5-year vision</div>
      {VISION.map(([y, t, d], i) => <div key={y} style={{ display: 'flex', gap: 12 }}><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span style={{ width: 14, height: 14, borderRadius: '50%', background: i === VISION.length - 1 ? '#D9263E' : '#fff', border: '3px solid #D9263E', marginTop: 3 }} />{i < VISION.length - 1 && <span style={{ flex: 1, width: 2, background: '#E7E7E7', margin: '2px 0' }} />}</div><div style={{ paddingBottom: 16 }}><span style={{ fontSize: 12, fontWeight: 900, color: '#000' }}>{y}</span><b style={{ display: 'block', fontSize: 16 }}>{t}</b><span className="meta" style={{ fontSize: 13 }}>{d}</span></div></div>)}</section>
    <Ending /><Tabs /></>);
}

export function About() {
  return (<><Topbar title="About us" back="/" />
    <section style={{ padding: '28px 20px 8px' }}><h1 style={{ margin: 0, fontFamily: 'var(--display)', fontWeight: 700, fontSize: 30, lineHeight: 1.22 }}>The platform built for <Serif c="#000">true last minute</Serif> stays.</h1>
      <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: '23px', color: '#000' }}>Last Minutes Deal connects travellers with nearby last minute stays the moment they need them, and turns tonight’s availability into nights well spent. Hotels, villas, resorts, homestays and BnBs, live worldwide, by {CONFIG.COMPANY}.</p></section>
    <section style={{ padding: '16px 16px 0', display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>{[['bolt', 'Real-time rooms', 'Live availability and prices'], ['shield', 'Verified partners', 'Every stay checked'], ['loc', 'Nearby first', 'Deals around you, wherever you are'], ['tag', 'True last minute prices', 'What you see is what you pay'], ['leaf', 'Sustainable stays', 'Every night finds purpose'], ['chat', '24x7 support', 'Real people, any time']].map(([k, t, d]) => <div key={t} className="card" style={{ padding: 14 }}><span style={{ width: 34, height: 34, borderRadius: 10, background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={k} color="#000" /></span><b style={{ display: 'block', fontSize: 14, marginTop: 8 }}>{t}</b><span className="meta">{d}</span></div>)}</section>
    <Ending /><Tabs /></>);
}

const FAQ = [['How does Last Minutes Deal find stays near me?', 'Allow location and we show live last minute deals around you first, within 20 km, closest at the top. You can also search any city, area or hotel worldwide.'], ['What is a true last minute deal?', 'A real room available tonight or in the next few days, at a live price from the hotel’s current availability.'], ['Is the price I see the price I pay?', 'Yes. The price shown is the full price for your stay in your currency, with nothing added at payment.'], ['Which currency will I see?', 'Your local currency, automatically. Change it any time from the currency button at the top.'], ['How long is my price held?', 'When you continue to payment we lock the room and price for a few minutes. The timer is on the checkout page.'], ['How do I know my booking is confirmed?', 'You see the confirmation page right after payment and the booking appears in Trips. Details also come to your email and phone.'], ['What does check-in guaranteed mean?', 'If the hotel can’t give you the room you booked, we move you to a similar stay nearby or refund you in full.'], ['Can I cancel my booking?', 'Yes, from Trips. Rates marked Free cancellation can be cancelled at no cost until the time shown.'], ['How do I track my refund?', 'Open the booking in Trips. Every step of the refund is shown there.'], ['Can I change the guest name?', 'Yes. Open the booking in Trips and tap Manage.'], ['What ID do I need at check-in?', 'A valid government photo ID. Some hotels have extra rules, shown under House rules on the hotel page.'], ['Can I pay at the hotel?', 'Some rates allow it. Look for Pay at hotel on the room.'], ['Is my payment secure?', 'Yes. Payment runs through a secure, certified payment form. We never see or store your card number.'], ['I own a hotel. How do I list my rooms?', 'Tap Partner with us, share your details and start getting nearby last minute customers.']];
export function Help() {
  const [q, setQ] = useState('');
  const list = FAQ.filter(([a, b]) => !q || (a + b).toLowerCase().includes(q.toLowerCase()));
  return (<>
    <section className="hero" style={{ padding: '14px 16px 26px' }}><Link className="back" href="/" aria-label="Back" style={{ background: '#fff' }}><Icon name="back" size={18} sw={2} /></Link><h1 style={{ margin: '16px 0 12px', fontFamily: 'var(--display)', fontSize: 26, fontWeight: 700 }}>How can we <Serif c="#fff">help</Serif>?</h1>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 14, padding: '0 12px', height: 48, border: '1px solid #E7E7E7' }}><Icon name="search" size={18} color="#000" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search help" style={{ flex: 1, border: 0, outline: 'none', font: '500 15px var(--sans)' }} /></label></section>
    <section style={{ padding: '16px 16px 0' }}><h2 className="h2" style={{ marginBottom: 6 }}>Frequently asked questions</h2>{list.map(([a, b], i) => <details key={a} open={i === 0 && !q} style={{ borderTop: '1px solid #ECECEC', padding: '12px 0' }}><summary style={{ fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{a}</summary><p className="meta" style={{ fontSize: 13, lineHeight: '20px', margin: '8px 0 0' }}>{b}</p></details>)}{!list.length && <div className="meta" style={{ padding: 20 }}>No answers match. Contact us below.</div>}</section>
    <Ending /><Tabs /></>);
}

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', bookingId: '', message: '' }), [ok, setOk] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [errs, setErrs] = useState({});
  const setVal = (k, v) => { setF(x => ({ ...x, [k]: v })); if (errs[k]) setErrs(x => ({ ...x, [k]: '' })); };
  const send = async () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Enter your name';
    if (!f.email.trim()) e.email = 'Enter your email'; else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email, like name@email.com';
    if (f.message.trim().length < 5) e.message = 'Tell us a little more, at least 5 characters';
    setErrs(e);
    if (Object.keys(e).length) { setErr(''); return; }
    setErr(''); setBusy(true); try { await api.contact(f); setOk(true); } catch (e2) { setErr(e2.message); } setBusy(false);
  };
  return (<><Topbar title="Contact us" back="/" />
    <section className="hero" style={{ margin: 16, borderRadius: 18, padding: 18 }}><b style={{ fontSize: 17 }}>Real people, 24x7</b><div style={{ marginTop: 12 }}><a className="btn sm" href={`mailto:${CONFIG.SUPPORT_EMAIL}`}>Email us</a></div><div className="meta" style={{ marginTop: 8 }}>{CONFIG.SUPPORT_EMAIL}</div></section>
    <section className="card" style={{ margin: '0 16px', padding: 16 }}><h2 className="h2">Send a message</h2>{ok ? <div style={{ padding: '14px 0' }}><b>Message sent.</b><div className="meta">We reply within an hour.</div></div> : <>
      {[['name', 'Your name'], ['email', 'Email'], ['bookingId', 'Booking ID (optional)']].map(([k, l]) => <div key={k}><label className="lbl" htmlFor={k}>{l}</label><input id={k} className="field" value={f[k]} onChange={e => setVal(k, e.target.value)} aria-invalid={errs[k] ? 'true' : undefined} aria-describedby={errs[k] ? `${k}-err` : undefined} style={errs[k] ? { borderColor: '#000' } : undefined} /><FieldError id={k}>{errs[k]}</FieldError></div>)}
      <label className="lbl" htmlFor="message">Message</label><textarea id="message" className="field" style={{ height: 110, paddingTop: 10, ...(errs.message ? { borderColor: '#000' } : {}) }} value={f.message} onChange={e => setVal('message', e.target.value)} aria-invalid={errs.message ? 'true' : undefined} aria-describedby={errs.message ? 'message-err' : undefined} /><FieldError id="message">{errs.message}</FieldError>
      {err && <div role="alert" style={{ color: '#000', fontSize: 13, marginTop: 8 }}>{err}</div>}<button className="btn" style={{ width: '100%', marginTop: 14 }} disabled={busy} onClick={send}>Send</button></>}</section>
    <Ending /><Tabs /></>);
}

const POLICIES = {
  terms: ['Terms of use', [['Who we are', `Last Minutes Deal is operated by ${CONFIG.COMPANY}. We connect travellers with hotels and other stays. The hotel provides the stay.`], ['Bookings', 'A booking is confirmed when you see the confirmation page and receive a booking ID. Prices are shown in your chosen currency and are final at payment.'], ['Your responsibilities', 'Give accurate guest details, carry a valid photo ID and follow the hotel’s house rules.'], ['Changes and cancellations', 'Each rate shows its cancellation rule before you pay. Free cancellation applies until the time shown.'], ['Contact', `${CONFIG.SUPPORT_EMAIL}`]]],
  privacy: ['Privacy policy', [['What we collect', 'Your name, contact details, booking details and, with your permission, your approximate location to show nearby stays.'], ['How we use it', 'To show nearby deals, complete bookings, send confirmations and give support. We never sell your data.'], ['Payments', 'Card details are handled by a certified payment provider. We never see or store your card number.'], ['Your choices', 'You can turn off location in your browser, update your details, or ask us to delete your account at any time.']]],
  cancellation: ['Cancellation and refunds', [['Free cancellation', 'Rates marked Free cancellation can be cancelled at no cost until the time shown on your booking.'], ['After the free window or no-show', 'The hotel’s cancellation fee applies as shown before you paid.'], ['Refund timing', 'Approved refunds usually reach your account in 5 to 10 business days. Track every step in Trips.'], ['Check-in guaranteed', 'If the hotel can’t honour your booking, we move you to a similar stay nearby or refund you in full.']]]
};
export function Policy({ slug }) {
  const [title, items] = POLICIES[slug] || POLICIES.terms;
  return (<><Topbar title={title} back="/" /><div className="chips" style={{ padding: '12px 16px' }}>{Object.entries(POLICIES).map(([k, [t]]) => <Link key={k} href={`/policy/${k}`} className="chip" aria-pressed={k === slug}>{t}</Link>)}</div>
    <section style={{ padding: '0 16px 20px' }}>{items.map(([h, b]) => <div key={h} style={{ padding: '14px 0', borderTop: '1px solid #ECECEC' }}><b style={{ fontSize: 15 }}>{h}</b><p className="meta" style={{ fontSize: 14, lineHeight: '21px', margin: '6px 0 0' }}>{b}</p></div>)}<div className="meta">Last updated {new Date().toLocaleDateString()}</div></section><Tabs /></>);
}

export function Guide() {
  return (<><Topbar title="Booking guide" back="/" /><section style={{ padding: 16 }}>{[['Search or tap Nearby', 'Type a city, area or hotel, or tap Nearby to see live deals around you.'], ['Pick your dates and guests', 'Tonight is selected by default. Change dates, rooms, adults and children any time.'], ['Choose a room and option', 'Compare room types and options like Room only, Breakfast or Free cancellation.'], ['Pay securely', 'Your price is locked for a few minutes while you pay on a certified payment form.'], ['Booking confirmed', 'Confirmed instantly. Details in Trips, on email and on your phone.'], ['Check in', 'Show your booking ID and a government photo ID at the front desk.']].map(([t, d], i) => <div key={t} style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: i ? '1px solid #ECECEC' : 0 }}><span style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--btn)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flex: '0 0 auto' }}>{i + 1}</span><span><b>{t}</b><div className="meta" style={{ fontSize: 13 }}>{d}</div></span></div>)}</section><Tabs /></>);
}
