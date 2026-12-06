'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Icon, Star } from '@/lib/icons';
import { useStore } from '@/lib/store';
import { money, km } from '@/lib/format';
import { toast } from './Providers';

/* Soft photo placeholder: keeps cards looking like the design when a stay has no photo yet. */
const TINTS = ['#E9F3FD', '#EAF7EE', '#FEF7DA', '#FFF1E6', '#E4F6F6', '#F0ECFD', '#FCECED'];
const tint = (url, seed = 0) => (url ? { backgroundImage: `url('${url}')` } : { background: `linear-gradient(140deg, ${TINTS[Math.abs(seed) % 7]} 0%, #F4F5F9 100%)` });

export function Topbar({ title, sub, back }) {
  const router = useRouter();
  return (
    <header className="top">
      {back ? <Link className="back" href={back} aria-label="Back"><Icon name="back" size={18} sw={2} /></Link>
        : <button className="back" onClick={() => router.back()} aria-label="Back"><Icon name="back" size={18} sw={2} /></button>}
      <span style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</b>{sub && <span className="meta">{sub}</span>}</span>
    </header>
  );
}
const TABS = [['Home', '/', 'home'], ['Search', '/search', 'search'], ['Near me', '/near', 'pin'], ['Trips', '/trips', 'brief'], ['Account', '/account', 'user']];
export function Tabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="App">
      {TABS.map(([n, h, k]) => <Link key={h} href={h} aria-current={(h === '/' ? path === '/' : path.startsWith(h)) ? 'page' : undefined}><Icon name={k} size={20} sw={1.7} />{n}</Link>)}
    </nav>
  );
}
export function FavButton({ id, small, hero }) {
  const { s, toggleFav } = useStore();
  const on = s.favs.includes(id);
  const box = hero ? { width: 38, height: 38, top: 0, right: 0 } : small ? { width: 26, height: 26, top: 6, right: 6 } : undefined;
  return (
    <button className="fav" aria-label="Save to wishlist" aria-pressed={on} style={box}
      onClick={e => { e.preventDefault(); e.stopPropagation(); toggleFav(id); toast(on ? 'Removed from wishlist' : 'Saved to your wishlist'); }}>
      <Icon name="heart" size={hero ? 17 : small ? 13 : 15} color={on ? '#D8263E' : '#41454E'} fill={on ? '#D8263E' : '#fff'} sw={1.6} />
    </button>
  );
}
export const Photo = ({ url, h, style, alt = '', seed = 0, radius }) => (
  <div className="ph" role={alt ? 'img' : undefined} aria-label={alt || undefined} style={{ height: h, ...tint(url, seed), ...(radius != null ? { borderRadius: radius } : {}), ...style }} />
);
const Rating = ({ h }) => h.rating ? <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12.5, fontWeight: 700, flex: '0 0 auto', letterSpacing: '-0.01em', color: '#141416' }}><Star />{h.rating}{h.reviewCount ? <span style={{ color: '#8A8F98', fontWeight: 500 }}>({h.reviewCount})</span> : null}</span> : null;
const LiveTag = ({ corner, sm, md }) => <span className={['tag', 'live', corner && 'live-corner', sm && 'live-sm', md && 'live-md'].filter(Boolean).join(' ')}><span className="livedot" />Live deal</span>;
export const ImpactTag = () => <span className="tag impact"><Icon name="leaf" size={11} color="currentColor" sw={2} />Climate impact</span>;
const IncTag = () => <span className="tag inc">All inclusive</span>;
const CardTags = ({ top = 10, left = 10, corner, sm, md, maxWidth }) => (
  <span style={{ position: 'absolute', top: corner ? 0 : top, left: corner ? 0 : left, display: 'flex', alignItems: 'flex-start', pointerEvents: 'none', maxWidth: maxWidth || (corner ? '100%' : 'calc(100% - 52px)') }}><LiveTag corner={corner} sm={sm} md={md} /></span>
);
const stayLine = h => [h.area, h.distanceKm != null ? km(h.distanceKm) : ''].filter(Boolean).join(' · ');

export function RailCard({ h }) {
  const { s } = useStore();
  return (
    <Link className="hcard" href={`/hotel/${h.hotelId}`}>
      <div className="hcard-media"><Photo url={h.photo} h={168} radius={0} seed={h.hotelId?.length || 0} alt={`${h.name}${h.city ? `, ${h.city}` : ''}`} /><CardTags corner /><FavButton id={h.hotelId} /></div>
      <div className="hcard-body">
        <div className="hcard-top"><span className="hcard-name">{h.name}</span><Rating h={h} /></div>
        <div className="hcard-line"><span className="hcard-sub">{stayLine(h) || h.type}</span><ImpactTag /></div>
        <div className="hcard-price"><span className="price">{h.price == null ? (h.priceLabel || 'Ask for price') : money(h.price, h.currency || s.currency, s.lang)}</span>{h.price != null && <span className="meta" style={{ fontSize: 12 }}>/ night</span>}</div>
        <div className="hcard-inc"><IncTag /></div>
      </div>
    </Link>
  );
}
export function GridCard({ h }) {
  const { s } = useStore();
  return (
    <Link className="gcard" href={`/hotel/${h.hotelId}`}>
      <div className="gcard-media"><Photo url={h.photo} h={150} radius={0} seed={h.hotelId?.length || 0} alt={`${h.name}${h.city ? `, ${h.city}` : ''}`} /><CardTags corner sm /><FavButton id={h.hotelId} small /></div>
      <div className="gcard-body">
        <div className="hcard-top"><div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div><Rating h={h} /></div>
        <div className="hcard-line"><span className="hcard-sub">{stayLine(h) || h.type}</span><ImpactTag /></div>
        <div className="hcard-price"><span className="price" style={{ fontSize: 15.5 }}>{h.price == null ? (h.priceLabel || 'Ask for price') : money(h.price, h.currency || s.currency, s.lang)}</span>{h.price != null && <span className="meta" style={{ fontSize: 12 }}>/ night</span>}</div>
      </div>
    </Link>
  );
}
export function ListCard({ h }) {
  const { s } = useStore();
  return (
    <Link className="card" href={`/hotel/${h.hotelId}`} style={{ display: 'block', overflow: 'hidden' }}>
      <div style={{ position: 'relative' }}><Photo url={h.photo} h={200} radius={0} seed={h.hotelId?.length || 0} alt={`${h.name}${h.city ? `, ${h.city}` : ''}`} /><CardTags corner /><FavButton id={h.hotelId} /></div>
      <div style={{ padding: '12px 14px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><div style={{ minWidth: 0 }}><div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.02em' }}>{h.name}</div>
          <div className="meta" style={{ marginTop: 2 }}>{[h.type, stayLine(h)].filter(Boolean).join(' · ')}</div></div><Rating h={h} /></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>{(h.tags || []).map(t => <span key={t} className="tag save">{t}</span>)}<ImpactTag /></div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 6, marginTop: 10, paddingTop: 10, borderTop: '1px solid #F1F1F4' }}><span className="price" style={{ fontSize: 19 }}>{h.price == null ? (h.priceLabel || 'Ask for price') : money(h.price, h.currency || s.currency, s.lang)}</span>{h.price != null && <><span className="meta">/ night</span> <IncTag /></>}</div>
      </div>
    </Link>
  );
}
export function RowCard({ h }) {
  const { s } = useStore();
  return (
    <Link href={`/hotel/${h.hotelId}`} className="lcard">
      <div style={{ position: 'relative', flex: '0 0 108px', borderRadius: 10, overflow: 'hidden' }}><Photo url={h.photo} h={100} radius={0} seed={h.hotelId?.length || 0} alt={`${h.name}${h.city ? `, ${h.city}` : ''}`} /><CardTags corner md maxWidth="100%" /></div>
      <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.02em' }}>{h.name}</span>
        {h.distanceKm != null && <span style={{ fontSize: 12.5, fontWeight: 600, color: '#41454E', marginTop: 1 }}>{km(h.distanceKm)} away</span>}
        <span className="meta" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>{h.type}{h.rating ? <> · <Star size={12} /> {h.rating}</> : null}</span>
        <span style={{ marginTop: 3 }}><ImpactTag /></span>
        <span style={{ marginTop: 'auto', display: 'flex', alignItems: 'baseline', gap: 4 }}><span className="price">{h.price == null ? (h.priceLabel || 'Ask for price') : money(h.price, h.currency || s.currency, s.lang)}</span>{h.price != null && <> <span className="meta">/ night</span></>}</span>
      </div>
    </Link>
  );
}
export function CityCard({ c, wide, tall, seed = 0 }) {
  const { s } = useStore();
  const href = c.slug || c.lat == null ? `/hotels/${String(c.slug || c.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}` : `/search?place=${encodeURIComponent(c.name)}&lat=${c.lat}&lng=${c.lng}`;
  if (tall) return (
    <Link className="city citytall" href={href}>
      <div className="citytall-ph" style={c.photo ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.02) 30%, rgba(0,0,0,.62) 100%), url('${c.photo}')` } : { backgroundImage: `linear-gradient(180deg, rgba(20,20,22,.06) 30%, rgba(20,20,22,.62) 100%), linear-gradient(140deg, ${TINTS[Math.abs(seed) % 7]} 0%, #E9EBF0 100%)` }}>
        {c.distanceKm != null ? <span className="citytall-km"><Icon name="car" size={12} color="#141416" sw={1.8} />{km(c.distanceKm)}</span> : null}
        <span className="citytall-name">{c.name}</span>
        {c.minPrice ? <span className="citytall-price">from <b>{money(c.minPrice, c.currency || s.currency, s.lang)}</b> <span style={{ color: '#8A8F98' }}>/night</span></span> : <span className="citytall-sub">{c.country}</span>}
      </div>
    </Link>
  );
  return (
    <Link className="city" style={wide ? { maxWidth: 'none' } : undefined} href={href}>
      <div className="ph" style={{ height: 190, borderRadius: 16, display: 'flex', alignItems: 'flex-end', padding: 12, color: c.photo ? '#fff' : '#141416', backgroundImage: c.photo ? `linear-gradient(180deg, rgba(0,0,0,.02) 35%, rgba(0,0,0,.66) 100%), url('${c.photo}')` : undefined, ...(c.photo ? {} : tint(null, seed)) }}>
        <span><b style={{ display: 'block', fontSize: 15 }}>{c.name}</b><span style={{ fontSize: 12 }}>{c.minPrice ? `from ${money(c.minPrice, c.currency || s.currency, s.lang)}` : c.country}{c.distanceKm ? ` · ${km(c.distanceKm)}` : ''}</span></span>
      </div>
    </Link>
  );
}
/* Popular destinations: thumbnail row with the distance and the lowest price. */
export function DestinationRow({ c, seed = 0 }) {
  const { s } = useStore();
  const href = `/search?place=${encodeURIComponent(c.name)}${c.lat != null ? `&lat=${c.lat}&lng=${c.lng}` : ''}`;
  return (
    <Link className="destrow" href={href}>
      <div className="ph destrow-ph" style={{ ...tint(c.photo, seed), width: 76, height: 76, borderRadius: 10 }} />
      <div className="destrow-body">
        <span className="destrow-name">{c.name}</span>
        <span className="destrow-meta"><Icon name="plane" size={13} color="#8A8F98" sw={1.7} />{c.distanceKm != null ? `${km(c.distanceKm)} away` : c.country || 'India'}</span>
        {c.minPrice ? <span className="destrow-price">from {money(c.minPrice, c.currency || s.currency, s.lang)}</span> : null}
      </div>
      <span className="destrow-go"><Icon name="chev" size={18} sw={2} /></span>
    </Link>
  );
}
// One-line rail with left/right arrows. An arrow only appears when there is more to scroll that way.
export function Rail({ children, label = 'Stays', viewRef }) {
  const view = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const sync = useCallback(() => {
    const el = view.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const left = el.scrollLeft > 4, right = max > 4 && el.scrollLeft < max - 4;
    setEdges(e => (e.left === left && e.right === right ? e : { left, right }));
  }, []);
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    window.addEventListener('resize', sync);
    return () => { el.removeEventListener('scroll', sync); ro?.disconnect(); window.removeEventListener('resize', sync); };
  }, [sync]);
  useEffect(() => { sync(); });
  const move = d => { const el = view.current; if (el) el.scrollBy({ left: d * Math.max(240, el.clientWidth * 0.8), behavior: 'smooth' }); };
  return (
    <div className="hrail">
      {edges.left && <button type="button" className="hrail-btn prev" aria-label="Scroll left" onClick={() => move(-1)}><Icon name="chev" size={18} sw={2.4} /></button>}
      <div className="hrail-view" ref={el => { view.current = el; if (viewRef) viewRef.current = el; }} role="group" aria-label={label}>{children}</div>
      {edges.right && <button type="button" className="hrail-btn next" aria-label="Scroll right" onClick={() => move(1)}><Icon name="chev" size={18} sw={2.4} /></button>}
    </div>
  );
}

export const Skeletons = ({ n = 3, w = '74%', h = 250, r = 16 }) => Array.from({ length: n }, (_, i) => <div key={i} className="skeleton" style={{ flex: `0 0 ${w}`, maxWidth: 290, height: h, borderRadius: r }} />);
export const Empty = ({ title, body, children }) => <div style={{ textAlign: 'center', padding: '44px 24px' }}><div style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-0.02em' }}>{title}</div><div className="meta" style={{ fontSize: 13.5, marginTop: 6 }}>{body}</div>{children}</div>;
export const Chip = ({ on, children, ...p }) => <button className="chip" aria-pressed={!!on} {...p}>{children}</button>;

export function Sheet({ open, onClose, children }) {
  if (!open) return null;
  return <div className="sheet-bg" onClick={e => e.target === e.currentTarget && onClose()}><div className="sheet" role="dialog" aria-modal="true"><div className="grab" />{children}</div></div>;
}

// Infinite list: load(offset) -> { items, next }. Re-runs when deps change.
export function useInfinite(load, deps, { horizontal = false, auto = true } = {}) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({});
  const [state, setState] = useState({ next: 0, busy: false, done: false, error: null });
  const sentinel = useRef(null); const root = useRef(null);
  const st = useRef(state); st.current = state;
  const generation = useRef(0);
  const more = useCallback(async () => {
    const cur = st.current; if (cur.busy || cur.done) return;
    const g = generation.current; st.current = {...cur, busy: true};
    setState(x => ({ ...x, busy: true }));
    try {
      const r = await load(cur.next);
      if (g !== generation.current) return;
      setItems(x => (cur.next === 0 ? r.items : [...x, ...r.items])); setMeta(r);
      setState({ next: r.next ?? 0, busy: false, done: r.next == null, error: null });
    } catch (e) { if (g === generation.current) setState(x => ({ ...x, busy: false, done: true, error: e.message })); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { generation.current++; setMeta({}); setItems([]); setState({ next: 0, busy: false, done: false, error: null }); st.current = { next: 0, busy: false, done: false }; more(); /* eslint-disable-next-line */ }, deps);
  useEffect(() => {
    if (!sentinel.current || !auto) return;
    const io = new IntersectionObserver(e => e[0].isIntersecting && more(), { root: horizontal ? root.current : null, rootMargin: horizontal ? '0px 400px 0px 0px' : '0px 0px 600px 0px' });
    io.observe(sentinel.current); return () => io.disconnect();
  }, [more, horizontal, auto]);
  return { items, meta, ...state, sentinel, root, more };
}

// ---------- Desktop ----------
export function useIsDesktop() {
  const [d, setD] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(min-width:1024px)'); const on = () => setD(m.matches);
    on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  return d;
}
const DNAV = [['Near me', '/near'], ['Search', '/search'], ['Destinations', '/destinations'], ['Trips', '/trips'], ['Partner with us', '/partner']];
export function DeskNav() {
  const path = usePathname();
  const { s } = useStore();
  return (
    <header className="dnav d-only">
      <div className="dnav-in">
        <Link href="/" aria-label="Last Minutes Deal home" style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/logo.svg" alt="Last Minutes Deal" style={{ height: 46, width: 'auto', maxHeight: 50, objectFit: 'contain' }} />
        </Link>
        <nav aria-label="Main" style={{ display: 'flex', gap: 26, marginLeft: 40, flex: 1 }}>{DNAV.map(([n, h]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined} className="dlink">{n}</Link>)}</nav>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="round" href="/near" aria-label="Your location"><Icon name="pin" size={15} /></Link>
          <Link className="round" href="/locale?tab=currency" aria-label={`Currency, ${s.currency}`}><Icon name="coin" size={15} /></Link>
          <Link className="round" href="/locale?tab=language" aria-label="Language"><Icon name="lang" size={15} /></Link>
          <Link className="round" href="/account" aria-label="Account"><Icon name="user" size={15} /></Link>
        </div>
      </div>
    </header>
  );
}
// Wraps every page: sets the page width on computers (wide for browsing, narrow for forms and reading).
const NARROW = /^\/(checkout|calendar|guests|locale|confirmed|account|trips|signin|signup|forgot-password|verify|policy|guide|help|contact)|^\/hotel\/[^/]+\/(room|reviews|amenities)/;
export function PageFrame({ children }) {
  const path = usePathname() || '/';
  return <><DeskNav /><div className={`page${NARROW.test(path) ? ' narrow' : ''}`}>{children}</div></>;
}
