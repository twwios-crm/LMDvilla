// /stays/<need> — national hub for one way to stay: "cheap hotels", "pet friendly hotels",
// "villas with private pool", "hotels under ₹2000". Server-rendered, self-canonical, refreshed daily.
// Every hub links to all city pages (/hotels/<city>), so cities gain inbound internal links.
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Icon } from '@/lib/icons';
import { serverGet } from '@/lib/server';
import { CONFIG } from '@/lib/config';
import { STAYS, STAY_SLUGS } from '@/lib/stays';
import Ending from '@/components/Ending';
import { Tabs } from '@/components/ui';

export const revalidate = 86400;

const citySlug = c => c.slug || String(c.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function generateStaticParams() { return STAY_SLUGS.map(need => ({ need })); }

export function generateMetadata({ params }) {
  const s = STAYS[params.need];
  if (!s) return {};
  const [label, , why] = s, yr = new Date().getFullYear();
  return {
    title: { absolute: `${label} in India and Worldwide – Book Online (${yr}) | Last Minutes Deal` },
    description: `Compare and book ${label.toLowerCase()} with ${why}. Live last minute prices, guest ratings, free cancellation on many stays and instant confirmation.`,
    alternates: { canonical: `/stays/${params.need}` }
  };
}

export default async function Page({ params }) {
  const s = STAYS[params.need];
  if (!s) notFound();
  const [label, icon, why, query] = s;
  const lower = label.toLowerCase();
  const all = await serverGet('/seo/cities', {}, revalidate);
  const cities = Array.isArray(all) ? all : [];
  const india = cities.filter(c => c.country === 'India'), world = cities.filter(c => c.country !== 'India');
  const others = STAY_SLUGS.filter(n => n !== params.need);
  const faqs = [
    [`Where can I book ${lower}?`, cities.length ? `${cities.length} cities are covered, in India and worldwide. Pick a city to see every stay, nearest first.` : 'Cities in India and worldwide are covered. Pick a city to see every stay, nearest first.'],
    [`Are prices for ${lower} live?`, `Yes. Prices and availability are live for your dates, so they change through the day. Search with your dates to see the final price in your currency.`],
    ['Can I pay at the property?', 'Many partner stays offer Pay at hotel or Free cancellation. Look for the tag on each stay.']
  ];
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: CONFIG.SITE_URL + '/' }, { '@type': 'ListItem', position: 2, name: label, item: `${CONFIG.SITE_URL}/stays/${params.need}` }] },
      cities.length ? { '@type': 'ItemList', name: `${label} by city`, numberOfItems: cities.length, itemListElement: cities.slice(0, 50).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${label} in ${c.name}`, url: CONFIG.SITE_URL + `/hotels/${citySlug(c)}` })) } : null,
      { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ].filter(Boolean)
  };
  const chip = { display: 'inline-flex', alignItems: 'center', gap: 6 };

  return (
    <>
      <section className="hero bleed seo-hero" style={{ paddingTop: 14 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <nav aria-label="Breadcrumb" className="meta" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          <span><Link href="/" style={{ color: '#000', fontWeight: 600 }}>Home</Link> › </span><span>{label}</span>
        </nav>
        <h1 style={{ margin: '14px 0 10px', textAlign: 'left' }}>{label} <span className="serif">booked online</span></h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: '22px', color: '#000', maxWidth: 760 }}>
          Compare and book {lower} with {why}{cities.length ? `, in ${cities.length} cities in India and worldwide` : ''}. Live prices, guest ratings and instant confirmation, with pay at hotel on many stays.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {[['bed', 'Rooms tonight'], ['shield', 'Check-in guaranteed'], ['chat', 'Support 24x7']].map(([k, t]) => <span key={t} className="chip" style={{ background: 'rgba(255,255,255,.85)', borderColor: '#E7E7E7' }}><Icon name={k} size={14} color="#000" />{t}</span>)}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          <Link href={`/search?${query}`} className="btn" style={{ flex: '1 1 220px', maxWidth: 320 }}><Icon name={icon} size={18} color="#fff" />See {lower} for your dates</Link>
          <Link href="/near" className="btn ghost" style={{ flex: '1 1 160px', maxWidth: 220, borderColor: '#E7E7E7' }}><Icon name="loc" size={17} />Near me</Link>
        </div>
      </section>

      <section className="sec" style={{ padding: '32px 16px 0' }}>
        <h2 className="h2" style={{ marginBottom: 8 }}>{label} in India</h2>
        <p className="meta" style={{ margin: '0 0 10px' }}>Pick a city to see every stay, nearest first, with live prices for your dates.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(india.length ? india : cities).map(c => <Link key={citySlug(c)} className="chip" href={`/hotels/${citySlug(c)}`} style={chip}><Icon name="pin" size={14} color="#000" />{label} in {c.name}</Link>)}
        </div>
      </section>

      {world.length > 0 && <section className="sec" style={{ padding: '32px 16px 0' }}>
        <h2 className="h2" style={{ marginBottom: 10 }}>{label} worldwide</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {world.map(c => <Link key={citySlug(c)} className="chip" href={`/hotels/${citySlug(c)}`} style={chip}><Icon name="globe" size={14} color="#000" />{label} in {c.name}</Link>)}
        </div>
      </section>}

      <section className="sec" style={{ padding: '32px 16px 0' }}>
        <h2 className="h2" style={{ marginBottom: 12 }}>Other ways to stay</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {others.map(n => <Link key={n} className="chip" href={`/stays/${n}`} style={chip}><Icon name={STAYS[n][1]} size={14} color="#000" />{STAYS[n][0]}</Link>)}
        </div>
      </section>

      <section className="sec" style={{ padding: '32px 16px 0' }}>
        <h2 className="h2" style={{ marginBottom: 6 }}>Questions about {lower}</h2>
        {faqs.map(([q, a], i) => <details key={q} open={i === 0} style={{ borderTop: '1px solid #ECECEC', padding: '12px 0' }}><summary style={{ fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>{q}</summary><p className="meta" style={{ fontSize: 14, lineHeight: '21px', margin: '6px 0 0' }}>{a}</p></details>)}
      </section>

      <Ending />
      <Tabs />
    </>
  );
}
