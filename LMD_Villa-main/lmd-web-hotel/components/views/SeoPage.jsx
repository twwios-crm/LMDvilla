// One view for all 5 SEO templates (server rendered). Text comes from lib/seo.js, data from GET /api/seo/page.
import Link from 'next/link';
import { SearchBox } from '@/components/views/Home';
import { Icon } from '@/lib/icons';
import { Tabs } from '@/components/ui';
import Ending from '@/components/Ending';
import SeoHotels from './SeoHotels';
import { NEED_LABEL, NEEDS, TIMES, cityUrl } from '@/lib/seo';
import { money } from '@/lib/format';

const KIND_ICON = { station: 'train', airport: 'plane', hospital: 'hospital', landmark: 'monument' };
const KIND_NAME = { station: 'Railway stations', airport: 'Airports', hospital: 'Hospitals', landmark: 'Landmarks' };

export default function SeoPage({ d, copy }) {
  const c = d.city, st = d.stats || {};
  const centre = d.kind === 'area' ? d.area : d.kind === 'place' ? d.place : { lat: c.lat, lng: c.lng };
  const radiusKm = d.kind === 'area' ? 2.5 : d.kind === 'place' ? (d.place.kind === 'airport' ? 10 : 4) : 15;
  const nq = d.kind === 'need' ? { 'couple-friendly': { filters: 'couple' }, 'pet-friendly': { filters: 'pet' }, family: { filters: 'family' }, pool: { filters: 'pool' }, villas: { type: 'villa' }, resorts: { type: 'resort' }, budget: { sort: 'price' } }[d.need] || {} : {};
  const searchHref = `/search?place=${encodeURIComponent(d.kind === 'area' ? `${d.area.name}, ${c.name}` : d.kind === 'place' ? d.place.name : c.name)}&lat=${centre.lat}&lng=${centre.lng}${nq.filters ? `&filters=${nq.filters}` : ''}`;
  const byKind = (d.places || []).reduce((m, p) => ((m[p.kind] = m[p.kind] || []).push(p), m), {});

  return (
    <>
      <section className="hero bleed seo-hero" style={{ paddingTop: 14 }}>
        <nav aria-label="Breadcrumb" className="meta" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{copy.crumbs.map(([n, u], i) => <span key={u}>{i > 0 && '› '}{i < copy.crumbs.length - 1 ? <Link href={u} style={{ color: '#fff', fontWeight: 600 }}>{n}</Link> : <span>{n}</span>}</span>)}</nav>
        <h1 style={{ margin: '14px 0 10px', textAlign: 'left' }}>{copy.h1.pre} <span className="serif">{copy.h1.em}</span>{copy.h1.post ? ` ${copy.h1.post.replace(/^, /, ', ')}` : ''}</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: '22px', color: '#fff', maxWidth: 760 }}>{copy.intro[0]}</p>
        <div style={{ marginTop: 14, maxWidth: 760 }}><SearchBox compact initial={d.kind === 'place' ? d.place.name : d.kind === 'area' ? `${d.area.name}, ${c.name}` : c.name} /></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {[['bed', `${st.total || d.hotels.length} stays`], copy.from && ['tag', `From ${copy.from}`], st.avgRating && ['star', `Avg rating ${st.avgRating}`], ['shield', 'Check-in guaranteed']].filter(Boolean).map(([k, t]) => <span key={t} className="chip" style={{ background: 'rgba(255,255,255,.85)', borderColor: '#E7E7E7' }}><Icon name={k} size={14} color="#000" />{t}</span>)}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}><Link href={searchHref} className="btn" style={{ flex: '1 1 220px', maxWidth: 320 }}><Icon name="search" size={18} color="#fff" />Check prices for your dates</Link><Link href="/near" className="btn ghost" style={{ flex: '1 1 160px', maxWidth: 220, borderColor: '#E7E7E7' }}><Icon name="loc" size={17} />Near me</Link></div>
      </section>

      {d.kind !== 'need' && d.kind !== 'place' && <section style={{ padding: '18px 16px 0' }}><div className="chips" style={{ flexWrap: 'wrap' }}>{NEEDS.slice(0, 8).map(n => <Link key={n} className="chip" href={cityUrl(c.name, n)}><Icon name={NEED_LABEL[n][1]} size={14} color="#000" />{NEED_LABEL[n][0]}</Link>)}</div></section>}

      <SeoHotels initial={d.hotels} centre={centre} radiusKm={radiusKm} query={nq} searchHref={searchHref} total={st.total} />

      {copy.kw && <section className="sec" style={{ padding: '32px 16px 0' }}>
        {copy.kw.h2 && <h2 className="h2" style={{ marginBottom: 8 }}>{copy.kw.h2}</h2>}
        {copy.kw.text && <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: '23px', color: '#000', maxWidth: 860 }}>{copy.kw.text}</p>}
        {copy.kw.links.length > 0 && <><h3 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 8px' }}>Popular searches in {c.name}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{copy.kw.links.map(([t, u]) => <Link key={u} className="chip" href={u}><Icon name="search" size={14} color="#000" />{t}</Link>)}</div></>}
      </section>}

      <section className="sec" style={{ padding: '32px 16px 0' }}>
        <h2 className="h2" style={{ marginBottom: 8 }}>About staying in {copy.where}</h2>
        {copy.intro.map((p, i) => <p key={i} style={{ margin: '0 0 10px', fontSize: 15, lineHeight: '23px', color: '#000', maxWidth: 860 }}>{p}</p>)}
        {st.priced > 0 && <div className="dgrid g4 seo-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8, marginTop: 8 }}>
          {[['Stays with rooms', st.total], ['Lowest price', copy.from], ['Typical price', st.avgPrice && money(st.avgPrice, st.currency, 'en-IN')], ['Rated 8.5+', st.topRated]].filter(x => x[1] != null && x[1] !== '').map(([l, v]) => <div key={l} className="card" style={{ padding: '12px 14px' }}><div style={{ fontSize: 20, fontWeight: 900, color: '#000' }}>{v}</div><div className="meta">{l}</div></div>)}
        </div>}
      </section>

      {d.areas?.length > 0 && <section className="sec" style={{ padding: '32px 16px 0' }}><h2 className="h2" style={{ marginBottom: 12 }}>{d.kind === 'area' ? `Other areas in ${c.name}` : `Popular areas in ${c.name}`}</h2>
        <div className="dgrid g4" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>{d.areas.filter(a => a.slug !== d.area?.slug).slice(0, 16).map(a => <Link key={a.slug} href={cityUrl(c.name, a.slug)} className="card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="pin" size={17} color="#000" /><span style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>Hotels in {a.name}</b><span className="meta">{a.count} stays{a.distanceKm ? ` · ${Math.round(a.distanceKm * 10) / 10} km from centre` : ''}</span></span></Link>)}</div></section>}

      {Object.keys(byKind).length > 0 && <section className="sec" style={{ padding: '32px 16px 0' }}><h2 className="h2" style={{ marginBottom: 12 }}>Hotels near places in {c.name}</h2>
        {Object.entries(byKind).map(([k, ps]) => <div key={k} style={{ marginBottom: 12 }}><div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>{KIND_NAME[k]}</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{ps.filter(p => p.slug !== d.place?.slug).map(p => <Link key={p.slug} className="chip" href={`/hotels-near/${p.slug}`}><Icon name={KIND_ICON[k]} size={14} color="#000" />Hotels near {p.name}</Link>)}</div></div>)}</section>}

      <section className="sec" style={{ padding: '32px 16px 0' }}><h2 className="h2" style={{ marginBottom: 12 }}>More ways to stay in {c.name}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {d.kind !== 'city' && <Link className="chip" href={cityUrl(c.name)}><Icon name="building" size={14} color="#000" />All hotels in {c.name}</Link>}
          {Object.entries(TIMES).filter(([k]) => k !== d.time).map(([k, t]) => <Link key={k} className="chip" href={cityUrl(c.name, k)}><Icon name="cal" size={14} color="#000" />Hotels in {c.name} {t}</Link>)}
          {NEEDS.filter(n => n !== d.need).map(n => <Link key={n} className="chip" href={cityUrl(c.name, n)}><Icon name={NEED_LABEL[n][1]} size={14} color="#000" />{NEED_LABEL[n][0]} in {c.name}</Link>)}
        </div></section>

      {d.nearbyCities?.length > 0 && <section className="sec" style={{ padding: '32px 16px 0' }}><h2 className="h2" style={{ marginBottom: 4 }}>Stays near {c.name}</h2><h3 className="meta" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Last minute hotels in nearby cities</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{d.nearbyCities.map(n => <Link key={n.slug} className="chip" href={`/hotels/${n.slug}`}>Hotels in {n.name} <span className="meta">· {n.distanceKm} km</span></Link>)}</div></section>}

      <section className="sec" style={{ padding: '32px 16px 0' }}><h2 className="h2" style={{ marginBottom: 6 }}>Questions about {copy.what} in {copy.where}</h2>
        {copy.faqs.map(([q, a], i) => <details key={q} open={i === 0} style={{ borderTop: '1px solid #ECECEC', padding: '12px 0' }}><summary style={{ fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>{q}</summary><p className="meta" style={{ fontSize: 14, lineHeight: '21px', margin: '6px 0 0' }}>{a}</p></details>)}
        <div className="meta" style={{ marginTop: 10 }}>Prices and availability updated {new Date(d.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}.</div></section>
      <Ending />
      <Tabs />
    </>
  );
}
