'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon, Star } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { money, km, fmtDate, dateTime, todayIso, cleanText, titlePlace, placeLine } from '@/lib/format';
import { FavButton, Photo, Chip, Empty, ImpactTag } from '@/components/ui';
import { toast } from '@/components/Providers';
import Ending from '@/components/Ending';
import { cityUrl } from '@/lib/seo';
const LiveMap = dynamic(() => import('@/components/LiveMap'), { ssr: false });

const RATE_FILTERS = [['all', 'All'], ['bf', 'Breakfast'], ['pah', 'Pay at hotel'], ['nr', 'Non-refundable']];
const FAC_ICON = { 'Free Wi-Fi': 'wifi', 'Air conditioning': 'snow', Parking: 'car', Restaurant: 'food', 'Power backup': 'bolt', Lift: 'building', TV: 'tag', '24-hour security': 'shield', 'Fitness centre': 'trend', 'Hot water': 'refund', Pool: 'pool' };
export const rateMatches = (r, f) => f === 'all' || (f === 'free' && r.refundable) || (f === 'nr' && !r.refundable) || (f === 'bf' && /breakfast|board|meal/i.test(r.boardName + r.name)) || (f === 'pah' && r.payAtHotel);
const NEAR_ICON = { train: 'train', plane: 'plane', monument: 'monument', hospital: 'hospital', food: 'food' };

export function RateRow({ hotel, room, rate, primary }) {
  const { s, set } = useStore(); const router = useRouter();
  const pick = () => {
  set({
    pending: {
      hotel: {
        hotelId: hotel.hotelId,
        name: hotel.name,
        area: hotel.area,
        city: hotel.city,
        photo: hotel.photo,
        checkIn: hotel.checkIn,
        lat: hotel.lat,
        lng: hotel.lng
      },
      room: {
        roomId: room.roomId,
        name: room.name
      },
      rate,
      roomCount: s.rooms.length,
      occupancies: s.rooms
    }
  });

  router.push('/checkout');
};
  return (
    <div style={{ borderTop: '1px solid #ECECEC', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-end' }}>
      <div style={{ minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 700 }}>{rate.name}</div>
        <div style={{ fontSize: 12, color: rate.refundable ? '#3B4048' : '#000', marginTop: 2 }}>{rate.refundable ? `Free cancellation till ${dateTime(rate.freeCancelUntil, s.lang) || 'check-in'}` : 'Non-refundable'}</div>
        <div className="meta" style={{ marginTop: 2 }}>{rate.payAtHotel ? 'Pay now or at hotel' : 'Pay now'} · {rate.boardName}</div></div>
      <div style={{ textAlign: 'right', flex: '0 0 auto' }}><div style={{ fontSize: 17, fontWeight: 800 }}>{rate.price != null ? money(rate.price, rate.currency || s.currency, s.lang) : 'Price on request'}</div><div className="meta" style={{ marginBottom: 6 }}>per night</div>
        <button className={primary ? 'btn sm' : 'btn sm ghost'} onClick={pick}>Select</button></div>
    </div>
  );
}

export default function Hotel({ h }) {
  const { s, guestsLabel } = useStore();
  const [roomError, setRoomError] = useState('');
  const [rooms, setRooms] = useState(null), [rf, setRf] = useState('all'), [more, setMore] = useState(false);
  useEffect(() => { let active = true; setRooms(null); setRoomError(''); api.rates(h.hotelId).then(r => { if(active) setRooms(r.rooms || []); }).catch(e => { if(active) {setRoomError(e.message); setRooms([]);} }); return () => {active = false;}; }, [h.hotelId, s.currency, s.dates.checkin, s.dates.checkout, JSON.stringify(s.rooms)]);
  // A rate with no live price cannot be booked: keep it out of the list instead of showing a blank price.
  const priced = (rooms || []).map(r => ({ ...r, rates: (r.rates || []).filter(x => x.price != null) }));
  const pricedRooms = priced.filter(r => r.rates.length);
  const visibleRooms = priced.map(r => ({ ...r, rates: r.rates.filter(x => rateMatches(x, rf)) })).filter(r => r.rates.length);
  const lowest = pricedRooms.flatMap(r => r.rates).reduce((m, x) => (m == null || x.price < m.price ? x : m), null);
  const share = async () => { try { await navigator.share({ title: h.name, url: location.href }); } catch { navigator.clipboard?.writeText(location.href); toast('Link copied'); } };
  const sc = h.scores || {};
  // Supplier payloads carry "" and "null" in text fields: never print them (no ", pune", no "Hotels in ").
  const area = cleanText(h.area), city = titlePlace(h.city), address = cleanText(h.address);
  const loc = placeLine(area, city) || address || 'Location on request';
  const notice = Array.isArray(h.notices) ? cleanText(h.notices.filter(Boolean).join(' ')) : cleanText(h.notices);
  const facilities = (h.facilities || []).map(cleanText).filter(Boolean);
  const [guestReviews, setGuestReviews] = useState(null), [reviewError, setReviewError] = useState(false), [reviewRetry, setReviewRetry] = useState(0);
  useEffect(() => {
    let active = true; setGuestReviews(null); setReviewError(false);
    api.reviews(h.hotelId).then(r => { if (!Array.isArray(r?.items)) throw new Error('Invalid reviews'); if (active) setGuestReviews(r.items); }).catch(() => { if (active) setReviewError(true); });
    return () => { active = false; };
  }, [h.hotelId, reviewRetry]);
  const reviewCount = Number(h.reviewCount) || 0;
  const rated = h.rating != null && Number(h.rating) > 0;
  const navItems = [['rooms', 'Rooms'], ['about', 'About'], ...(facilities.length ? [['amenities', 'Amenities']] : []), ['location', 'Location'], ['reviews', 'Reviews'], ['policies', 'Policies'], ...(h.faqs?.length ? [['faq', 'FAQ']] : [])];
  // Photo categories come from the API (photoGroups). When it sends none, show one real "All photos" tile instead of made-up categories.
  const photoCats = h.photoGroups && Object.keys(h.photoGroups).length ? Object.entries(h.photoGroups).filter(([, list]) => list?.length) : null;
  const photoRail = photoCats
    ? photoCats.map(([name, list]) => ({ name, href: `/hotel/${h.hotelId}/photos#${name}`, thumb: list[0] }))
    : (h.photos?.length ? [{ name: 'All photos', href: `/hotel/${h.hotelId}/photos`, thumb: h.photos.find(Boolean) || null }] : []);

  return (
    <>
      <div className="m-only" style={{ position: 'relative' }}>
        <Photo url={h.photos?.[0] || h.photo} h={290} style={{ borderRadius: 0 }} alt={`${h.name}, ${loc}`} />
        <button type="button" onClick={() => (window.history.length > 1 ? window.history.back() : (window.location.href = '/search'))} className="back" aria-label="Back to results" style={{ position: 'absolute', top: 14, left: 14, background: 'rgba(255,255,255,.95)' }}><Icon name="back" size={18} sw={2} /></button>
        <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8 }}><button className="back" style={{ background: 'rgba(255,255,255,.95)' }} aria-label="Share" onClick={share}><Icon name="share" size={17} /></button><div style={{ position: 'relative', width: 38, height: 38 }}><FavButton id={h.hotelId} hero /></div></div>
        <Link href={`/hotel/${h.hotelId}/photos`} style={{ position: 'absolute', bottom: 14, right: 14, background: 'rgba(18,26,47,.78)', color: '#fff', borderRadius: 999, padding: '5px 11px', fontSize: 12, fontWeight: 600 }}>1 / {h.photoCount || h.photos?.length || 1} · View all</Link>
      </div>
      <div className="d-only"><div className="hgal" style={{ position: 'relative' }}>{[0, 1, 2, 3, 4].map(i => <Link key={i} href={`/hotel/${h.hotelId}/photos`} style={{ display: 'block' }}><Photo url={h.photos?.[i] || (i ? null : h.photo)} h="100%" style={{ borderRadius: 0, height: '100%' }} alt={`${h.name}, ${loc}${i ? ` photo ${i + 1}` : ''}`} /></Link>)}
        <Link href={`/hotel/${h.hotelId}/photos`} style={{ position: 'absolute', bottom: 14, right: 14, background: '#fff', borderRadius: 12, padding: '8px 14px', fontSize: 13, fontWeight: 700, boxShadow: '0 4px 14px rgba(18,26,47,.15)' }}>View all {h.photoCount || h.photos?.length || ''} photos</Link></div></div>
      {photoRail.length > 0 && <div className="rail scroll" style={{ gap: 6, padding: '8px 16px 0' }}>{photoRail.map(p => <Link key={p.name} href={p.href} style={{ flex: '0 0 74px' }}><Photo url={p.thumb} h={52} alt={`${p.name} at ${h.name}`} /><div style={{ fontSize: 11, fontWeight: 600, textAlign: 'center', marginTop: 3 }}>{p.name}</div></Link>)}</div>}

      <section style={{ padding: '14px 16px 18px' }}>
        <nav aria-label="Breadcrumb" className="meta" style={{ marginBottom: 8 }}><Link href="/">Home</Link>{city ? <>{' › '}<Link href={cityUrl(city)}>Hotels in {city}</Link></> : null}{area ? <>{' › '}{area}</> : null}</nav>
        <div className="meta">{[cleanText(h.type), h.stars ? `${h.stars} star` : ''].filter(Boolean).join(' · ')}</div>
        <h1 style={{ margin: '4px 0 0', fontSize: 24, lineHeight: '30px', fontWeight: 800, letterSpacing: '-0.02em' }}>{h.name}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#000', marginTop: 6, flexWrap: 'wrap' }}><Icon name="pin" size={15} color="#000" />{loc}{h.distanceKm != null ? ` · ${km(h.distanceKm)} from you` : ''}{h.lat != null && h.lng != null ? <>{' · '}<a href="#location" style={{ fontWeight: 700, color: '#000' }}>Map</a></> : null}</div>
        {h.rating && <a href="#reviews" style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}><span style={{ background: '#3B4048', color: '#fff', borderRadius: 10, padding: '6px 10px', fontSize: 16, fontWeight: 700 }}>{h.rating}</span><span><span style={{ display: 'block', fontSize: 14, fontWeight: 700 }}>{h.ratingLabel || 'Guest rating'}</span><span className="meta">{h.reviewCount} reviews{h.positivePercent ? ` · ${h.positivePercent}% positive in the last 3 months` : ''}</span></span></a>}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>{(h.tags || []).map(t => <span key={t} className="chip" style={{ fontSize: 12 }}>{t}</span>)}<span className="chip" style={{ fontSize: 12 }}><Icon name="shield" size={14} />Check-in guaranteed</span><ImpactTag /></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 1, background: '#e4e7ec', borderRadius: 14, overflow: 'hidden', marginTop: 14 }}>
          <Link href="/calendar" style={{ background: '#F5F5F5', padding: '10px 12px' }}><div className="meta">Check-in</div><div style={{ fontSize: 14, fontWeight: 700 }}>{s.dates.checkin === todayIso() ? 'Today' : fmtDate(s.dates.checkin, s.lang)}, from {h.checkIn}</div></Link>
          <Link href="/calendar" style={{ background: '#F5F5F5', padding: '10px 12px' }}><div className="meta">Check-out</div><div style={{ fontSize: 14, fontWeight: 700 }}>{fmtDate(s.dates.checkout, s.lang)}, by {h.checkOut}</div></Link>
        </div>
        <Link href="/guests" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, background: '#F5F5F5', borderRadius: 14, padding: '10px 12px' }}><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="users" size={17} color="#000" /><span><span className="meta" style={{ display: 'block' }}>Rooms and guests</span><b style={{ fontSize: 14 }}>{guestsLabel}</b></span></span><span style={{ fontSize: 13, fontWeight: 800, color: '#000' }}>Change</span></Link>
      </section>

      <div className="hgrid"><div style={{ minWidth: 0 }}>
      <nav className="hnav" style={{ position: 'sticky', top: 0, zIndex: 12, background: '#fff', borderTop: '1px solid #ECECEC', borderBottom: '1px solid #ECECEC', display: 'flex', gap: 18, padding: '0 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {navItems.map(([id, l]) => <a key={id} href={`#${id}`} style={{ fontSize: 13, fontWeight: 600, color: '#000', padding: '12px 0', whiteSpace: 'nowrap' }}>{l}</a>)}
      </nav>

      <section className="block" id="rooms" style={{ borderTop: 0 }}>
        <h2 className="h2">Rooms at {h.name}</h2>
        <div className="meta">{rooms ? `${pricedRooms.length} room type${pricedRooms.length === 1 ? '' : 's'} · prices for your dates, all-in` : 'Checking live prices…'}</div>
        <div className="chips" style={{ marginTop: 10, flexWrap: 'wrap' }}>{RATE_FILTERS.map(([k, l]) => <Chip key={k} on={rf === k} onClick={() => setRf(k)}>{l}</Chip>)}</div>
        {!rooms && <div className="skeleton" style={{ height: 260, borderRadius: 16, marginTop: 12 }} />}
        {rooms && !rooms.length && <Empty title={roomError ? "Unable to load rooms" : "No rooms for these dates"} body={roomError || notice || 'Try different dates or another stay.'} />}
        {rooms && rooms.length > 0 && !pricedRooms.length && <Empty title="No live price for these dates" body={notice || 'This stay has no room on sale for your dates. Try different dates or another stay.'} />}
        {pricedRooms.length > 0 && !visibleRooms.length && <Empty title="No options match" body="Try another filter." />}
        {visibleRooms.slice(0, more ? 99 : 3).map((r, i) => (
          <div key={r.roomId} style={{ border: '1px solid #e4e7ec', borderRadius: 16, overflow: 'hidden', marginTop: 12 }}>
            <Link href={`/hotel/${h.hotelId}/room/${r.roomId}`} className="rail scroll" style={{ padding: 0, gap: 6 }}>{(r.photos?.length ? r.photos : [null, null]).map((p, j) => <Photo key={j} url={p} h={150} style={{ flex: j ? '0 0 40%' : '0 0 72%', borderRadius: 0 }} alt={`${r.name} at ${h.name}`} />)}</Link>
            <div style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><Link href={`/hotel/${h.hotelId}/room/${r.roomId}`} style={{ fontSize: 16, fontWeight: 800 }}>{r.name}</Link>{r.recommended && <span className="tag" style={{ background: '#F5F5F5', color: '#000' }}>Recommended</span>}</div>
              <div className="meta" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, fontSize: 12 }}>{[['size', r.size], ['bed', r.bed], ['users', r.maxOccupancy && `Sleeps ${r.maxOccupancy}`], ['monument', r.view]].filter(x => x[1]).map(([k, v]) => <span key={k} style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Icon name={k} size={15} />{v}</span>)}</div>
              <div className="meta" style={{ marginTop: 8 }}>{(r.amenities || []).join(' · ')}</div>
            </div>
            {r.rates.map((x, j) => <RateRow key={x.offerId} hotel={h} room={r} rate={x} primary={i === 0 && j === 0} />)}
            <Link href={`/hotel/${h.hotelId}/room/${r.roomId}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44, borderTop: '1px solid #ECECEC', fontSize: 13, fontWeight: 800, color: '#000' }}>See more options and room details <Icon name="chev" size={15} color="#000" sw={2.2} /></Link>
          </div>))}
        {visibleRooms.length > 3 && !more && <button className="btn ghost" style={{ width: '100%', marginTop: 12 }} onClick={() => setMore(true)}>Show {visibleRooms.length - 3} more room types</button>}
      </section>

      <section className="block" id="about">
        <h2 className="h2" style={{ marginBottom: 10 }}>About {h.name}</h2>
        <p style={{ margin: 0, fontSize: 14, lineHeight: '22px', color: '#000' }}>{cleanText(h.description) || 'Property details are being updated by the hotel.'}</p>
        {h.highlights?.length > 0 && <><div style={{ fontSize: 14, fontWeight: 800, margin: '16px 0 8px' }}>Highlights</div><div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>{h.highlights.map(x => <div key={x.title} style={{ background: '#F5F5F5', borderRadius: 14, padding: 12 }}><b style={{ fontSize: 13 }}>{x.title}</b><div className="meta">{x.note}</div></div>)}</div></>}
        {h.info && <div style={{ marginTop: 16 }}><div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>Property information</div>{Object.entries(h.info).filter(([, v]) => v).map(([k, v]) => <div key={k} className="row"><span style={{ color: '#000' }}>{k}</span><b style={{ fontWeight: 600, textAlign: 'right' }}>{v}</b></div>)}</div>}
      </section>

      {facilities.length > 0 && <section className="block" id="amenities">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}><h2 className="h2">Amenities at {h.name}</h2><Link href={`/hotel/${h.hotelId}/amenities`} className="see">See more</Link></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 14 }}>{facilities.slice(0, 10).map(f => <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}><Icon name={FAC_ICON[f] || 'check'} />{f}</div>)}</div>
      </section>}

      <section className="block" id="location">
        <h2 className="h2" style={{ marginBottom: 10 }}>Location{city ? ` in ${city}` : ""}</h2>
        {h.lat != null && h.lng != null && <Link href={`/hotel/${h.hotelId}/map`}><LiveMap items={[{ ...h, price: null }]} centre={{ lat: h.lat, lng: h.lng }} zoom={15} showCentre={false} /></Link>}
        {address && <div style={{ fontSize: 14, marginTop: 10 }}>{address}</div>}
        <div style={{ marginTop: 8 }}>{(h.nearby || []).map(n => <div key={n.name} className="row"><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Icon name={NEAR_ICON[n.type] || 'pin'} size={18} color="#000" />{n.name}</span><span className="meta">{km(n.distanceKm)}</span></div>)}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 12 }}><a className="btn sm ghost" href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer"><Icon name="nav" size={16} />Directions</a>{h.phone && <a className="btn sm ghost" href={`tel:${h.phone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />Call hotel</a>}</div>
      </section>

      <section className="block" id="reviews">
        <h2 className="h2" style={{ marginBottom: 10 }}>Ratings and reviews</h2>
        {rated ? <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}><div style={{ textAlign: 'center', flex: '0 0 auto' }}><div style={{ fontSize: 34, fontWeight: 800, lineHeight: '38px' }}>{h.rating}</div><b style={{ fontSize: 13 }}>{h.ratingLabel || 'Guest rating'}</b>{reviewCount > 0 && <div className="meta">{reviewCount} review{reviewCount === 1 ? '' : 's'}</div>}</div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>{Object.entries(sc).map(([k, v]) => <div key={k}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>{k}</span><b>{v}</b></div><div style={{ height: 6, borderRadius: 6, background: '#ECECEC', overflow: 'hidden', marginTop: 3 }}><i style={{ display: 'block', height: '100%', width: `${v * 10}%`, background: '#3B4048' }} /></div></div>)}</div></div>
          : <div className="meta" style={{ fontSize: 14, lineHeight: '20px' }}>No overall guest rating available.</div>}
        {reviewError ? <div role="alert" className="meta">Reviews could not be loaded. <button className="btn sm ghost" onClick={() => setReviewRetry(v => v + 1)}>Retry</button></div> : guestReviews === null ? <div className="skeleton" role="status" aria-label="Loading reviews" style={{ height: 100, marginTop: 12, borderRadius: 12 }} /> : !guestReviews.length ? <p className="meta">No individual guest reviews available.</p> : guestReviews.slice(0, 3).map((r, i) => <div key={i} style={{ borderTop: '1px solid #ECECEC', padding: '12px 0', overflowWrap: 'anywhere' }}><b>{r.name || 'Guest'}</b>{r.score != null && <span className="meta"> · {r.score}/10</span>}{r.date && <div className="meta">{r.date}</div>}{r.headline && <p><b>{r.headline}</b></p>}{(r.pros || r.text) && <p>{r.pros || r.text}</p>}{r.cons && <p>Could be better: {r.cons}</p>}</div>)}
        {(reviewCount > 0 || guestReviews?.length > 0) && <Link href={`/hotel/${h.hotelId}/reviews`} className="btn ghost" style={{ width: '100%', marginTop: 14 }}>Read all available reviews</Link>}
      </section>

      <section className="block" id="policies">
        <h2 className="h2" style={{ marginBottom: 6 }}>House rules and policies</h2>
        {[['clock', 'Check-in and check-out', `Check-in from ${h.checkIn} · Check-out by ${h.checkOut}`], ['id', 'ID at check-in', h.policies?.id], ['users', 'Couples', h.policies?.couples], ['family', 'Children and extra beds', h.policies?.children], ['paw', 'Pets', h.policies?.pets], ['shield', 'Other rules', h.policies?.other]].filter(x => x[2]).map(([k, t, v]) => <div key={t} style={{ display: 'flex', gap: 12, padding: '10px 0', borderTop: '1px solid #ECECEC' }}><Icon name={k} color="#000" /><span><b style={{ display: 'block', fontSize: 14 }}>{t}</b><span className="meta">{v}</span></span></div>)}
        {notice && <div style={{ marginTop: 12, border: '1px solid #E7E7E7', background: '#F5F5F5', borderRadius: 14, padding: 12, display: 'flex', gap: 10 }}><Icon name="warn" color="#000" /><span style={{ fontSize: 13, lineHeight: '19px' }}>{notice}</span></div>}
      </section>

      {h.faqs?.length > 0 && <section className="block" id="faq"><h2 className="h2" style={{ marginBottom: 4 }}>Questions guests ask</h2>{h.faqs.map((f, i) => <details key={i} open={i === 0} style={{ borderTop: '1px solid #ECECEC', padding: '12px 0' }}><summary style={{ fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{f.q}</summary><p className="meta" style={{ fontSize: 13, lineHeight: '20px', margin: '8px 0 0' }}>{f.a}</p></details>)}</section>}

      <section className="block"><h2 className="h2" style={{ marginBottom: 8 }}>Explore more</h2><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {city ? <><Link className="chip" href={cityUrl(city)}>Hotels in {city}</Link><Link className="chip" href={cityUrl(city, 'tonight')}>Last minute hotel deals {city}</Link><Link className="chip" href={cityUrl(city, 'resorts')}>Resorts near {city}</Link><Link className="chip" href={cityUrl(city, 'couple-friendly')}>Couple friendly hotels in {city}</Link></> : <Link className="chip" href="/search">More stays nearby</Link>}<Link className="chip" href="/near/station">Hotels near railway station</Link><Link className="chip" href="/near/couple-friendly">Couple friendly hotels</Link></div></section>

      </div>
      <aside className="hside d-only"><div className="card" style={{ padding: 20, boxShadow: '0 12px 30px rgba(18,26,47,.08)' }}>
        <div className="meta">Lowest price tonight</div>
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>{lowest ? <>{money(lowest.price, lowest.currency || s.currency, s.lang)} <span className="meta" style={{ fontWeight: 500 }}>/ night</span></> : <span style={{ fontSize: 20 }}>Check price for your dates</span>}</div>
        {lowest && <div style={{ fontSize: 13, color: lowest.refundable ? '#3B4048' : '#000', marginTop: 2 }}>{lowest.refundable ? `Free cancellation till ${dateTime(lowest.freeCancelUntil, s.lang) || 'check-in'}` : 'Non-refundable'}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: '#e4e7ec', borderRadius: 14, overflow: 'hidden', marginTop: 14 }}>
          <Link href="/calendar" style={{ background: '#F5F5F5', padding: '10px 12px' }}><div className="meta">Check-in</div><b style={{ fontSize: 14 }}>{s.dates.checkin === todayIso() ? 'Today' : fmtDate(s.dates.checkin, s.lang)}</b></Link>
          <Link href="/calendar" style={{ background: '#F5F5F5', padding: '10px 12px' }}><div className="meta">Check-out</div><b style={{ fontSize: 14 }}>{fmtDate(s.dates.checkout, s.lang)}</b></Link></div>
        <Link href="/guests" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F5F5F5', borderRadius: 14, padding: '10px 12px', marginTop: 8, fontSize: 14, fontWeight: 700 }}>{guestsLabel}<Icon name="chev" size={16} /></Link>
        <a href="#rooms" className="btn" style={{ width: '100%', marginTop: 14 }}>See rooms</a>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}><button className="btn sm ghost" style={{ flex: 1 }} onClick={share}><Icon name="share" size={15} />Share</button><div style={{ position: 'relative', width: 40, height: 40 }}><FavButton id={h.hotelId} /></div></div>
        {[['shield', 'Check-in guaranteed'], ['bolt', 'Instant confirmation'], ['chat', 'Support 24x7']].map(([k, t]) => <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 10, color: '#000' }}><Icon name={k} size={16} color="#3B4048" />{t}</div>)}
      </div></aside></div>

      <Ending />
      <div className="sticky-bar hbar"><div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>{lowest ? <>{money(lowest.price, lowest.currency || s.currency, s.lang)} <span className="meta" style={{ fontWeight: 500 }}>/ night</span></> : 'Check price'}</div><div style={{ fontSize: 11, color: '#3B4048', fontWeight: 600 }}>True last minute price</div></div><a href="#rooms" className="btn">Select room</a></div>
    </>
  );
}
