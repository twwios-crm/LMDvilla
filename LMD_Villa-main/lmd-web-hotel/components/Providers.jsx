'use client';
import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from '@/lib/store';
import { setApiState, api } from '@/lib/api';
import { setFx } from '@/lib/format';
import { useState as useS } from 'react';

function ApiBridge() {
  const { s } = useStore();
  const [, bump] = useS(0);
  setFx(s.currency);                       // set before children render so prices show in the chosen currency
  useEffect(() => { api.currencies().then(l => { setFx(null, l); bump(x => x + 1); }).catch(() => {}); }, []);
  // Whole-site translation for every language (Google Website Translate), English is the source.
  useEffect(() => {
    if (!s.ready) return;
    const lang = { zh: 'zh-CN', fil: 'tl', he: 'iw' }[s.lang] || s.lang || 'en';
    document.documentElement.lang = s.lang || 'en';
    document.documentElement.dir = ['ar', 'ur', 'fa', 'he'].includes(s.lang) ? 'rtl' : 'ltr';
    if (lang === 'en') return;
    // Brand and product names are never translated: wrap them in translate="no" before Google translates the page
    const BRAND = /(Last Minutes Deal|Last Minute Deal|Travox|\bLMD\b)/;
    const protect = (root) => {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (BRAND.test(n.nodeValue) && !n.parentElement?.closest('.notranslate,script,style,textarea,input') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(n => {
        const parts = n.nodeValue.split(BRAND); if (parts.length < 2) return;
        const f = document.createDocumentFragment();
        parts.forEach(t => { if (!t) return; if (BRAND.test(t)) { const sp = document.createElement('span'); sp.className = 'notranslate'; sp.setAttribute('translate', 'no'); sp.textContent = t; f.appendChild(sp); } else f.appendChild(document.createTextNode(t)); });
        try { n.parentNode.replaceChild(f, n); } catch {}
      });
    };
    protect(document.body);
    let tmr; const mo = new MutationObserver(() => { clearTimeout(tmr); tmr = setTimeout(() => protect(document.body), 120); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.cookie = `googtrans=/en/${lang};path=/`;
    if (document.getElementById('gt-js')) return;
    window.googleTranslateElementInit = () => { try { new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'gt-el'); } catch {} };
    const d = document.createElement('div'); d.id = 'gt-el'; d.style.display = 'none'; document.body.appendChild(d);
    const sc = document.createElement('script'); sc.id = 'gt-js'; sc.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'; document.body.appendChild(sc);
  }, [s.ready, s.lang]);

  useEffect(() => {
    setApiState(s);
  }, [s]);

  return null;
}
function Toasts() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    const on = e => { setMsg(e.detail); clearTimeout(window.__lmdT); window.__lmdT = setTimeout(() => setMsg(null), 2600); };
    window.addEventListener('lmd:toast', on); return () => window.removeEventListener('lmd:toast', on);
  }, []);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}
export default function Providers({ children, initialDate }) {
  return (
    <StoreProvider initialDate={initialDate}>
      <ApiBridge />
      <Toasts />
      {children}
    </StoreProvider>
  );
}
export const toast = m => typeof window !== 'undefined' && window.dispatchEvent(new CustomEvent('lmd:toast', { detail: m }));
