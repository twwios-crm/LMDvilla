'use client';
// Stay-type shortcuts under the search box. Always all six, whatever the live inventory is:
// the row is a fixed way into the catalogue. Tap -> nearest-first search filtered to that kind.
import Link from 'next/link';

const TYPES = [
  {
    key: 'hotel', label: 'Hotels', fg: '#3F6FD8', bg: '#E9F3FD',
    d: <><path d="M3 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /><path d="M15 9h4a2 2 0 0 1 2 2v10" /><path d="M3 21h18" /><path d="M7 7h2M7 11h2M7 15h2M11 7h1M11 11h1M11 15h1" /></>,
  },
  {
    key: 'villa', label: 'Villas', fg: '#2E8B57', bg: '#EAF7EE',
    d: <><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /><path d="M10 20v-5h4v5" /></>,
  },
  {
    key: 'luxury-villa', label: 'Luxury villas', fg: '#C79A2E', bg: '#FEF7DA', href: '/search?type=luxury-villa',
    d: <><path d="M3 18h18" /><path d="M4 8l4 4 4-7 4 7 4-4-2 9H6z" /></>,
  },
  {
    key: 'resort', label: 'Resorts', fg: '#E08A5B', bg: '#FFF1E6',
    d: <><path d="M3.5 12a8.5 8.5 0 0 1 17 0" /><path d="M12 12v6.5a2.5 2.5 0 0 0 5 0" /><path d="M3 12h18" /></>,
  },
  {
    key: 'camping', label: 'Camping', fg: '#2C9A93', bg: '#E4F6F6',
    d: <><path d="M3 20L12 4l9 16z" /><path d="M12 4v16" /><path d="M9 20l3-5 3 5" /></>,
  },
  {
    key: 'bnb', label: 'Homestays & BnB', fg: '#7B5BD6', bg: '#F0ECFD', d: <><path d="M4 11l8-7 8 7v9H4z" /><path d="M9 20v-5h6v5" /></>,
  },
];

export default function StayTypes() {
  return (
    <section aria-label="Browse by stay type" className="sec" style={{ paddingTop: 28, paddingBottom: 0 }}>
      <div className="staytypes">
        {TYPES.map(t => (
          <Link key={t.key} href={t.href || `/search?type=${t.key}`} className="staytype">
            <span className="staytype-ic" style={{ background: t.bg }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={t.fg} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.d}</svg>
            </span>
            <span className="staytype-l">{t.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
