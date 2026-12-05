'use client';
// App state kept on the device: location, dates, rooms and guests, currency, language, wishlist, login.
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const KEY = 'lmd.state.v1';
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // local date, not UTC
const REGION_CUR = { IN: 'INR', US: 'USD', GB: 'GBP', AE: 'AED', SG: 'SGD', AU: 'AUD', CA: 'CAD', JP: 'JPY', TH: 'THB', ID: 'IDR', MY: 'MYR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR' };

function defaults(initialDate) {
  const today = new Date(`${initialDate}T00:00:00Z`);

  return {
    point: null,
    where: null,
    whereAt: 0,

    dates: {
      checkin: initialDate,
      checkout: iso(new Date(+today + 864e5))
    },

    rooms: [{ adults: 2, children: [] }],
    pet: false,

    // Deterministic initial values for SSR
    currency: 'INR',
    lang: 'en',

    favs: [],
    token: null,
    user: null,
    pending: null,
    ready: false
  };
}
const Ctx = createContext(null);

export function StoreProvider({ children, initialDate }) {
  const [state, setState] = useState(
    () => defaults(initialDate)
  );

  useEffect(() => {
    let saved = {};

    try {
      saved = JSON.parse(
        localStorage.getItem(KEY) || '{}'
      );

      if (
        !saved ||
        typeof saved !== 'object' ||
        Array.isArray(saved)
      ) {
        saved = {};
      }
    } catch {
      saved = {};
    }

    const d = defaults(initialDate);
    const nav = navigator.language || 'en-IN';
    const region = (nav.split('-')[1] || '').toUpperCase();

    const next = {
      ...d,
      ...saved,
      // INR by default (LMD charges in INR; browser language is not the guest's country). Saved choice wins.
      currency: 'INR',
      lang: saved.lang || 'en', // English by default; guest picks another language in Language & currency
      ready: true
    };

    // Dates saved on an earlier visit can be in the past: start again from today (guest's own date, not the server's)
    const now = new Date();
    const today = iso(now);
    const tomorrow = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

    if (
      !next.dates?.checkin ||
      !next.dates?.checkout ||
      next.dates.checkout <= next.dates.checkin ||
      next.dates.checkin < today
    ) {
      next.dates = { checkin: today, checkout: tomorrow };
    }

    setState(next);
  }, [initialDate]);

  const set = useCallback(patch => setState(s => {
    const n = {
      ...s,
      ...(typeof patch === 'function' ? patch(s) : patch), currency: 'INR'
    };

    try {
      const { ready, ...keep } = n;
      localStorage.setItem(KEY, JSON.stringify(keep));
    } catch {}

    return n;
  }), []);

  const value = useMemo(() => ({
    s: state,
    set,

    nights: Math.max(
      1,
      Math.round(
        (new Date(state.dates.checkout) -
          new Date(state.dates.checkin)) / 864e5
      )
    ),

    guestsLabel: (() => {
      const a = state.rooms.reduce((n, r) => n + r.adults, 0);
      const c = state.rooms.reduce((n, r) => n + r.children.length, 0);

      return `${state.rooms.length} room${state.rooms.length > 1 ? 's' : ''} · ${a} adult${a > 1 ? 's' : ''}${c ? ` · ${c} child${c > 1 ? 'ren' : ''}` : ''}`;
    })(),

    toggleFav: id => {
      let on;

      set(s => {
        const f = new Set(s.favs);
        f.has(id) ? f.delete(id) : f.add(id);
        on = f.has(id);

        return { favs: [...f] };
      });

      return on;
    }
  }), [state, set]);

  return (
    <Ctx.Provider value={value}>
      {children}
    </Ctx.Provider>
  );
}
export const useStore = () => useContext(Ctx);
