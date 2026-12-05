'use client';
// Shared ending on every page: promise, mission and impact, partner, support, footer.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@/lib/icons';
import { CONFIG } from '@/lib/config';
import { api } from '@/lib/api';

// Simple brand marks for the social row (single-colour, 20px).
const SOCIAL_SVG = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></>,
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1z" />,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
  youtube: <><rect x="2.5" y="6" width="19" height="12" rx="4" /><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" /></>,
  x: <path d="M4 4l16 16M20 4L4 20" />,
  whatsapp: <><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z" /><path d="M9.5 9.5c.5 2 2 3.5 4 4l1-1 1.5.8-.5 1.5c-3 .2-6.3-3-6.3-6l1.5-.6.8 1.5z" /></>,
};

const PROMISE = [['bolt', 'Last-minute prices', 'Live prices, no extras'], ['shield', 'Check-in guaranteed', 'Rebook or refund'], ['refund', 'Refunds, tracked', 'Track every refund'], ['chat', 'Real people, 24/7', 'Call, chat or email']];
const Col = ({ t, items }) => <div><div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, letterSpacing: '-0.01em' }}>{t}</div>{items.map(([l, h]) => <Link key={l} href={h} style={{ display: 'block', color: '#41454E', fontSize: 12.5, lineHeight: '27px' }}>{l}</Link>)}</div>;

export default function Ending() {
  const [impact, setImpact] = useState({ nights: '5,000+', travellers: '25,000+' });
  useEffect(() => { api.impact().then(i => i && setImpact(i)).catch(() => {}); }, []);
  const facts = [
    ['leaf', 'Sustainable stays', '#EAF7EE', '#2E8B57'],
    ['globe', 'Responsible travel', '#E9F3FD', '#3F6FD8'],
    ['trend', 'Real impact, daily', '#FCECED', '#D8263E'],
  ];
  const figures = [
    [impact.nights, 'Nights brought to life'],
    [impact.travellers, 'Travellers connected'],
    ['CO₂', 'Carbon impact, lowered with every stay'],
  ];
  return (
    <>
      <section className="endsec promise">
        <div className="promise-hd">
          <h2 className="promise-h2">The <em>LMD</em> promise</h2>
        </div>
        <div className="promise4">
          {PROMISE.map(([k, t, s]) => <div key={t} className="pcard">
            <span className="pcard-icon"><Icon name={k} size={17} color="#D8263E" sw={1.8} /></span>
            <span className="pcard-body"><b>{t}</b><span className="pcard-sub">{s}</span></span>
          </div>)}
        </div>
      </section>

      <div className="mp">
        <section className="mission">
          <h2 className="display">Transforming <span className="serif">hospitality</span>, one <span className="serif">last minute</span> stay at a time.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 10, marginTop: 18 }}>
            {facts.map(([k, t, bg, fg]) => (
              <div key={t} style={{ background: '#fff', borderRadius: 14, padding: '16px 10px', textAlign: 'center', minWidth: 0 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--lilac)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={k} size={17} color="#41454E" sw={1.8} /></span>
                <b style={{ display: 'block', fontSize: 11.5, lineHeight: '15px', marginTop: 9, color: '#141416', fontWeight: 600 }}>{t}</b>
              </div>
            ))}
            {figures.map(([v, l]) => (
              <div key={l} style={{ background: '#fff', borderRadius: 14, padding: '16px 10px', minWidth: 0 }}>
                <div style={{ fontSize: 20, lineHeight: '24px', fontWeight: 800, letterSpacing: '-0.04em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v}</div>
                <div style={{ fontSize: 10.5, lineHeight: '14px', color: '#8A8F98', marginTop: 5 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid #E3E4E9' }}>
            <div style={{ fontSize: 15, lineHeight: '21px', fontWeight: 700, letterSpacing: '-0.02em' }}>Our goal: a world where every night of hospitality finds its purpose.</div>
            <Link href="/mission" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 10, color: '#141416', fontSize: 13, fontWeight: 700 }}>Our mission and 5-year vision <Icon name="chev" size={15} color="#141416" sw={2} /></Link>
          </div>
        </section>

        <div className="mpcol">
          <section className="partner">
            <h2 className="serifhead">Partner with us, list your property.</h2>
            <div style={{ fontSize: 14, lineHeight: '20px', color: '#8A8F98', marginTop: 8 }}>List your property and fill tonight&apos;s empty rooms.</div>
            <a href={CONFIG.PARTNER_URL} target="_blank" rel="noopener" className="btn amber" style={{ marginTop: 26, justifyContent: 'space-between', paddingLeft: 22, paddingRight: 8, minHeight: 56 }}>Partner with us <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="chev" size={17} color="#fff" sw={2} /></span></a>
          </section>

          <section className="card endsec supportcard" style={{ margin: '0 0 16px', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span className="support-ic"><Icon name="chat" size={22} color="#fff" sw={1.7} /></span><span><b className="support-title">Support, 24x7</b><span className="meta" style={{ fontSize: 13 }}>Real people, any hour, any day</span></span></div>
            <div className="endgrid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12, marginTop: 16 }}>
              {[['mail', 'Email', `mailto:${CONFIG.SUPPORT_EMAIL}`], ['help', 'Help center', '/help']].map(([k, t, h]) => <a key={t} href={h} className="support-act"><Icon name={k} size={19} color="#141416" sw={1.7} />{t}</a>)}
            </div>
            <div className="meta support-mail endmail" style={{ marginTop: 14, textAlign: 'center' }}>{CONFIG.SUPPORT_EMAIL}</div>
          </section>
        </div>
      </div>

      <footer className="footer bleed">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/logo.svg" alt="Last Minutes Deal" style={{ height: 42, width: 'auto', objectFit: 'contain' }} />
        </div>
        <div style={{ fontSize: 15, marginTop: 10, color: '#141416' }}>True last minute stay deals, every day.</div>
        <a href={CONFIG.PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginTop: 16, height: 50, padding: '0 20px', background: '#141416', color: '#fff', borderRadius: 12, fontSize: 14, fontWeight: 700 }}><Icon name="play" size={15} color="#fff" fill="#fff" />Get it on Google Play</a>
        {CONFIG.SOCIAL.length > 0 && <div style={{ display: 'flex', gap: 10, marginTop: 18 }} aria-label="Follow Last Minutes Deal">
          {CONFIG.SOCIAL.map(([k, label, url]) => <a key={k} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} style={{ width: 42, height: 42, borderRadius: '50%', border: '1px solid #E3E4E9', background: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#141416' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{SOCIAL_SVG[k]}</svg>
          </a>)}
        </div>}
        <div className="fcols" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '26px 20px', marginTop: 30 }}>
          <Col t="Popular searches" items={[['Hotels near me tonight', '/near'], ['Couple friendly hotels', '/near/couple-friendly'], ['Hotels near railway station', '/near/station'], ['Hotels near airport', '/near/airport'], ['Pet friendly hotels', '/near/pet-friendly']]} />
          <Col t="Explore" items={[['Hotels in Pune tonight', '/hotels/pune/tonight'], ['Couple friendly hotels in Mumbai', '/hotels/mumbai/couple-friendly'], ['Popular destinations', '/destinations'], ['Weekend getaways', '/getaways'], ['Best price near me', '/near/best-price'], ['5-star near me', '/near/5-star']]} />
          <div className="d-only"><Col t="Top cities in India" items={['Mumbai', 'Pune', 'Goa', 'Bengaluru', 'Delhi', 'Jaipur', 'Lonavala'].map(c => [`Hotels in ${c}`, `/hotels/${c.toLowerCase()}`])} /></div>
          <div className="d-only"><Col t="Worldwide" items={['Dubai', 'Bangkok', 'Singapore', 'Bali', 'London', 'Paris'].map(c => [`Hotels in ${c}`, `/hotels/${c.toLowerCase()}`])} /></div>
          <Col t="Travel together" items={[['Join travel', '/community'], ['Find a travel buddy', '/community?kind=buddy'], ['Riders and bikers', '/community?kind=riders'], ['Create a trip', '/newtrip'], ['Moments', '/moments'], ['Weekend ideas', '/idea/short']]} />
          <Col t="Company" items={[['About us', '/about'], ['Our mission', '/mission'], ['Partner with us', '/partner'], ['Help center', '/help'], ['Contact', '/contact']]} />
          <Col t="Policies" items={[['Terms', '/policy/terms'], ['Privacy', '/policy/privacy'], ['Cancellation and refunds', '/policy/cancellation'], ['Booking guide', '/guide']]} />
        </div>
        <div style={{ fontSize: 12, color: '#8A8F98', marginTop: 28 }}>© {new Date().getFullYear()} {CONFIG.BRAND} · {CONFIG.COMPANY}</div>
      </footer>
    </>
  );
}
