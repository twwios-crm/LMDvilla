'use client';
// Location: browser GPS first; if refused, the back end guesses from the IP address. Cached 30 minutes.
import { useEffect, useState, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { api, setApiState } from '@/lib/api';

export function useLocation({ auto = true } = {}) {
  const { s, set } = useStore();
  const [loading, setLoading] = useState(false);
  const locate = useCallback(async (force = false) => {
    if (!force && s.point && s.where && Date.now() - (s.whereAt || 0) < 30 * 60e3) return s.where;
    setLoading(true);
    let point = s.point;
    if (navigator.geolocation) {
      const p = await new Promise(res => navigator.geolocation.getCurrentPosition(
        x => res({ lat: x.coords.latitude, lng: x.coords.longitude }), () => res(null),
        { enableHighAccuracy: false, timeout: 7000, maximumAge: 10 * 60e3 }));
      if (p) point = p;
    }
    setApiState({ ...s, point });
    const where = await api.where().catch(() => null);
    const finalPoint = point || (where?.lat ? { lat: where.lat, lng: where.lng } : null);
    set({ point: finalPoint, where, whereAt: Date.now() });
    setApiState({ ...s, point: finalPoint, where });
    setLoading(false);
    return where;
  }, [s, set]);
  useEffect(() => { if (auto && s.ready) locate(); /* eslint-disable-next-line */ }, [s.ready]);
  return { where: s.where, point: s.point, loading, locate, ready: !!(s.ready && s.point) };
}
export function useSetPlace() {
  const { set, s } = useStore();
  return place => {
    const point = { lat: +place.lat, lng: +place.lng };
    const where = { area: place.area || place.name, city: place.city || place.name, country: place.country || '' };
    set({ point, where, whereAt: Date.now() }); setApiState({ ...s, point, where });
  };
}
