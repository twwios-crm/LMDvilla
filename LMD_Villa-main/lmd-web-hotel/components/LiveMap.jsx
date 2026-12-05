
'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { money } from '@/lib/format';

// Map pin labels are injected as HTML by Leaflet: escape supplier names.
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Speed: the map is created once (per centre) and only when it scrolls into view; markers are updated in a
// layer when the list changes, instead of rebuilding the whole map and its tiles every time.
export default function LiveMap({
  items = [],
  centre,
  height = 260,
  zoom = 14,
  onPick,
  showCentre = true,
}) {
  const el = useRef(null);
  const map = useRef(null), layer = useRef(null), Lref = useRef(null), pickRef = useRef(onPick);
  const [visible, setVisible] = useState(false), [ready, setReady] = useState(0);
  pickRef.current = onPick;

  // Load only when on screen
  useEffect(() => {
    if (!el.current || visible) return;
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setVisible(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el.current); return () => io.disconnect();
  }, [visible]);

  // Create the map once per centre
  useEffect(() => {
    if (!visible || !centre || !el.current) return;
    let cancelled = false, m = null, t = null;
    import('leaflet').then(({ default: L }) => {
      if (cancelled || !el.current) return;
      Lref.current = L;
      m = L.map(el.current, { zoomControl: false, preferCanvas: true }).setView([centre.lat, centre.lng], zoom);
      map.current = m;
      L.tileLayer(process.env.NEXT_PUBLIC_MAP_TILES || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19, updateWhenIdle: true, keepBuffer: 1 }).addTo(m);
      if (showCentre) L.circleMarker([centre.lat, centre.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }).addTo(m);
      layer.current = L.layerGroup().addTo(m);
      t = window.setTimeout(() => { if (!cancelled) m.invalidateSize(); }, 60);
      setReady(x => x + 1);
    }).catch(error => { if (!cancelled) console.error('Unable to initialize hotel map:', error); });
    return () => { cancelled = true; if (t) window.clearTimeout(t); if (m) m.remove(); map.current = null; layer.current = null; };
  }, [visible, centre?.lat, centre?.lng, zoom, showCentre]);

  // Update markers when the list changes (max 150 pins)
  const sig = items.map(h => `${h.hotelId}:${h.price ?? ''}`).join('|');
  useEffect(() => {
    const L = Lref.current, m = map.current, g = layer.current;
    if (!L || !m || !g) return;
    g.clearLayers();
    const pts = [];
    items.filter(h => h.lat != null && h.lng != null).slice(0, 150).forEach(h => {
      pts.push([h.lat, h.lng]);
      L.marker([h.lat, h.lng], {
        icon: L.divIcon({ className: '', html: `<span class="pin-price">${esc(h.price != null ? money(h.price, h.currency) : (h.name || 'Stay'))}</span>`, iconSize: null }),
      }).addTo(g).on('click', () => (pickRef.current ? pickRef.current(h) : (window.location.href = `/hotel/${h.hotelId}`)));
    });
    if (pts.length > 1 && centre) m.fitBounds([[centre.lat, centre.lng], ...pts.slice(0, 40)], { padding: [30, 30] });
    /* eslint-disable-next-line */
  }, [ready, sig]);

  return <div ref={el} className="map" style={{ height }} />;
}

export const directionsUrl = (lat, lng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
