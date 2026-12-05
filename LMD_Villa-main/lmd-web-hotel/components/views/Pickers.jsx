'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Icon } from '@/lib/icons';
import { api } from '@/lib/api';
import { useStore } from '@/lib/store';
import { fmtDate, todayIso, localIso, addDaysIso } from '@/lib/format';
import { Topbar, Chip } from '@/components/ui';

const iso = d => localIso(d);
const add = (s, n) => addDaysIso(s, n);

export function Calendar() {
  const { s, set } = useStore(); const router = useRouter();
  const [a, setA] = useState(s.dates.checkin), [b, setB] = useState(s.dates.checkout);
  useEffect(() => { setA(s.dates.checkin); setB(s.dates.checkout); }, [s.ready]);
  const today = todayIso();
  const quick = [['Tonight', today, add(today, 1)], ['Tomorrow', add(today, 1), add(today, 2)], ['This weekend', (() => { const d = new Date(); const sat = add(today, (6 - d.getDay() + 7) % 7); return sat; })(), null], ['Next weekend', (() => { const d = new Date(); return add(today, ((6 - d.getDay() + 7) % 7) + 7); })(), null]].map(([l, x, y]) => [l, x, y || add(x, 1)]);
  const months = useMemo(() => [0, 1, 2].map(k => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k); return d; }), []);
  const pick = d => { if (!a || (a && b) || d <= a) { setA(d); setB(null); } else { if ((new Date(d) - new Date(a)) / 864e5 > 30) return; setB(d); } };
  const nights = a && b ? Math.round((new Date(b) - new Date(a)) / 864e5) : 0;
  return (
    <>
      <Topbar title="Select dates" sub="Last minute, tonight or later" />
      <section style={{ padding: '14px 16px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
          <div style={{ border: `1.5px solid ${b ? '#ECECEC' : '#D9263E'}`, borderRadius: 14, padding: '10px 12px' }}><span className="meta">Check-in</span><b style={{ display: 'block', fontSize: 15 }}>{a ? (a === today ? 'Today' : fmtDate(a, s.lang)) : 'Select'}</b></div>
          <div style={{ border: `1.5px solid ${b ? '#D9263E' : '#ECECEC'}`, borderRadius: 14, padding: '10px 12px' }}><span className="meta">Check-out</span><b style={{ display: 'block', fontSize: 15 }}>{b ? fmtDate(b, s.lang) : 'Select'}</b></div>
        </div>
        <div className="chips" style={{ marginTop: 12 }}>{quick.map(([l, x, y]) => <Chip key={l} on={a === x && b === y} onClick={() => { setA(x); setB(y); }}>{l}</Chip>)}</div>
        {months.map(m => {
          const y = m.getFullYear(), mo = m.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
          return <div key={mo} style={{ marginTop: 18 }}><b style={{ fontSize: 15 }}>{m.toLocaleDateString(s.lang || undefined, { month: 'long', year: 'numeric' })}</b>
            <div className="cal meta" style={{ margin: '8px 0 6px', fontWeight: 700 }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="cal">{Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}{Array.from({ length: n }, (_, i) => { const d = iso(new Date(Date.UTC(y, mo, i + 1))); const edge = d === a || d === b; const inn = a && b && d > a && d < b;
              return <button key={d} disabled={d < today} className={edge ? 'edge' : inn ? 'in' : ''} onClick={() => pick(d)} aria-label={d} aria-pressed={edge}>{i + 1}</button>; })}</div></div>;
        })}
      </section>
      <div className="sticky-bar" style={{ marginTop: 20 }}><div style={{ flex: 1 }}><b style={{ fontSize: 15 }}>{nights ? `${nights} night${nights > 1 ? 's' : ''}` : 'Pick check-out'}</b><div className="meta">{a && fmtDate(a, s.lang)}{b ? ` → ${fmtDate(b, s.lang)}` : ''}</div></div>
        <button className="btn" disabled={!nights} onClick={() => { set({ dates: { checkin: a, checkout: b } }); router.back(); }}>Apply dates</button></div>
    </>
  );
}

export function Guests() {
  const { s, set } = useStore(); const router = useRouter();
  const [rooms, setRooms] = useState(s.rooms), [pet, setPet] = useState(s.pet);
  useEffect(() => { setRooms(s.rooms); setPet(s.pet); }, [s.ready]);
  const upd = (i, patch) => setRooms(r => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const a = rooms.reduce((n, r) => n + r.adults, 0), c = rooms.reduce((n, r) => n + r.children.length, 0);
  const Step = ({ v, min, max, on, what, one }) => <span role="group" aria-label={what} style={{ display: 'flex', alignItems: 'center', gap: 12 }}><button type="button" className="step" disabled={v <= min} onClick={() => on(v - 1)} aria-label={`Remove one ${one}`}>−</button><b aria-live="polite" style={{ fontSize: 16, minWidth: 16, textAlign: 'center' }}>{v}<span className="sr-only"> {what}</span></b><button type="button" className="step" disabled={v >= max} onClick={() => on(v + 1)} aria-label={`Add one ${one}`}>+</button></span>;
  return (
    <>
      <Topbar title="Rooms and guests" sub="Add rooms, adults and children" />
      <section style={{ padding: '6px 16px 0' }}>
        {rooms.map((r, i) => <div key={i} className="card" style={{ padding: 14, marginTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontSize: 15 }}>Room {i + 1}</b>{i > 0 && <button style={{ fontSize: 12, fontWeight: 700, color: '#000' }} onClick={() => setRooms(x => x.filter((_, j) => j !== i))}>Remove</button>}</div>
          <div className="row" style={{ alignItems: 'center' }}><span><b style={{ display: 'block' }}>Adults</b><span className="meta">Age 13+</span></span><Step what={`adults in room ${i + 1}`} one="adult" v={r.adults} min={1} max={6} on={v => upd(i, { adults: v })} /></div>
          <div className="row" style={{ alignItems: 'center' }}><span><b style={{ display: 'block' }}>Children</b><span className="meta">Age 0 to 12</span></span><Step what={`children in room ${i + 1}`} one="child" v={r.children.length} min={0} max={4} on={v => upd(i, { children: v > r.children.length ? [...r.children, 5] : r.children.slice(0, v) })} /></div>
          {r.children.map((age, k) => <div key={k} style={{ marginTop: 8 }}><span className="meta" id={`age-${i}-${k}`}>Child {k + 1} age</span><div className="chips" role="group" aria-labelledby={`age-${i}-${k}`} style={{ marginTop: 6 }}>{Array.from({ length: 13 }, (_, n) => <Chip key={n} on={age === n} onClick={() => upd(i, { children: r.children.map((x, z) => (z === k ? n : x)) })}>{n}</Chip>)}</div></div>)}
        </div>)}
        {rooms.length < 8 && <button onClick={() => setRooms(r => [...r, { adults: 1, children: [] }])} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: 48, marginTop: 10, border: '1.5px dashed #c9ced8', borderRadius: 14, fontSize: 14, fontWeight: 800 }}>+ Add another room</button>}
        <label htmlFor="pet" style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 14, background: '#F5F5F5', borderRadius: 14, padding: 12, cursor: 'pointer' }}><Icon name="paw" size={18} color="#000" /><span id="pet-l" style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>Travelling with a pet</span><input id="pet" aria-labelledby="pet-l" type="checkbox" checked={pet} onChange={e => setPet(e.target.checked)} style={{ width: 22, height: 22, accentColor: '#000' }} /></label>
      </section>
      <div className="sticky-bar" style={{ marginTop: 20 }}><div style={{ flex: 1 }}><b style={{ fontSize: 15 }}>{rooms.length} room{rooms.length > 1 ? 's' : ''} · {a} adult{a > 1 ? 's' : ''}{c ? ` · ${c} child${c > 1 ? 'ren' : ''}` : ''}</b></div><button className="btn" onClick={() => { set({ rooms, pet }); router.back(); }}>Done</button></div>
    </>
  );
}

const LANGS = [['en', 'English'], ['hi', 'हिन्दी'], ['mr', 'मराठी'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['ar', 'العربية'], ['ja', '日本語']];
export function Locale() {
  const { s, set } = useStore(); const router = useRouter(); const qp = useSearchParams();
  const [tab, setTab] = useState(qp.get('tab') || 'currency'), [q, setQ] = useState('');
  const [list, setList] = useState([]), [cur, setCur] = useState(s.currency), [lang, setLang] = useState(s.lang), [langs, setLangs] = useState(LANGS);
  useEffect(() => { api.currencies().then(setList).catch(() => {}); api.languages().then(l => Array.isArray(l) && l.length && setLangs(l.map(x => [x.code, x.native]))).catch(() => {}); }, []);
  useEffect(() => { setCur(s.currency); setLang(s.lang); }, [s.ready]);
  const ql = q.toLowerCase();
  return (
    <>
      <Topbar title="Currency and language" sub="Prices and site language" />
      <section style={{ padding: '14px 16px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', background: '#F5F5F5', borderRadius: 12, padding: 4 }}>{[['currency', 'Currency'], ['language', 'Language']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} style={{ borderRadius: 9, padding: 9, fontSize: 13, fontWeight: 800, background: tab === k ? '#fff' : 'transparent', color: tab === k ? '#000' : '#000' }}>{l}</button>)}</div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, border: '1px solid #c9ced8', borderRadius: 12, padding: '0 12px', height: 46 }}><Icon name="search" size={18} color="#000" /><input value={q} onChange={e => setQ(e.target.value)} placeholder={tab === 'currency' ? 'Search currency' : 'Search language'} style={{ flex: 1, border: 0, outline: 'none', font: '500 14px var(--sans)' }} /></label>
        <div style={{ marginTop: 6 }}>{tab === 'currency'
          ? list.filter(c => !ql || c.code.toLowerCase().includes(ql) || c.name.toLowerCase().includes(ql)).map(c => <label key={c.code} className="row" style={{ alignItems: 'center', cursor: 'pointer' }}><span><b>{c.code}</b> <span className="meta">{c.name}</span></span><input type="radio" name="cur" checked={cur === c.code} onChange={() => setCur(c.code)} style={{ width: 20, height: 20, accentColor: '#000' }} /></label>)
          : langs.filter(([c, n]) => !ql || n.toLowerCase().includes(ql) || c.includes(ql)).map(([code, n]) => <label key={code} className="row" style={{ alignItems: 'center', cursor: 'pointer' }}><b>{n}</b><input type="radio" name="lang" checked={lang === code} onChange={() => setLang(code)} style={{ width: 20, height: 20, accentColor: '#000' }} /></label>)}</div>
      </section>
      <div className="sticky-bar" style={{ marginTop: 20 }}><button className="btn" style={{ width: '100%' }} onClick={() => { const changed = lang !== s.lang; set({ currency: cur, lang }); if (changed) { document.cookie = lang === 'en' ? 'googtrans=;path=/;max-age=0' : `googtrans=/en/${({ zh: 'zh-CN', fil: 'tl', he: 'iw' })[lang] || lang};path=/`; setTimeout(() => location.reload(), 150); } else router.back(); }}>Save</button></div>
    </>
  );
}
