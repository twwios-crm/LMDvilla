'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon, Star } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { fmtDate, todayIso } from '@/lib/format';
import { useLocation } from '@/components/useLocation';
import { placePoint } from '@/lib/cities';
import { RailCard, CityCard, DestinationRow, Skeletons, Tabs, Rail, useInfinite, useIsDesktop } from '@/components/ui';
import Ending from '@/components/Ending';
import SocialDiscovery from './SocialDiscovery';
import StayTypes from '@/components/StayTypes';
import { STAYS, STAY_SLUGS } from '@/lib/stays';

const PLANS = [['Business trip', 'brief', '#3F6FD8', '#E9F3FD', 'business'], ['Family stay', 'family', '#2E8B57', '#EAF7EE', 'family'], ['Group stay', 'users', '#E08A5B', '#FFF1E6', 'group'], ['Road trip', 'car', '#3F6FD8', '#E9F3FD', 'roadtrip'], ['With my pet', 'paw', '#2E8B57', '#EAF7EE', 'pet-friendly'], ['Couple getaway', 'heart', '#D8263E', '#FCECED', 'special']];
const PLAN_SUB = { business: 'Near offices, fast Wi-Fi, invoice ready', family: 'Rooms for 4+, extra beds', group: 'Villas and many rooms together', roadtrip: 'Highway stays with parking', 'pet-friendly': 'Pet friendly rooms', special: 'Top rated stays for tonight' };
// SEO: broad "ways to stay" hubs (/stays/<need>) and city links (/hotels/<city>). One source of truth: lib/stays.js.
const STAY_LINKS = STAY_SLUGS.map(n => [STAYS[n][0], `/stays/${n}`]);
const STAY_ICONS = ['heart', 'paw', 'users', 'pool', 'clock', 'star', 'villa', 'crown', 'bed', 'family', 'globe', 'home'];
const STAY_TINTS = [['#FCECED', '#D8263E'], ['#EAF7EE', '#2E8B57'], ['#FFF1E6', '#E08A5B'], ['#E9F3FD', '#3F6FD8'], ['#F0ECFD', '#7B5BD6'], ['#FEF7DA', '#C79A2E'], ['#E4F6F6', '#2C9A93'], ['#FCECED', '#C2185B'], ['#EAF7EE', '#2E8B57'], ['#FFF1E6', '#E08A5B'], ['#E9F3FD', '#3F6FD8'], ['#F0ECFD', '#7B5BD6']];
// City chips point at the SEO landing pages (/hotels/<city>): self-canonical, unique copy, in the sitemap.
const CITY_LINKS = ['Pune', 'Mumbai', 'Goa', 'Bengaluru', 'Delhi', 'Jaipur', 'Lonavala'].map(c => [c, `/hotels/${c.toLowerCase()}`]);
const FAQ = [['Can I book a hotel for tonight?', 'Yes. Every stay shown has rooms for tonight and confirms instantly.'], ['Is the price final?', 'Yes. True last minute prices, nothing added at payment.'], ['Can I cancel?', 'Contact support for assistance with an existing booking.']];
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };

const SUGG_ICON = { hotel: 'bed', city: 'pin', area: 'pin', state: 'map', country: 'globe' };
// Shown the moment the search field is focused, before the guest types anything.
const POPULAR_SEARCHES = [
  ['Goa', 'Beach stays · India'],
  ['Mumbai', 'City stays · India'],
  ['Pune', 'City stays · India'],
  ['Delhi', 'City stays · India'],
  ['Bengaluru', 'City stays · India'],
  ['Jaipur', 'Heritage stays · India'],
];

export function SearchBox({ initial = '', compact = false } = {}) {
  const { s, set, guestsLabel, nights } = useStore();
  const [pop, setPop] = useState(null);
  const updRoom = (i, patch) => set({ rooms: s.rooms.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const addDay = iso => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const { locate } = useLocation({ auto: false });
  const router = useRouter();
  const [q, setQ] = useState(initial); const [sugg, setSugg] = useState(null); const [busy, setBusy] = useState(false);
  useEffect(() => { setQ(initial); }, [initial]);
  const [focused, setFocused] = useState(false);
  const t = useRef();
  // Search failed or timed out: say so and offer a retry (never a silent jump to another search).
  const [err, setErr] = useState(''), [suggRetry, setSuggRetry] = useState(0);
  useEffect(() => {
    clearTimeout(t.current);
    if (q.trim().length < 2) { setSugg(null); return; }
    // Debounced; a newer keystroke cancels the older request, so stale suggestions never show.
    const ctl = new AbortController();
    t.current = setTimeout(() => api.places(q.trim(), ctl.signal).then(x => setSugg(Array.isArray(x) ? x : [])).catch(e => { if (!e?.cancelled) setSugg('error'); }), 250);
    return () => { ctl.abort(); clearTimeout(t.current); };
  }, [q, suggRetry]);

  const pick = p => {
    // A hotel suggestion opens that hotel.
    if (p.kind === 'hotel' && p.hotelId) { router.push(`/hotel/${p.hotelId}`); return; }
    // City, area, state or country: search around its point (a known city's real centre). The place goes in the
    // /search URL only, never into the saved location, so Home and "Near me" stay on the guest's own area.
    const pt = placePoint(p);
    router.push(`/search?place=${encodeURIComponent(p.name)}&lat=${pt.lat}&lng=${pt.lng}`);
  };

  const pickPopular = name => {
    setFocused(false);
    setSugg(null);
    router.push(`/search?place=${encodeURIComponent(name)}`);
  };

  // A slow place lookup must never make "Search deals" look dead: cap it and show progress.
  const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  const submitSearch = async () => {
    const term = q.trim();
    if (busy) return;
    if (!term) { router.push('/search'); return; }
    setBusy(true); setFocused(false); setErr('');
    try {
      const results = await within(api.places(term), 8500);
      if (!results) { setErr('Search is taking longer than usual.'); setFocused(true); return; }
      // Exact match first, otherwise the closest place (never search around the guest for a typed city).
      // A place opens its stays; an exact hotel name opens that hotel; a brand/name ("Taj") lists all matching hotels.
      const exact = results.find(p => p.kind !== 'hotel' && p.name?.trim().toLowerCase() === term.toLowerCase()) || results.find(p => p.kind === 'hotel' && p.name?.trim().toLowerCase() === term.toLowerCase());
      const place = results.find(p => p.kind !== 'hotel' && p.lat != null);
      if (exact && (exact.kind !== 'hotel' || exact.hotelId)) { pick(exact); return; }
      if (place && (!results[0] || results[0].kind !== 'hotel')) { pick(place); return; }
      if (results.length && results[0].kind === 'hotel') { router.push(`/search?text=${encodeURIComponent(term)}&scope=india`); return; }
      // "Taj mumbai": find the place inside the words, search there, and match the rest by name
      const words = term.split(/\s+/).filter(Boolean);
      for (let n = Math.min(2, words.length - 1); n >= 1; n--) {
        const placeTerm = words.slice(-n).join(' '), rest = words.slice(0, -n).join(' ');
        const r = (await within(api.places(placeTerm).catch(() => null), 3000)) || [];
        const city = r.find(p => p.lat != null && p.kind !== 'hotel');
        if (city) {
          const pt = placePoint(city);
          router.push(`/search?place=${encodeURIComponent(city.name)}&lat=${pt.lat}&lng=${pt.lng}&text=${encodeURIComponent(rest)}`);
          return;
        }
      }
    } catch (error) {
      console.error('Search lookup failed:', error);
      setErr('Search could not load.');
      setFocused(true);
      return;
    } finally { setTimeout(() => setBusy(false), 600); }
    // No place found: treat it as a hotel / brand name across India (all suppliers, India-only results).
    router.push(`/search?text=${encodeURIComponent(term)}&scope=india`);
  };

  return (
    <div className={compact ? 'searchbox compact' : 'searchbox'}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 14px 14px 16px' }}>
        <Icon name="search" size={19} color="#41454E" />
        <label className="sr" htmlFor="q">Where to</label>
        <input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="City, area or hotel"
          value={q}
          onChange={e => { setQ(e.target.value); setErr(''); }}
          onFocus={() => { setFocused(true); setPop(null); }}
          onBlur={() => setTimeout(() => setFocused(false), 120)}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); submitSearch(); }
            if (e.key === 'Escape') setFocused(false);
          }}
        />
        <button type="button" onClick={async () => { await locate(true); router.push('/near'); }} style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: 6, background: '#F4F5F9', borderRadius: 999, padding: '9px 14px', fontSize: 13, fontWeight: 600, color: '#141416' }}><Icon name="loc" size={15} color="#D8263E" sw={2} />Nearby</button>
      </div>
      {focused && q.trim().length < 2 && (
        <div className="suggest" role="listbox" aria-label="Popular searches">
          <button type="button" role="option" aria-selected={false} onMouseDown={e => e.preventDefault()} onClick={async () => { setFocused(false); await locate(true); router.push('/near'); }} style={{ borderTop: 0, background: '#F7F8FB' }}>
            <Icon name="pin" size={17} color="#D7263D" /><span><b>Near me</b><span className="meta" style={{ display: 'block' }}>Stays around your location</span></span>
          </button>
          <div className="meta" style={{ padding: '12px 16px 6px', fontWeight: 700 }}>Popular searches</div>
          {POPULAR_SEARCHES.map(([name, sub]) => (
            <button key={name} type="button" role="option" aria-selected={false} onMouseDown={e => e.preventDefault()} onClick={() => pickPopular(name)}>
              <Icon name="pin" size={17} color="#41454E" /><span><b>{name}</b><span className="meta" style={{ display: 'block' }}>{sub}</span></span>
            </button>
          ))}
        </div>
      )}
      {err && focused && !pop && <div className="suggest" role="alert"><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '12px 16px' }}><span className="meta">{err} Please try again.</span><button type="button" className="btn sm" onMouseDown={e => e.preventDefault()} onClick={submitSearch}>Try again</button></div></div>}
      {sugg === 'error' && focused && !pop && !err && q.trim().length >= 2 && <div className="suggest" role="alert"><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '12px 16px' }}><span className="meta">Suggestions could not load.</span><button type="button" className="btn sm ghost" onMouseDown={e => e.preventDefault()} onClick={() => setSuggRetry(v => v + 1)}>Retry</button></div></div>}
      {Array.isArray(sugg) && focused && !pop && !err && q.trim().length >= 2 && <div className="suggest" role="listbox">{sugg.length ? sugg.slice(0, 6).map(p => <button key={p.placeId || p.name} type="button" onMouseDown={e => e.preventDefault()} onClick={() => pick(p)}><Icon name={SUGG_ICON[p.kind] || 'pin'} size={17} color="#41454E" /><span><b>{p.name}</b><span className="meta" style={{ display: 'block' }}>{p.subtitle || p.country}</span></span></button>) : <div className="meta" style={{ padding: '14px 16px' }}>No places found</div>}</div>}
      <div className="grid2">
        <button type="button" className="sbcell" aria-expanded={pop === 'dates'} onClick={() => setPop(pop === 'dates' ? null : 'dates')}>
          <Icon name="cal" size={17} color="#41454E" />
          <span style={{ minWidth: 0 }}>
            <span className="meta" style={{ display: 'block', fontSize: 12 }}>Stay dates</span>
            <b style={{ display: 'block', fontSize: 13.5, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.dates.checkin === todayIso() ? 'Tonight' : fmtDate(s.dates.checkin, s.lang)} → {fmtDate(s.dates.checkout, s.lang)}</b>
            <span className="meta" style={{ display: 'block', fontSize: 12 }}>{nights} night{nights > 1 ? 's' : ''}</span>
          </span>
        </button>
        <button type="button" className="sbcell" aria-expanded={pop === 'guests'} onClick={() => setPop(pop === 'guests' ? null : 'guests')}>
          <Icon name="users" size={17} color="#41454E" />
          <span style={{ minWidth: 0 }}>
            <span className="meta" style={{ display: 'block', fontSize: 12 }}>Guests</span>
            <b style={{ display: 'block', fontSize: 13.5, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{guestsLabel}</b>
          </span>
        </button>
      </div>
      {pop === 'dates' && <div className="sbpop" role="dialog" aria-label="Stay dates">
        <label><span className="meta">Check-in</span><input type="date" min={todayIso()} value={s.dates.checkin} onChange={e => { const ci = e.target.value; if (!ci) return; const co = s.dates.checkout > ci ? s.dates.checkout : addDay(ci); set({ dates: { checkin: ci, checkout: co } }); }} /></label>
        <label><span className="meta">Check-out</span><input type="date" min={addDay(s.dates.checkin)} value={s.dates.checkout} onChange={e => { const co = e.target.value; if (co && co > s.dates.checkin) set({ dates: { checkin: s.dates.checkin, checkout: co } }); }} /></label>
        <button type="button" className="btn sm" onClick={() => setPop(null)}>Done</button>
      </div>}
      {pop === 'guests' && <div className="sbpop" role="dialog" aria-label="Rooms and guests">
        {s.rooms.map((r, i) => <div key={i} className="sbroom">
          <b>Room {i + 1}{i > 0 && <button type="button" className="sblink" onClick={() => set({ rooms: s.rooms.filter((_, j) => j !== i) })}>Remove</button>}</b>
          <div className="sbstep"><span>Adults</span><button type="button" aria-label="Remove one adult" disabled={r.adults <= 1} onClick={() => updRoom(i, { adults: r.adults - 1 })}>−</button><b aria-live="polite">{r.adults}</b><button type="button" aria-label="Add one adult" disabled={r.adults >= 6} onClick={() => updRoom(i, { adults: r.adults + 1 })}>+</button></div>
          <div className="sbstep"><span>Children</span><button type="button" aria-label="Remove one child" disabled={!r.children.length} onClick={() => updRoom(i, { children: r.children.slice(0, -1) })}>−</button><b aria-live="polite">{r.children.length}</b><button type="button" aria-label="Add one child" disabled={r.children.length >= 4} onClick={() => updRoom(i, { children: [...r.children, 5] })}>+</button></div>
        </div>)}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
          {s.rooms.length < 8 ? <button type="button" className="sblink" onClick={() => set({ rooms: [...s.rooms, { adults: 1, children: [] }] })}>+ Add room</button> : <span />}
          <span><Link className="sblink" href="/guests">Child ages, pets</Link> <button type="button" className="btn sm" onClick={() => setPop(null)}>Done</button></span>
        </div>
      </div>}
      <button className="btn grad" onClick={submitSearch} disabled={busy} aria-busy={busy}><Icon name="search" size={18} color="currentColor" />{busy ? 'Searching…' : 'Search deals'}</button>
    </div>
  );
}

function StayCloud() {
  const [open, setOpen] = useState(false);
  const items = open ? STAY_LINKS : STAY_LINKS.slice(0, 12);
  return (
    <>
      <div className="chipcloud">
        {items.map(([label, href], i) => {
          const [bg, fg] = STAY_TINTS[i % STAY_TINTS.length];
          return <Link key={label} className="chip" href={href} style={{ background: bg }}>
            <Icon name={STAY_ICONS[i % STAY_ICONS.length]} size={18} color={fg} sw={1.9} />
            {label}
          </Link>;
        })}
      </div>
      <button type="button" className="chipmore" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        {open ? 'See less' : 'See more'}
        <span className="chev"><Icon name="chev" size={14} color="currentColor" /></span>
      </button>
    </>
  );
}

// City rails: walk one card at a time when they overflow (phones); a hand swipe, wheel or hover takes over.
function useWalkRail(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let hold = 0, visible = false, timer;
    const holdNow = () => { hold = Date.now() + 6000; };
    const tick = () => {
      const a = el.children[0], b = el.children[1];
      const w = a && b ? b.offsetLeft - a.offsetLeft : 0;
      const max = el.scrollWidth - el.clientWidth;
      if (visible && Date.now() >= hold && max > 4 && w > 0) {
        const next = (Math.round(el.scrollLeft / w) + 1) * w;
        el.scrollTo({ left: next >= max - 4 ? 0 : next, behavior: 'smooth' });  // wrap to the start at the end
      }
      timer = setTimeout(tick, 2800);
    };
    const enter = () => { hold = Infinity; };
    const leave = () => { hold = Date.now() + 1200; };
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', holdNow);
    el.addEventListener('touchstart', holdNow, { passive: true });
    el.addEventListener('wheel', holdNow, { passive: true });
    el.addEventListener('keydown', holdNow);
    timer = setTimeout(tick, 1800);
    return () => {
      clearTimeout(timer); io.disconnect();
      el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', holdNow); el.removeEventListener('touchstart', holdNow);
      el.removeEventListener('wheel', holdNow); el.removeEventListener('keydown', holdNow);
    };
  }, [ref]);
}

export default function Home() {
  const { s } = useStore();
  const desk = useIsDesktop();
  const { where, ready } = useLocation();
  const luxury = useInfinite(off => ready ? api.search({offset: off, type: 'hotel', starList: '5'}) : Promise.resolve({items: [], next: 0}), [ready, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms), s.point?.lat, s.point?.lng], {horizontal: true});
  const near = useInfinite(off => (ready ? api.nearby({ offset: off }) : Promise.resolve({ items: [], next: 0 })), [ready, s.currency, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms), s.point?.lat, s.point?.lng], { horizontal: true });
  const [ga, setGa] = useState(null), [ds, setDs] = useState(null), [gr, setGr] = useState([]), [up, setUp] = useState(null);
  const [openMore, setOpenMore] = useState(false);
  const gaRef = useRef(null);
  useWalkRail(gaRef);
  const revRef = useRef(null);
  const [reviewStatus, setReviewStatus] = useState("loading"), [reviewRetry, setReviewRetry] = useState(0);
  useWalkRail(revRef);  // guest review cards walk themselves on phones
  // Plans strip: when it overflows (phones), walk it one item at a time; a hand swipe or hover takes over.
  const planRef = useRef(null);
  useEffect(() => {
    const el = planRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let hold = 0, visible = false, timer;
    const holdNow = () => { hold = Date.now() + 6000; };
    const tick = () => {
      const max = el.scrollWidth - el.clientWidth;
      const w = el.children[0]?.getBoundingClientRect().width || 0;
      if (visible && Date.now() >= hold && max > 4 && w > 0) {
        const next = (Math.round(el.scrollLeft / w) + 1) * w;  // one item at a time, from wherever a hand swipe left it
        el.scrollTo({ left: next >= max - 4 ? 0 : next, behavior: 'smooth' });  // wrap to the start at the end
      }
      timer = setTimeout(tick, 2800);
    };
    const enter = () => { hold = Infinity; };
    const leave = () => { hold = Date.now() + 1200; };
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', holdNow);
    el.addEventListener('touchstart', holdNow, { passive: true });
    el.addEventListener('wheel', holdNow, { passive: true });
    el.addEventListener('keydown', holdNow);
    timer = setTimeout(tick, 1800);
    return () => {
      clearTimeout(timer); io.disconnect();
      el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', holdNow); el.removeEventListener('touchstart', holdNow);
      el.removeEventListener('wheel', holdNow); el.removeEventListener('keydown', holdNow);
    };
  }, []);
  useEffect(() => {
    if (!s.user) { setUp(null); return; }
    api.bookings()
      .then(l => setUp((l || []).filter(b => b.status !== 'CANCELLED' && (b.dates?.checkout || '') >= todayIso())
        .sort((a, b) => (a.dates?.checkin || '').localeCompare(b.dates?.checkin || ''))[0] || null))
      .catch(() => { });
  }, [s.user]);
  useEffect(() => {
    if (!ready) return;
    api.getaways().then(setGa).catch(() => setGa([]));
    api.destinations().then(setDs).catch(() => setDs([]));

  }, [ready, s.currency, s.point?.lat, s.point?.lng, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms)]);
  useEffect(() => {
    if (!ready) return;
    let active = true;
    setGr([]); setReviewStatus('loading');
    api.guestReviews().then(r => {
      if (!Array.isArray(r)) throw new Error('Invalid review response');
      if (active) { setGr(r.filter(x => typeof x?.text === 'string' && x.text.trim())); setReviewStatus('ready'); }
    }).catch(() => { if (active) setReviewStatus('error'); });
    return () => { active = false; };
  }, [ready, s.point?.lat, s.point?.lng, reviewRetry]);
  const revs = gr.slice(0, desk ? 3 : 10);
  const city = where?.city || 'your city';

  return (
    <>
      <section className="hero bleed">
        <div className="m-only hero-top">
          <Link href="/" aria-label="Last Minutes Deal home" style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
            <img className="logoimg" src="/logo.svg" alt="Last Minutes Deal" style={{ height: 44, width: 'auto', maxHeight: 48, objectFit: 'contain' }} />
          </Link>
          <div className="hero-acts">
            <Link className="round" href="/near" aria-label={`Your location, ${where?.city || ''}. Change`}><Icon name="pin" size={16} /></Link>
            <Link className="round" href="/locale?tab=currency" aria-label={`Currency, ${s.currency}`}><Icon name="coin" size={16} /></Link>
            <Link className="round" href="/locale?tab=language" aria-label="Language"><Icon name="lang" size={16} /></Link>
            <Link className="round" href="/account" aria-label="Account"><Icon name="user" size={16} /></Link>
          </div>
        </div>
        <h1>True <span className="serif">Last Minute</span><br /><span className="serif">Stay</span> Deals For You</h1>
        <SearchBox />
      </section>

      <StayTypes />

      {up && <section className="sec" style={{ padding: desk ? '24px 0 0' : '24px var(--gut) 0' }}>
        <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, background: 'var(--soft)', borderColor: 'transparent', borderRadius: 16 }}>
          <div className="ph" style={{ width: 72, height: 72, borderRadius: 12, flex: '0 0 auto', backgroundImage: up.hotel?.photo ? `url(${up.hotel.photo})` : undefined }} />
          <div style={{ minWidth: 0, flex: 1 }}><b style={{ fontSize: 15 }}>Your upcoming stay · {up.hotel?.name || 'Your stay'}</b><div className="meta">{up.dates?.checkin === todayIso() ? 'Tonight' : fmtDate(up.dates?.checkin, s.lang)}{up.hotel?.checkIn ? ` · check-in ${up.hotel.checkIn}` : ''} · {up.bookingId}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}><Link className="btn sm" href={`/trips/${up.bookingId}`}>View booking</Link>{up.hotel?.lat && <a className="btn sm ghost" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${up.hotel.lat},${up.hotel.lng}`}>Directions</a>}</div></div>
        </div>
      </section>}

      <section className="sec">
        <div className="hd"><h2 className="h2">Nearby stay deals</h2><Link className="see" href="/near">See all</Link></div>
        <Rail label="Hotels near you" viewRef={near.root}>{near.items.length ? near.items.slice(0, desk ? 4 : near.items.length).map(h => <RailCard key={h.hotelId} h={h} />) : <Skeletons />}{!desk && <div ref={near.sentinel} style={{ flex: '0 0 1px', minWidth: 1, maxWidth: 1 }} />}</Rail>
      </section>

      <section className="sec"><div className="hd"><h2 className="h2">Best luxury hotels near you</h2><Link className="see" href="/search?type=hotel&starList=5">See all</Link></div><Rail label="Luxury hotels near you" viewRef={luxury.root}>{luxury.items.map(h => <RailCard key={h.hotelId} h={h} />)}{luxury.busy && <Skeletons />}</Rail></section>
      <section className="sec">
        <div className="hd"><h2 className="h2">What’s the plan tonight?</h2></div>
        <div className="planstrip" ref={planRef}>{PLANS.map(([n, k, fg, bg, slug]) => <Link key={slug} href={`/search?for=${slug}`} className="planstrip-i" title={PLAN_SUB[slug]} style={{ background: bg }}><Icon name={k} size={24} color={fg} sw={1.8} /><span className="planstrip-l">{n}</span></Link>)}</div>
      </section>

      <section className="sec">
        <div className="hd"><div><h2 className="h2">Weekend getaways</h2><div className="sub">Short drives from {city}</div></div><Link className="see" href="/getaways">See all</Link></div>
        <div className="rail walk c3" ref={gaRef}>{(ga || []).slice(0, desk ? 3 : 10).map((c, i) => <CityCard key={c.name} c={c} tall seed={i} />)}{!ga && <Skeletons w="80%" h={250} r={20} />}</div>
      </section>

      <section className="sec" style={ds && !ds.length ? { display: 'none' } : undefined}>
        <div className="hd"><div><h2 className="h2">Popular destinations</h2><div className="sub">Fly out, check in tonight</div></div><Link className="see" href="/destinations">All</Link></div>
        <div className="destlist">
          {(ds || []).slice(0, desk ? 6 : 3).map((c, i) => <DestinationRow key={c.name} c={c} seed={i} />)}
          {!ds && <div className="skeleton" style={{ height: 96, borderRadius: 14 }} />}
        </div>
      </section>

      {/* Social Travel (handover: LMD_Social_Travel): Travel Together, Make a Memory, Let's Go! -> form -> live stays -> trip + private chat */}
      <SocialDiscovery />

      <section className="sec impactsec" style={{ padding: desk ? '80px 0 0' : '40px var(--gut) 0' }}>
        <Link href="/mission" className="impactcard">
          <span className="impactbody">
            <span className="impacteyebrow"><span className="impacticon"><Icon name="leaf" size={18} color="#141416" sw={1.7} /></span>Purpose in every booking</span>
            <span className="impacttitle">Every booking gives tonight’s availability a purpose, and creates <em>real impact</em>.</span>
          </span>
          <span className="impactstats">
            {[['building', 'Existing rooms, no new builds'], ['leaf', 'Lower carbon per stay'], ['users', 'Local hosts supported']].map(([ic, t]) => <span key={t} className="impactstat"><span className="impactstat-ic"><Icon name={ic} size={17} color="#41454E" sw={1.8} /></span>{t}<Icon name="check" size={16} color="#2E9B62" sw={2.4} /></span>)}
          </span>
          <span className="impactcta">See the impact</span>
        </Link>
      </section>

      {/* Only real guest reviews (from the API or the nearby hotels). Hidden until there are some, no sample reviews. */}
      <section className="sec" style={revs.length ? undefined : { display: 'none' }}>
        <div className="hd">
          <div><h2 className="h2">What guests say</h2><div className="sub">Guest reviews from available sources</div></div>
        </div>
        {reviewStatus === 'loading' && <div className="skeleton" role="status" aria-label="Loading guest reviews" style={{ height: 120, borderRadius: 16 }} />}
        {reviewStatus === 'error' && <div role="alert" className="meta">Reviews could not be loaded. <button className="btn sm ghost" onClick={() => setReviewRetry(v => v + 1)}>Retry</button></div>}
        {reviewStatus === 'ready' && !revs.length && <div className="meta">No guest reviews available right now.</div>}
        <div className="rail" ref={revRef}>
          {revs.map((r, i) => (
            <div key={i} className="revcard">
              <div className="revstars">{r.score != null && <><Star size={15} /> {r.score}/10</>}</div>
              <p>{r.text}</p>
              <div className="revmeta">
                <span className="revav">{(r.name || 'G').charAt(0)}</span>
                <span style={{ minWidth: 0 }}><b>{r.name || 'Guest'}</b>{r.hotelName ? ` · ${r.hotelName}` : r.city ? ` · ${r.city}` : ''}</span>
              </div>
            </div>
          ))}

        </div>
      </section>

      <section className="sec whysec" style={{ padding: desk ? '88px 0 0' : '40px var(--gut) 0' }}>
        <h2 className="whyh2">Last minute hotel deals near you</h2>
        <p className={`whylead${openMore ? '' : ' clamp'}`}><span>Last Minutes Deal shows true last minute stays near you, live. Hotels, villas, resorts, homestays and BnBs with rooms for tonight, tomorrow or this weekend, at real prices in your currency. Search cities across India, or tap Nearby to see what is closest. Every booking is confirmed instantly, with check-in guaranteed and support 24x7.</span></p>
        <button type="button" className="whycta" aria-expanded={openMore} onClick={() => setOpenMore(v => !v)}>Read more <span className="chev"><Icon name="chev" size={15} color="currentColor" sw={2} style={{ transform: 'rotate(90deg)' }} /></span></button>
      </section>

      <section className="sec qsec">
        <div className="hd"><h2 className="h2">Questions</h2><Link className="see" href="/search?sort=price">Explore stays</Link></div>
        <div className="faqlist">{FAQ.map(([q, a]) => <details key={q} className="faqitem"><summary>{q}<span className="faqplus" aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      </section>

      <section className="sec" style={{ padding: desk ? '80px 0 0' : '40px var(--gut) 0' }}>
        <h2 className="h2" style={{ marginBottom: 14 }}>Popular ways to stay</h2>
        <StayCloud />
      </section>

      <section className="sec" style={{ padding: desk ? '72px 0 0' : '36px var(--gut) 0' }}>
        <h2 className="h2" style={{ marginBottom: 14 }}>Popular cities</h2>
        <div className="citychips">
          {CITY_LINKS.map(([c, href]) => <Link key={c} className="chip" href={href}><Icon name="pin" size={16} color="#41454E" sw={1.8} />Hotels in {c}</Link>)}
        </div>
      </section>

      <Ending />
      <Tabs />
    </>
  );
}
