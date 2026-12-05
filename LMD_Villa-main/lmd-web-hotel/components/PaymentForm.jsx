'use client';
// Payment, chosen by the back end for each stay (prebook.paymentOptions / paymentProvider):
//   'cashfree'     → Cashfree checkout (your gateway). Partner stays, RateHawk, Hotelbeds… Money comes to LMD.
//   'pay_at_place' → "Pay at property": nothing charged online, the partner collects at check-in (partner stays only).
//   'nuitee'       → Nuitée payment SDK (Nuitée hotels; money goes to Nuitée, as today).
// Every option ends on /checkout/complete?prebookId=…&method=…, which calls POST /book. The back end checks
// with Cashfree that the order is PAID before confirming — never trust the browser for that.
import { useEffect, useState } from 'react';
import { CONFIG } from '@/lib/config';
import { api } from '@/lib/api';

const SCRIPTS = { nuitee: 'https://payment-wrapper.liteapi.travel/dist/liteAPIPayment.js?v=a1', cashfree: 'https://sdk.cashfree.com/js/v3/cashfree.js' };
const loaded = {};
const load = k => loaded[k] || (loaded[k] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = SCRIPTS[k]; s.onload = res; s.onerror = rej; document.body.appendChild(s); }));
const back = (path, q) => `${location.origin}${path}?${new URLSearchParams(q)}`;
const red = { color: '#C8102E', fontSize: 13, fontWeight: 600, marginTop: 8 };

export default function PaymentForm({ prebook, returnPath = '/checkout/complete', onDemoPaid }) {
  const [err, setErr] = useState(null), [busy, setBusy] = useState(false);
  const options = prebook?.paymentOptions || [prebook?.paymentProvider || 'cashfree'];
  const [method, setMethod] = useState(options[0]);
  const id = 'lmd-pay-' + (prebook?.prebookId || 'x');
  const done = (m, extra = {}) => location.assign(back(returnPath, { prebookId: prebook.prebookId, method: m, ...extra }));

  useEffect(() => {
    if (!prebook || CONFIG.DEMO || method !== 'nuitee') return;
    load('nuitee').then(() => {
      // eslint-disable-next-line no-undef
      const p = new LiteAPIPayment({ publicKey: prebook.publicKey || CONFIG.PAYMENT_ENV, secretKey: prebook.secretKey, targetElement: `#${id}`, returnUrl: back(returnPath, { prebookId: prebook.prebookId, method: 'nuitee', transactionId: prebook.transactionId }), appearance: { theme: 'flat' }, options: { business: { name: CONFIG.BRAND } } });
      p.handlePayment();
    }).catch(() => setErr('The payment form could not load. Check your connection and try again.'));
  }, [prebook?.prebookId, method]);

  const payCashfree = async () => {
    setErr(null); setBusy(true);
    try {
      const r = await api.pay(prebook.prebookId);
      // Already settled (or no session left): skip the checkout window and let /checkout/complete confirm it.
      if (r?.alreadyPaid || !r?.cashfree?.paymentSessionId) { done('cashfree'); return; }
      await load('cashfree');
      // eslint-disable-next-line no-undef
      const cf = Cashfree({ mode: r.cashfree.environment || CONFIG.CASHFREE_MODE });
      const res = await cf.checkout({ paymentSessionId: r.cashfree.paymentSessionId, redirectTarget: '_modal' });
      if (res?.error) setErr(res.error.message || 'Payment was not completed. Try again.');
      else done('cashfree');
    } catch (e) { setErr(e.message || 'The payment window could not load. Try again.'); }
    setBusy(false);
  };

  if (CONFIG.DEMO) return (
    <div className="card" style={{ padding: 14 }}>
      <div className="meta" style={{ marginBottom: 8 }}>Demo mode: no real payment is taken.</div>
      <button className="btn" style={{ width: '100%' }} onClick={onDemoPaid}>Pay and confirm (demo)</button>
    </div>);

  const LABEL = { cashfree: ['Pay now', 'UPI, card, net banking or wallet'], pay_at_place: ['Pay at property', 'Nothing charged now. Pay when you arrive.'], nuitee: ['Pay now', 'Card, secure payment'] };
  return (
    <div>
      {options.length > 1 && <div role="radiogroup" style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        {options.map(m => <label key={m} className="card" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: 12, cursor: 'pointer', borderColor: method === m ? '#D9263E' : undefined }}>
          <input type="radio" name="pay" checked={method === m} onChange={() => setMethod(m)} />
          <span><b>{LABEL[m]?.[0] || m}</b><div className="meta">{LABEL[m]?.[1]}</div></span></label>)}
      </div>}
      {method === 'cashfree' && <><button className="btn" style={{ width: '100%' }} disabled={busy} onClick={payCashfree}>{busy ? 'Opening…' : 'Pay securely'}</button><div className="meta" style={{ marginTop: 6 }}>UPI, card, net banking or wallet · powered by Cashfree</div></>}
      {method === 'pay_at_place' && <button className="btn" style={{ width: '100%' }} onClick={() => done('pay_at_place')}>Confirm, pay at property</button>}
      {method === 'nuitee' && <div id={id} style={{ minHeight: 220 }} />}
      {err && <div style={red}>{err}</div>}
    </div>);
}
