'use client';
// Travel together: Join travel (trips list, trip page, new trip), Moments and travel Ideas.
// Back end: GET/POST /api/community/trips, /api/community/trips/:id(/join|leave|messages|report), /api/moments, /api/ideas/:kind
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { Topbar, Tabs, Empty, Skeletons, Chip, Photo } from '@/components/ui';
import { todayIso } from '@/lib/format';

export const KINDS = [['', 'All'], ['buddy', 'School friends'], ['trek', 'Treks'], ['riders', 'Riders'], ['long-weekend', 'Long weekend'], ['alumni', 'Alumni'], ['classmates', 'Classmates'], ['friends', 'Old friends'], ['family', 'Family'], ['solo', 'Solo meetups']];
const kindName = k => (KINDS.find(x => x[0] === k) || [, 'Trip'])[1];
const fmt = d => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
const when = t => (t.b && t.b !== t.a ? `${fmt(t.a)} – ${fmt(t.b)}` : fmt(t.a));
const box = { background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 14 };
function Field({ label, area, ...p }) {
  return <label style={{ display: 'block', marginTop: 12 }}><span className="lbl">{label}</span>{area ? <textarea className="field" rows={4} style={{ paddingTop: 12, height: 'auto' }} {...p} /> : <input className="field" {...p} />}</label>;
}

export function TripCard({ t }) {
  const left = Math.max(0, (t.seats || 0) - (t.members?.length || 0));
  return (
    <Link href={`/community/${t.id}`} style={{ ...box, display: 'flex', gap: 12, alignItems: 'stretch' }}>
      <Photo url={t.photo} h={92} style={{ width: 92, flex: '0 0 92px' }} radius={12} seed={String(t.id).length} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="meta" style={{ color: 'var(--red)', fontWeight: 700 }}>{kindName(t.kind)}{t.circle ? ' · Private circle' : ''}</div>
        <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.01em', marginTop: 2 }}>{t.title}</div>
        <div className="meta" style={{ marginTop: 4 }}>{t.dest}{t.km != null ? ` · ${Math.round(t.km)} km` : ''} · {when(t)}</div>
        <div className="meta" style={{ marginTop: 4 }}>{t.members?.length || 0} going · {left ? `${left} spots left` : 'Full'}{t.joined ? ' · You’re in' : ''}</div>
      </div>
    </Link>
  );
}

export function Community({ initialKind = '' }) {
  const { s } = useStore(); const [kind, setKind] = useState(initialKind); const [mine, setMine] = useState(false);
  const [items, setItems] = useState(null); const [err, setErr] = useState('');
  useEffect(() => {
    if (!s.ready) return; setItems(null); setErr('');
    api.trips({ ...(kind ? { kind } : {}), ...(mine ? { mine: 1 } : {}) }).then(r => setItems(Array.isArray(r) ? r : r.items || [])).catch(e => { setErr(e.message); setItems([]); });
  }, [s.ready, kind, mine, s.point?.lat, s.point?.lng]);
  return (<>
    <Topbar title="Join travel" sub="Trips near you, nearest first" back="/" />
    <div style={{ padding: '12px 16px 0', display: 'flex', gap: 8, overflowX: 'auto' }}>
      {KINDS.map(([k, n]) => <Chip key={k || 'all'} on={kind === k} onClick={() => setKind(k)}>{n}</Chip>)}
    </div>
    <div style={{ padding: '10px 16px 0', display: 'flex', gap: 8 }}>
      <Chip on={!mine} onClick={() => setMine(false)}>Open trips</Chip>
      <Chip on={mine} onClick={() => (s.token ? setMine(true) : (location.href = '/signin?next=/community'))}>My trips</Chip>
      <div style={{ flex: 1 }} />
      <Link className="btn sm" href={s.token ? '/newtrip' : '/signin?next=/newtrip'}>Start a trip</Link>
    </div>
    <div style={{ padding: 16, display: 'grid', gap: 10 }}>
      {items === null ? <Skeletons n={3} w="100%" h={120} r={16} />
        : !items.length ? <Empty title={err ? 'Could not load trips' : 'No trips here yet'} body={err || 'Be the first — start a trip and others nearby can join.'}><Link className="btn sm" href="/newtrip" style={{ margin: '14px auto 0', width: 'fit-content' }}>Start a trip</Link></Empty>
        : items.map(t => <TripCard key={t.id} t={t} />)}
      <Link href="/moments" className="btn ghost sm" style={{ marginTop: 6 }}>Your moments</Link>
    </div>
    <div style={{ flex: 1, minHeight: 110 }} />
    <Tabs />
  </>);
}

export function Trip({ id }) {
  const { s } = useStore(); const router = useRouter();
  const [t, setT] = useState(null); const [err, setErr] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [note, setNote] = useState('');
  useEffect(() => { if (s.ready) api.trip(id).then(setT).catch(e => setErr(e.message)); }, [s.ready, id]);
  const need = () => { if (!s.token) { router.push(`/signin?next=/community/${id}`); return true; } return false; };
  const act = async fn => { if (need()) return; setBusy(true); setNote(''); try { const r = await fn(); if (r?.cancelled) { router.push('/community'); return; } if (r && r.id) setT(r); } catch (e) { setNote(e.message); } setBusy(false); };
  const share = async () => { const url = t.shareUrl || location.href; try { if (navigator.share) await navigator.share({ title: t.title, url }); else { await navigator.clipboard.writeText(url); setNote('Link copied.'); } } catch {} };
  if (err) return <><Topbar title="Trip" back="/community" /><Empty title="We could not open this trip" body={err} /></>;
  if (!t) return <><Topbar title="Trip" back="/community" /><div style={{ padding: 16 }}><Skeletons n={1} w="100%" h={260} r={18} /></div></>;
  const left = Math.max(0, (t.seats || 0) - (t.members?.length || 0));
  return (<>
    <Topbar title={kindName(t.kind)} sub={t.dest} back="/community" />
    <div style={{ padding: 16, display: 'grid', gap: 12 }}>
      <Photo url={t.photo} h={200} radius={18} seed={3} />
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>{t.title}</h1>
        <div className="meta" style={{ marginTop: 6 }}>{t.dest}{t.km != null ? ` · ${Math.round(t.km)} km away` : ''} · {when(t)}</div>
      </div>
      <div style={box}>
        <div className="meta">Organised by <b style={{ color: 'var(--ink)' }}>{t.org}</b>{t.meet ? ` · Meet at ${t.meet}` : ''}</div>
        {t.about ? <p style={{ fontSize: 14, lineHeight: '21px', margin: '8px 0 0' }}>{t.about}</p> : null}
      </div>
      <div style={box}>
        <div style={{ fontWeight: 800 }}>{t.members?.length || 0} going · {left ? `${left} spots left` : 'Full'}</div>
        <div className="meta" style={{ marginTop: 6 }}>{(t.members || []).join(', ')}</div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {t.joined
          ? <button className="btn ghost" style={{ flex: 1 }} disabled={busy} onClick={() => act(() => api.leaveTrip(id))}>{t.mine ? 'Cancel trip' : 'Leave trip'}</button>
          : <button className="btn" style={{ flex: 1 }} disabled={busy || !left || t.status === 'cancelled'} onClick={() => act(() => api.joinTrip(id))}>{left ? 'Join this trip' : 'Trip is full'}</button>}
        <button className="btn ghost" onClick={share}>Share</button>
      </div>
      {t.dest ? <Link className="btn grad sm" href={`/search?place=${encodeURIComponent(t.dest)}${t.lat ? `&lat=${t.lat}&lng=${t.lng}` : ''}`}>Find stays in {t.dest.split(',')[0]}</Link> : null}
      <div style={box}>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>Questions</div>
        {!(t.q || []).length ? <div className="meta">No questions yet.</div> : t.q.map((m, i) => <div key={i} style={{ fontSize: 13.5, padding: '6px 0', borderTop: i ? '1px solid var(--line)' : 0 }}><b>{m.n}</b> {m.t}</div>)}
        <form onSubmit={e => { e.preventDefault(); if (!msg.trim()) return; act(() => api.tripMessage(id, msg.trim())).then(() => setMsg('')); }} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input className="field" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Ask the group" maxLength={500} />
          <button className="btn sm" disabled={busy}>Send</button>
        </form>
      </div>
      {note ? <div className="meta" role="status" style={{ textAlign: 'center' }}>{note}</div> : null}
      <button className="meta" style={{ textDecoration: 'underline', justifySelf: 'center' }} onClick={() => act(async () => { await api.reportTrip(id, 'Reported from website'); setNote('Thanks, our team will review this trip.'); })}>Report this trip</button>
    </div>
    <div style={{ flex: 1, minHeight: 110 }} />
    <Tabs />
  </>);
}

export function NewTrip() {
  const { s } = useStore(); const router = useRouter();
  const [f, setF] = useState({ title: '', kind: 'buddy', dest: '', a: '', b: '', seats: 6, meet: '', about: '', budget: '', circle: false });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { if (s.ready && !s.token) router.replace('/signin?next=/newtrip'); }, [s.ready, s.token]);
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async e => {
    e.preventDefault(); setErr('');
    if (!f.title.trim() || !f.dest.trim() || !f.a) { setErr('Add a title, a destination and a start date.'); return; }
    setBusy(true);
    try { const t = await api.createTrip({ ...f, seats: Number(f.seats) || 2, b: f.b || f.a, ...(s.point ? { lat: s.point.lat, lng: s.point.lng } : {}) }); router.push(`/community/${t.id}`); }
    catch (x) { setErr(x.message); setBusy(false); }
  };
  return (<>
    <Topbar title="Start a trip" sub="Others nearby can find and join it" back="/community" />
    <form onSubmit={submit} style={{ padding: 16, maxWidth: 560 }}>
      <Field label="Trip title" value={f.title} onChange={set('title')} placeholder="Sunday ride to Tamhini Ghat" maxLength={90} />
      <label style={{ display: 'block', marginTop: 12 }}><span className="lbl">Kind of trip</span>
        <select className="field" value={f.kind} onChange={set('kind')}>{KINDS.filter(k => k[0]).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <Field label="Destination" value={f.dest} onChange={set('dest')} placeholder="Lonavala" />
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}><Field label="From" type="date" value={f.a} onChange={set('a')} /></div>
        <div style={{ flex: 1 }}><Field label="To" type="date" value={f.b} onChange={set('b')} min={f.a} /></div>
      </div>
      <Field label="People (including you)" type="number" min={2} max={50} value={f.seats} onChange={set('seats')} />
      <Field label="Meeting point" value={f.meet} onChange={set('meet')} placeholder="Pune station, 6 am" />
      <Field label="Estimated budget per person (INR)" type="number" min={0} value={f.budget} onChange={set('budget')} />
      <Field label="About the trip" area value={f.about} onChange={set('about')} placeholder="Plan, budget, what to bring" maxLength={1000} />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 14, fontSize: 14 }}><input type="checkbox" checked={f.circle} onChange={set('circle')} />Private circle — only people with the link can see it</label>
      {err ? <div role="alert" style={{ color: 'var(--red)', fontSize: 13.5, marginTop: 12 }}>{err}</div> : null}
      <button className="btn" style={{ width: '100%', marginTop: 18 }} disabled={busy}>{busy ? 'Posting…' : 'Create and share trip'}</button>
    </form>
    <div style={{ flex: 1, minHeight: 110 }} />
    <Tabs />
  </>);
}

export function Moments() {
  const { s } = useStore(); const router = useRouter();
  const [items, setItems] = useState(null); const [f, setF] = useState({ title: '', place: '', text: '' }); const [err, setErr] = useState('');
  useEffect(() => { if (!s.ready) return; if (!s.token) { router.replace('/signin?next=/moments'); return; } api.moments().then(r => setItems(Array.isArray(r) ? r : r.items || [])).catch(e => { setErr(e.message); setItems([]); }); }, [s.ready, s.token]);
  const add = async e => { e.preventDefault(); if (!f.text.trim()) { setErr('Write your moment.'); return; } setErr(''); try { const m = await api.addMoment({ ...f, date: todayIso() }); setItems([m, ...(items || [])]); setF({ title: '', place: '', text: '' }); } catch (x) { setErr(x.message); } };
  const del = async id => { try { await api.deleteMoment(id); setItems(items.filter(m => m.id !== id)); } catch (x) { setErr(x.message); } };
  return (<>
    <Topbar title="Moments" sub="Places and memories you want to keep" back="/account" />
    <form onSubmit={add} style={{ ...box, margin: 16 }}>
      <Field label="Moment" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Sunset at Rajmachi fort" maxLength={80} />
      <Field label="Place" value={f.place} onChange={e => setF({ ...f, place: e.target.value })} placeholder="Lonavala" />
      <Field label="What happened" area value={f.text} onChange={e => setF({ ...f, text: e.target.value })} maxLength={2000} />
      <button className="btn sm" style={{ marginTop: 12 }}>Save moment</button>
    </form>
    {err ? <div role="alert" style={{ color: 'var(--red)', fontSize: 13.5, padding: '0 16px' }}>{err}</div> : null}
    <div style={{ padding: '0 16px 16px', display: 'grid', gap: 10 }}>
      {items === null ? <Skeletons n={2} w="100%" h={90} r={16} />
        : !items.length ? <Empty title="No moments yet" body="Save a place or memory from your trips — Travox can save them for you too." />
        : items.map(m => <div key={m.id} style={{ ...box, display: 'flex', gap: 10 }}>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>{m.title}</div><div className="meta" style={{ marginTop: 3 }}>{[m.place, fmt(m.date)].filter(Boolean).join(' · ')}</div>{m.text ? <div style={{ fontSize: 13.5, marginTop: 6, whiteSpace: 'pre-wrap' }}>{m.text}</div> : null}</div>
          <button className="meta" onClick={() => del(m.id)} aria-label="Delete moment">Delete</button>
        </div>)}
    </div>
    <div style={{ flex: 1, minHeight: 110 }} />
    <Tabs />
  </>);
}

export const IDEA_KINDS = { short: 'Weekend nearby', next: 'Next weekend' };
export function Idea({ kind }) {
  const { s } = useStore(); const [d, setD] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { if (s.ready) api.ideas(kind).then(r => setD(Array.isArray(r) ? { items: r } : r)).catch(e => setErr(e.message)); }, [s.ready, kind, s.currency, s.point?.lat, s.point?.lng]);
  const q = d?.dates ? `&checkin=${d.dates.checkin}&checkout=${d.dates.checkout}` : '';
  return (<>
    <Topbar title={d?.title || IDEA_KINDS[kind] || 'Travel ideas'} sub={d?.dates ? `${fmt(d.dates.checkin)} – ${fmt(d.dates.checkout)}` : 'Picked for where you are'} back="/" />
    <div style={{ padding: '12px 16px 0', display: 'flex', gap: 8, overflowX: 'auto' }}>
      {Object.entries(IDEA_KINDS).map(([k, n]) => <Link key={k} href={`/idea/${k}`}><Chip on={k === kind}>{n}</Chip></Link>)}
    </div>
    <div className="dgrid g3" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12, padding: 16 }}>
      {err ? <Empty title="Could not load ideas" body={err} />
        : !d ? <Skeletons n={4} w="100%" h={180} r={16} />
        : (d.items || []).map((p, i) => <Link key={p.name + i} href={`/search?place=${encodeURIComponent(p.name)}${p.lat ? `&lat=${p.lat}&lng=${p.lng}` : ''}${q}`} style={{ display: 'block' }}>
          <Photo url={p.photo} h={150} radius={16} seed={i} />
          <div style={{ fontWeight: 800, marginTop: 8 }}>{p.name}</div>
          <div className="meta">{[p.distanceKm != null ? `${Math.round(p.distanceKm)} km` : '', p.minPrice ? `from ${p.currency || '₹'} ${Math.round(p.minPrice)}` : ''].filter(Boolean).join(' · ')}</div>
        </Link>)}
    </div>
    <div style={{ padding: '0 16px 16px' }}><Link className="btn ghost sm" href="/community">See trips people are planning</Link></div>
    <div style={{ flex: 1, minHeight: 110 }} />
    <Tabs />
  </>);
}
