'use client';
// Home page travel rows (developer handover 02), adapted from web/DiscoveryRows.jsx in the code package.
// Labels come from GET /api/discovery/cards; until that answers (or if it fails) the built-in copy of the
// same labels is shown, so the home page never shows an empty or "unavailable" block.
// Uses the existing card style (.planstrip / .planstrip-i), so fonts and layout stay as they are.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CONFIG } from '@/lib/config';
import { DISCOVERY_GROUPS, normaliseGroups, cardHref } from '@/lib/discovery';

const TINTS = ['#FDECEE', '#EAF5EE', '#EEF1FB', '#FFF4E3', '#F4EEFB', '#F4F5F9'];

export default function DiscoveryRows({ city = 'you' }) {
  const [groups, setGroups] = useState(DISCOVERY_GROUPS);

  useEffect(() => {
    if (CONFIG.DEMO) return;
    const c = new AbortController();
    fetch('/api/discovery/cards', { signal: c.signal })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(d => { const g = normaliseGroups(d?.items); if (g.length) setGroups(g); })
      .catch(() => {});   // keep the built-in labels
    return () => c.abort();
  }, []);

  return groups.map(g => (
    <section className="sec" key={g.id}>
      <div className="hd">
        {g.id === 'travel-together' ? <><div><h2 className="h2">{g.title}</h2><div className="sub">Join trips, treks and rides near {city}, or start your own</div></div><Link className="see" href="/community">See trips</Link></>
          : g.id === 'trip-ideas' ? <><div><h2 className="h2">{g.title}</h2><div className="sub">Picked for this weekend and beyond</div></div><Link className="see" href="/idea/short">More</Link></>
          : <h2 className="h2">{g.title}</h2>}
      </div>
      <div className="planstrip">
        {g.cards.map((c, i) => {
          const create = c.id === 'create-your-crew';
          const style = c.image
            ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,.55)), url("${c.image}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: create ? '#141416' : TINTS[i % TINTS.length] };
          return (
            <Link key={c.id} href={cardHref(g, c)} className="planstrip-i" style={style}>
              <span className="planstrip-l" style={c.image ? { color: '#fff', marginTop: 'auto' } : create ? { color: '#fff' } : undefined}>{c.title}</span>
            </Link>
          );
        })}
      </div>
    </section>
  ));
}
