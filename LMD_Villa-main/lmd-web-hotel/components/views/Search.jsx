'use client';
import Link from 'next/link';
import { SearchBox } from '@/components/views/Home';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Icon } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { fmtDate } from '@/lib/format';
import { useLocation } from '@/components/useLocation';
import { cityCentre, placePoint } from '@/lib/cities';
import { ListCard, Tabs, Chip, Sheet, Empty, useInfinite } from '@/components/ui';
const LiveMap = dynamic(() => import('@/components/LiveMap'), { ssr: false });

const QUICK = [['pah', 'Pay at hotel'], ['couple', 'Couple friendly'], ['bf', 'Breakfast'], ['r4', '8+ rating']];
const MORE = [['pet', 'Pet friendly'], ['late', 'Late check-in'], ['family', 'Family rooms'], ['pool', 'Pool']];
const TYPES = [['all', 'All'], ['hotel', 'Hotel'], ['villa', 'Villa'], ['luxury-villa', 'Luxury villa'], ['resort', 'Resort'], ['camping', 'Camping'], ['bnb', 'Homestays & BnB']];
const TYPE_PLURAL = { hotel: 'hotels', villa: 'villas', 'luxury-villa': 'luxury villas', resort: 'resorts', camping: 'campsites', bnb: 'homestays & BnBs' };
// Homestay stays are listed under BnB: the BnB category asks the back end for both kinds and shows both.
const BNB_KINDS = ['bnb', 'homestay'];
const urlType = qp => { const v = qp.get('type') || 'all'; return v === 'homestay' ? 'bnb' : v; };   // old ?type=homestay links land on BnB
const searchStays = params => {
  if (params.type !== 'bnb') return api.search(params);
  return Promise.allSettled(BNB_KINDS.map(k => api.search({ ...params, type: k }))).then(rs => {
    const ok = rs.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (!ok.length) throw rs[0].reason;
    const nexts = ok.map(r => r.next).filter(n => n != null);
    const totals = ok.map(r => r.total);
    return { ...ok[0], items: ok.flatMap(r => r.items || []), next: nexts.length ? Math.max(...nexts) : null, ...(totals.every(n => typeof n === 'number') ? { total: totals.reduce((a, b) => a + b, 0) } : {}) };
  });
};
const FOR = { business: ['wifi'], family: ['family'], group: ['family'], roadtrip: ['parking'], 'pet-friendly': ['pet'], special: ['couple'] };
const SORTS = [['distance', 'Nearest'], ['price', 'Lowest price'], ['price_desc', 'Highest price'], ['rating', 'Top rated'], ['stars', 'Stars']];

export default function Search() {
  const qp = useSearchParams();
  const { s, guestsLabel } = useStore();
  const urlLat = qp.get('lat'), urlLng = qp.get('lng'), urlPlace = qp.get('place');
  const text = qp.get('text') || '';
  // 'india' (old links: 'world') = hotel/brand name across all suppliers (Taj, Marriott …). The back end still calls this
  // scope 'world'; results are kept to India in api.search, so nothing abroad is shown.
  const scope = ['india', 'world'].includes(qp.get('scope')) ? 'world' : '';
  const [placeSet, setPlaceSet] = useState(false);
  const [resolvedPoint, setResolvedPoint] = useState(null);
  const [placeError, setPlaceError] = useState('');
  // The searched place lives only in the URL and in resolvedPoint. It is never saved as the guest's own
  // location, so Home and "Near me" keep showing where the guest really is after searching another city.
  useEffect(() => {
    if (!s.ready) return;
    let active = true; setPlaceSet(false); setResolvedPoint(null); setPlaceError('');
    if (urlLat && urlLng) { setPlaceSet(true); return; }
    const term = urlPlace || (scope === 'world' ? '' : text);
    if (!term) { setPlaceSet(true); return; }   // no place in the URL: search around the guest
    const known = cityCentre(term);              // main Indian city: start from its real centre, no lookup needed (faster)
    if (known) { setResolvedPoint({ name: term, ...known }); setPlaceSet(true); return; }
    const same = x => String(x.name || '').trim().toLowerCase() === term.trim().toLowerCase();
    api.places(term)                            // other place (area, landmark, city): look it up first
      .then(r => { if (!active) return; const places = (r || []).filter(x => x.kind !== 'hotel' && x.lat != null); const p = places.find(same) || places[0]; if (!p) throw new Error('Destination not found'); setResolvedPoint({ ...p, ...placePoint(p) }); setPlaceSet(true); })
      .catch(e => { if (active) setPlaceError(e.message); });
    return () => { active = false; };
    /* eslint-disable-next-line */ }, [s.ready, urlLat, urlLng, urlPlace, text]);
  const { ready, where, locate } = useLocation({ auto: !urlLat && !urlPlace && !text });
  const [sortSheet, setSortSheet] = useState(false), [editing, setEditing] = useState(false);
  const [filters, setFilters] = useState(() => new Set([...(FOR[qp.get('for')] || []), ...(qp.get('filters') || '').split(',').filter(Boolean)]));
  const [sort, setSort] = useState(qp.get('sort') || 'distance');
  const [type, setType] = useState(urlType(qp)), [maxPrice, setMaxPrice] = useState(qp.get('maxPrice') || '');
  useEffect(() => {
  setType(urlType(qp));
  }, [qp]);
  const [view, setView] = useState('list'), [sheet, setSheet] = useState(false);
  // Nuitée-style panel: price range, stars, brand, neighbourhood, distance, guest rating, property name
  const setOf = k => new Set((qp.get(k) || '').split(',').filter(Boolean));
  const [minPrice, setMinPrice] = useState(qp.get('minPrice') || '');
  const [ptypes, setPtypes] = useState(() => setOf('ptypes')), [meals, setMeals] = useState(() => setOf('meals')), [roomTypes, setRoomTypes] = useState(() => setOf('rooms'));
  const [starList, setStarList] = useState(() => setOf('starList')), [brands, setBrands] = useState(() => setOf('brands')), [areas, setAreas] = useState(() => setOf('areas'));
  const [minRating, setMinRating] = useState(qp.get('minRating') || ''), [maxKm, setMaxKm] = useState(qp.get('maxKm') || ''), [pname, setPname] = useState(qp.get('name') || ''), [pnameQ, setPnameQ] = useState(qp.get('name') || '');
  useEffect(() => { const t = setTimeout(() => setPnameQ(pname.trim()), 350); return () => clearTimeout(t); }, [pname]);
  const [facets, setFacets] = useState(null);
  const flip = (set, v) => set(x => { const n = new Set(x); n.has(v) ? n.delete(v) : n.add(v); return n; });
  const j = x => [...x].sort().join(',');
  // Keep filters in the URL so Back / refresh / shared links keep them
  useEffect(() => {
    const u = new URL(location.href), q = u.searchParams;
    const put = (k, v, def) => (v && v !== def ? q.set(k, v) : q.delete(k));
    put('sort', sort, 'distance'); put('type', type, 'all'); put('maxPrice', String(maxPrice || ''), ''); put('filters', [...filters].sort().join(','), ''); put('minPrice', String(minPrice || ''), ''); put('starList', j(starList), ''); put('brands', j(brands), ''); put('areas', j(areas), ''); put('minRating', minRating, ''); put('maxKm', maxKm, ''); put('name', pnameQ, ''); put('ptypes', j(ptypes), ''); put('meals', j(meals), ''); put('rooms', j(roomTypes), '');
    if (q.get('for') && ![...(FOR[q.get('for')] || [])].every(f => filters.has(f))) q.delete('for');
    const next = u.pathname + (q.toString() ? `?${q}` : '');
    if (next !== location.pathname + location.search) window.history.replaceState(window.history.state, '', next);
  }, [sort, type, maxPrice, [...filters].sort().join(','), minPrice, j(starList), j(brands), j(areas), minRating, maxKm, pnameQ, j(ptypes), j(meals), j(roomTypes)]);
  const key = [...filters].sort().join(',');
  // A searched place has its own point, so it does not wait for the guest's location.
  const canSearch = placeSet && !!((urlLat && urlLng) || resolvedPoint || ready || (s.ready && scope === 'world'));
  const list = useInfinite(off => (canSearch ? searchStays({
  offset: off,
  size: 20,
  filters: key,
  sort,
  type,
  maxPrice,
  minPrice,
  starList: j(starList), brands: j(brands), areas: j(areas), minRating, maxKm, name: pnameQ, ptypes: j(ptypes), meals: j(meals), rooms: j(roomTypes),
  text,
  ...(scope ? { scope } : {}),
  ...(urlLat && urlLng ? { lat: urlLat, lng: urlLng } : resolvedPoint ? {lat: resolvedPoint.lat, lng: resolvedPoint.lng} : {}),   // searched place, never the saved location
  place: urlPlace || (text ? '' : where?.city || ''),
  for: qp.get('for') || ''
}) : Promise.resolve({ items: [], next: 0 })),
    [ready, placeSet, resolvedPoint?.lat, resolvedPoint?.lng, key, sort, type, maxPrice, minPrice, j(starList), j(brands), j(areas), minRating, maxKm, pnameQ, j(ptypes), j(meals), j(roomTypes), text, scope, s.dates.checkout, JSON.stringify(s.rooms), urlLat, urlLng, s.currency, s.dates.checkin, s.point?.lat, s.point?.lng, urlPlace,
    where?.city,], { auto: false });
  const toggle = k => setFilters(f => { const n = new Set(f); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const count = filters.size + (type !== 'all' ? 1 : 0) + (maxPrice || minPrice ? 1 : 0) + starList.size + brands.size + areas.size + ptypes.size + meals.size + roomTypes.size + (minRating ? 1 : 0) + (maxKm ? 1 : 0) + (pnameQ ? 1 : 0);
  const nearMe = !urlPlace && !urlLat && !text;
  const place = qp.get('place') || where?.city || 'near you';
  const nearLabel = [where?.area && where.area !== where?.city ? where.area : '', where?.city].filter(Boolean).join(', ');
  // Calculate map centre from the actual hotel results.
const mapItems = list.items.filter(
  h => Number.isFinite(Number(h.lat)) &&
       Number.isFinite(Number(h.lng))
);

const mapCentre = mapItems.length
  ? {
      lat: mapItems.reduce((sum, h) => sum + Number(h.lat), 0) / mapItems.length,
      lng: mapItems.reduce((sum, h) => sum + Number(h.lng), 0) / mapItems.length
    }
  : { lat: 18.5204, lng: 73.8567 };

  // The back end currently ignores place/text, so "in Mumbai" answered with Pune stays.
  // Keep only what matches the request; when nothing matches, show the closest stays with a clear note.
  const norm = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const seenIds = new Set();
  const unique = list.items.filter(h => (seenIds.has(h.hotelId) ? false : (seenIds.add(h.hotelId), true)));
  const matchesQuery = h => {
    if (urlPlace && !urlLat) { const want = norm(urlPlace), got = norm(h.city); if (want && got && !got.includes(want) && !want.includes(got)) return false; }
    if (text) { const hay = norm([h.name, h.area, h.city, h.type].filter(Boolean).join(' ')); const toks = String(text).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 1 && !['hotel', 'hotels', 'in', 'near', 'the'].includes(w)); if (toks.length && !toks.every(w => hay.includes(w))) return false; }
    return true;
  };
  const query = urlPlace || text;
  const matched = query ? unique.filter(matchesQuery) : unique;
  // Strict categories: Villas shows only villas, Homestays & BnBs only Homestays & BnBs, even when the back end sends other stay types.
  const typeKey = h => String(h.type || h.kind || '').trim().toLowerCase().replace(/\s+/g, '-');
  const items = type === 'all' ? unique : unique.filter(h => (type === 'bnb' ? BNB_KINDS : [type]).includes(typeKey(h)));
  const strictEmpty = type !== 'all' && !items.length && unique.length > 0 && !list.busy;
  const noMatchNotice = false;
  const shownCount = type !== 'all' && items.length < unique.length ? items.length : (list.meta.total ?? items.length);

  useEffect(() => { if (list.meta?.facets) setFacets(list.meta.facets); }, [list.meta?.facets]);
  const fc = facets || {};
  const AMEN_LABEL = { free: 'Free cancellation', bf: 'Breakfast included', pool: 'Swimming pool', parking: 'Parking', wifi: 'Free Wi-Fi', pet: 'Pet friendly', family: 'Family rooms', late: '24-hour front desk', spa: 'Spa', ac: 'Air conditioning', gym: 'Fitness centre', restaurant: 'Restaurant', kitchen: 'Kitchen / kitchenette', balcony: 'Balcony / terrace', tv: 'TV', bathtub: 'Bathtub / jacuzzi', minibar: 'Minibar / fridge', view: 'View', heating: 'Heating', accessible: 'Wheelchair accessible', nosmoke: 'Non-smoking rooms', laundry: 'Laundry', ev: 'EV charging', airport: 'Airport shuttle', beach: 'Near the beach' };
  const ROOM_AMEN = ['ac', 'wifi', 'tv', 'kitchen', 'balcony', 'bathtub', 'minibar', 'view', 'heating', 'nosmoke'];
  const Box = ({ on, onClick, label, n }) => <label className="fbox"><input type="checkbox" checked={on} onChange={onClick} /><span>{label}</span>{n != null && <em>{n}</em>}</label>;
  const Group = ({ title, children, more }) => <div className="fgroup"><div className="ftitle">{title}</div>{children}{more}</div>;
  const [showAll, setShowAll] = useState({});
  const cap = (k, arr, n = 6) => (showAll[k] ? arr : arr.slice(0, n));
  const MoreBtn = ({ k, arr, n = 6 }) => arr.length > n ? <button type="button" className="fmore" onClick={() => setShowAll(x => ({ ...x, [k]: !x[k] }))}>{showAll[k] ? 'Show less' : `Show all ${arr.length}`}</button> : null;
  const clearAll = () => { setFilters(new Set()); setType('all'); setMaxPrice(''); setMinPrice(''); setStarList(new Set()); setBrands(new Set()); setAreas(new Set()); setMinRating(''); setMaxKm(''); setPname(''); setPtypes(new Set()); setMeals(new Set()); setRoomTypes(new Set()); };
  const pr = fc.price || { min: 0, max: 0, hist: [] };
  const hmax = Math.max(1, ...(pr.hist || []));
  const filterMap = mapCentre && items.length > 0 && <div className="minimap"><LiveMap items={items.slice(0, 40)} centre={mapCentre} height={150} zoom={12} /><button type="button" className="btn sm" onClick={() => { setSheet(false); setView('map'); }}>Show on map</button></div>;
  const filterBody = (<>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontSize: 18 }}>Filters</b><button type="button" style={{ fontSize: 13, fontWeight: 700, color: '#000' }} onClick={clearAll}>Clear all</button></div>
        <Group title="Property name"><input className="field" placeholder="For example: Hyatt" value={pname} onChange={e => setPname(e.target.value)} aria-label="Property name" /></Group>
        <Group title={`Price per night (${s.currency})`}>
          {pr.max > 0 && <div className="fhist" aria-hidden="true">{(pr.hist || []).map((v, i) => { const lo = pr.min + (i * (pr.max - pr.min)) / pr.hist.length; const inRange = (!minPrice || lo >= +minPrice) && (!maxPrice || lo <= +maxPrice); return <i key={i} style={{ height: `${8 + (v / hmax) * 42}px`, background: inRange ? 'var(--red, #D7263D)' : '#D9DBE0' }} />; })}</div>}
          {pr.max > 0 && <div className="frange">
            <input type="range" aria-label="Minimum price" min={Math.floor(pr.min)} max={Math.ceil(pr.max)} step={Math.max(50, Math.round((pr.max - pr.min) / 100))} value={minPrice || Math.floor(pr.min)} onChange={e => setMinPrice(Math.min(+e.target.value, +(maxPrice || pr.max)) === Math.floor(pr.min) ? '' : String(Math.min(+e.target.value, +(maxPrice || pr.max))))} />
            <input type="range" aria-label="Maximum price" min={Math.floor(pr.min)} max={Math.ceil(pr.max)} step={Math.max(50, Math.round((pr.max - pr.min) / 100))} value={maxPrice || Math.ceil(pr.max)} onChange={e => setMaxPrice(Math.max(+e.target.value, +(minPrice || pr.min)) >= Math.ceil(pr.max) ? '' : String(Math.max(+e.target.value, +(minPrice || pr.min))))} />
          </div>}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input className="field" type="number" inputMode="numeric" placeholder={pr.min ? `Min ${Math.floor(pr.min)}` : 'Min'} value={minPrice} onChange={e => setMinPrice(e.target.value)} aria-label="Minimum price per night" />
            <span className="meta">to</span>
            <input className="field" type="number" inputMode="numeric" placeholder={pr.max ? `Max ${Math.ceil(pr.max)}` : 'Max'} value={maxPrice} onChange={e => setMaxPrice(e.target.value)} aria-label="Maximum price per night" />
          </div>
        </Group>
        <Group title="Popular filters">{['pah', 'bf', 'pool', 'parking', 'couple'].map(k => <Box key={k} on={filters.has(k)} onClick={() => toggle(k)} label={k === 'pah' ? 'Pay at hotel' : k === 'couple' ? 'Couple friendly' : AMEN_LABEL[k]} n={(fc.amen || []).find(a => a.value === k)?.n} />)}</Group>
        {(fc.ptypes || []).length > 0 && <Group title="Property type" more={<MoreBtn k="ptypes" arr={fc.ptypes} />}>{cap('ptypes', fc.ptypes).map(b => <Box key={b.value} on={ptypes.has(b.value)} onClick={() => flip(setPtypes, b.value)} label={b.value} n={b.n} />)}</Group>}
        <Group title="Stay type">{TYPES.filter(([k]) => k !== 'all').map(([k, l]) => { const n = (k === 'bnb' ? BNB_KINDS : [k]).reduce((s, kk) => s + ((fc.kinds || []).find(x => x.value === kk)?.n || 0), 0); return <Box key={k} on={type === k} onClick={() => setType(type === k ? 'all' : k)} label={l} n={n || 0} />; })}</Group>
        <Group title="Star rating">{[5, 4, 3, 2, 1, 0].map(v => <Box key={v} on={starList.has(String(v))} onClick={() => flip(setStarList, String(v))} label={v ? `${'★'.repeat(v)} ${v} star` : 'Unrated'} n={(fc.stars || []).find(x => x.value === v)?.n || 0} />)}</Group>
        <Group title="Guest rating">{[['9', 'Wonderful: 9+'], ['8', 'Very good: 8+'], ['7', 'Good: 7+'], ['6', 'Pleasant: 6+']].map(([v, l]) => <label key={v} className="fbox"><input type="radio" name="grating" checked={minRating === v} onChange={() => setMinRating(minRating === v ? '' : v)} onClick={() => minRating === v && setMinRating('')} /><span>{l}</span>{(fc.ratings || []).find(x => String(x.value) === v) && <em>{(fc.ratings || []).find(x => String(x.value) === v).n}</em>}</label>)}</Group>
        <Group title="Distance">{[['1', 'Less than 1 km'], ['3', 'Less than 3 km'], ['5', 'Less than 5 km'], ['10', 'Less than 10 km'], ['25', 'Less than 25 km']].map(([v, l]) => <label key={v} className="fbox"><input type="radio" name="dist" checked={maxKm === v} onChange={() => setMaxKm(v)} onClick={() => maxKm === v && setMaxKm('')} /><span>{l}</span>{(fc.distances || []).find(x => String(x.value) === v) && <em>{(fc.distances || []).find(x => String(x.value) === v).n}</em>}</label>)}</Group>
        <Group title="Meal type">{(fc.meals || []).length ? fc.meals.map(b => <Box key={b.value} on={meals.has(b.value)} onClick={() => flip(setMeals, b.value)} label={b.value} n={b.n} />) : <Box on={filters.has('bf')} onClick={() => toggle('bf')} label="Breakfast included" n={(fc.amen || []).find(a => a.value === 'bf')?.n} />}</Group>
        {(fc.rooms || []).length > 0 && <Group title="Room type" more={<MoreBtn k="rooms" arr={fc.rooms} />}>{cap('rooms', fc.rooms).map(b => <Box key={b.value} on={roomTypes.has(b.value)} onClick={() => flip(setRoomTypes, b.value)} label={b.value} n={b.n} />)}</Group>}
        {(fc.amen || []).some(a => ROOM_AMEN.includes(a.value)) && <Group title="Room amenities">{(fc.amen || []).filter(a => ROOM_AMEN.includes(a.value)).map(a => <Box key={a.value} on={filters.has(a.value)} onClick={() => toggle(a.value)} label={AMEN_LABEL[a.value] || a.value} n={a.n} />)}</Group>}
        {(fc.brands || []).length > 0 && <Group title="Brand" more={<MoreBtn k="brands" arr={fc.brands} />}>{cap('brands', fc.brands).map(b => <Box key={b.value} on={brands.has(b.value)} onClick={() => flip(setBrands, b.value)} label={b.value} n={b.n} />)}</Group>}
        {(fc.areas || []).length > 0 && <Group title="Popular areas" more={<MoreBtn k="areas" arr={fc.areas} />}>{cap('areas', fc.areas).map(b => <Box key={b.value} on={areas.has(b.value)} onClick={() => flip(setAreas, b.value)} label={b.value} n={b.n} />)}</Group>}
        {(fc.amen || []).some(a => !ROOM_AMEN.includes(a.value)) && <Group title="Facilities" more={<MoreBtn k="amen" arr={fc.amen.filter(a => !ROOM_AMEN.includes(a.value))} />}>{cap('amen', fc.amen.filter(a => !ROOM_AMEN.includes(a.value))).map(a => <Box key={a.value} on={filters.has(a.value)} onClick={() => toggle(a.value)} label={AMEN_LABEL[a.value] || a.value} n={a.n} />)}</Group>}
        <Group title="More">{[...QUICK, ...MORE].filter(([k]) => !['free', 'pah', 'bf', 'couple'].includes(k)).map(([k, l]) => <Box key={k} on={filters.has(k)} onClick={() => toggle(k)} label={l} />)}</Group></>);

  return (
    <>
      <header className="top" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link className="back" href="/" aria-label="Back"><Icon name="back" size={18} sw={2} /></Link>
          <div className={editing ? '' : 'd-only'} style={{ flex: 1, minWidth: 0 }}><SearchBox compact initial={text ? (urlPlace ? `${text} ${urlPlace}` : text) : (urlPlace || '')} /></div>
          {!editing && <button type="button" className="m-only sumcard" onClick={() => setEditing(true)} aria-label="Edit search">
            <span><b>{text || urlPlace || (qp.get('lat') || !urlPlace ? 'Near me' : place)}</b><span className="meta">{fmtDate(s.dates.checkin, s.lang)} – {fmtDate(s.dates.checkout, s.lang)} · {guestsLabel}</span></span>
            <Icon name="edit" size={17} />
          </button>}
        </div>
        {/* Phone: three buttons instead of rows of chips */}
        <div className="m-only rbar">
          <button type="button" onClick={() => setSheet(true)}><Icon name="filter" size={15} />Filters{count ? ` · ${count}` : ''}</button>
          <button type="button" onClick={() => setSortSheet(true)}><Icon name="trend" size={15} />Sort{sort !== 'distance' ? ` · ${(SORTS.find(x => x[0] === sort) || [, ''])[1]}` : ''}</button>
          {nearMe && <button type="button" onClick={async () => { await locate(true); setSort('distance'); setView('list'); }}><Icon name="pin" size={15} />Nearby</button>}
          <button type="button" onClick={() => { setView(view === 'map' ? 'list' : 'map'); window.scrollTo(0, 0); }}><Icon name={view === 'map' ? 'list' : 'map'} size={15} />{view === 'map' ? 'List' : 'Map'}</button>
        </div>
      </header>
      <div className="sgrid"><aside className="fside d-only">
        {filterBody}</aside><div style={{ minWidth: 0 }}>
      <section style={{ padding: '12px 16px 0' }}>
        <h1 style={{ margin: 0, fontSize: 18, lineHeight: '23px', fontWeight: 800, letterSpacing: '-0.02em' }}>{type === 'all' ? 'Properties' : (TYPE_PLURAL[type] || 'stays').replace(/^./, c => c.toUpperCase())} {text ? `for “${text}”${scope === 'world' ? ' in India' : ''}` : nearMe ? `near you${nearLabel ? ` in ${nearLabel}` : ''}` : `in ${place}`}</h1>
        <div className="meta">{placeError || list.error ? 'Unable to load stays. Please retry.' : !canSearch || (list.busy && !items.length) ? 'Finding stays closest to you…' : `${shownCount} stays · nearest first · live prices`}</div>
        <div className="d-only dsort"><label>Sort by <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort by">{SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label></div>
        <div className="lmtoggle d-only" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', background: '#F5F5F5', borderRadius: 12, padding: 4, marginTop: 10 }}>
          {['list', 'map'].map(v => <button key={v} onClick={() => setView(v)} style={{ borderRadius: 9, padding: 8, fontSize: 13, fontWeight: view === v ? 800 : 700, background: view === v ? '#fff' : 'transparent', boxShadow: view === v ? '0 1px 2px rgba(18,26,47,.08)' : 'none', color: view === v ? '#000' : '#000' }}>{v === 'list' ? 'List' : 'Map'}</button>)}
        </div>
      </section>
      {view === 'map' && (
  <div style={{ padding: '12px 16px 0' }}>
    <LiveMap
      items={items}
      centre={mapCentre}
      height="60vh"
    />
  </div>
)}
      <main className={view === 'list' ? 'results' : ''} style={{ display: view === 'list' ? 'flex' : 'none', flexDirection: 'column', gap: 14, padding: '12px 16px 24px' }}>
        {noMatchNotice && <div style={{ background: '#F5F5F5', border: '1px solid #E7E7E7', borderRadius: 12, padding: '10px 12px', fontSize: 13, lineHeight: '18px' }}>No stays matched “{query}” for these dates. Showing the closest stays nearby instead.</div>}
        {items.map(h => <ListCard key={h.hotelId} h={h} />)}
        {canSearch && !placeError && !list.error && !list.busy && (list.done || strictEmpty) && !items.length && <div className="full"><Empty title={type === 'all' ? 'No stays match these filters' : `No ${TYPE_PLURAL[type] || 'stays'} here yet`} body={type === 'all' ? 'Try removing a filter or widening the area.' : 'New stays are added every week. See every stay nearby in the meantime.'}><div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>{type !== 'all' && <button className="btn sm" onClick={() => setType('all')}>See all stays</button>}<button className="btn sm ghost" onClick={() => { setFilters(new Set()); setType('all'); setMaxPrice(''); }}>Clear filters</button></div></Empty></div>}
        {list.busy && <div className="skeleton" style={{ height: 300, borderRadius: 18 }} />}
        {list.error && <div className="full"><Empty title="Couldn’t load stays" body={list.error} /></div>}
        {!list.done && !list.busy && items.length > 0 && <div className="full" style={{ textAlign: 'center' }}><button className="btn ghost" style={{ minWidth: 220 }} onClick={() => list.more()}>See more stays</button></div>}
        <div className="full" ref={list.sentinel} style={{ minHeight: 1 }} />
      </main>
      </div></div>
      
      <Sheet open={sortSheet} onClose={() => setSortSheet(false)}><b style={{ fontSize: 18 }}>Sort by</b><div style={{ marginTop: 10 }}>{SORTS.map(([k, l]) => <label key={k} className="fbox" style={{ padding: '12px 0', borderTop: '1px solid #EEE' }}><input type="radio" name="sortm" checked={sort === k} onChange={() => { setSort(k); setSortSheet(false); }} /><span>{l}</span></label>)}</div></Sheet>
      <Sheet open={sheet} onClose={() => setSheet(false)}>{filterBody}<button className="btn" style={{ width: '100%', marginTop: 20 }} onClick={() => setSheet(false)}>Show stays</button></Sheet>
      <Tabs />
    </>
  );
}
