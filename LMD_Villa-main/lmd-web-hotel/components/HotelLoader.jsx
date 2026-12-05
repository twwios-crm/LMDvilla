'use client';
// Used when the server could not get the hotel in time (slow supplier): the browser loads it instead of
// showing "Page not found". A real 404 from the back end still shows the not-found page.
import { useEffect, useState } from 'react';
import Hotel from '@/components/views/Hotel';
import { Room, Photos, Reviews, Amenities, HotelMap } from '@/components/views/HotelSub';
import { api } from '@/lib/api';
import { Topbar, Empty } from '@/components/ui';

const VIEWS = { hotel: Hotel, room: Room, photos: Photos, reviews: Reviews, amenities: Amenities, map: HotelMap };

export default function HotelLoader({ id, view = 'hotel', roomId }) {
  const [h, setH] = useState(null), [err, setErr] = useState(''), [n, setN] = useState(0);
  useEffect(() => { setErr(''); api.hotel(id).then(setH).catch(e => setErr(e.message || 'Could not load this stay')); }, [id, n]);
  const V = VIEWS[view] || Hotel;
  if (h) return <V h={h} roomId={roomId} />;
  if (err) return <><Topbar title="Stay" back="/" /><Empty title="This stay is taking long to load" body={err}><button className="btn sm" style={{ margin: '14px auto 0', width: 'fit-content' }} onClick={() => setN(x => x + 1)}>Try again</button></Empty></>;
  return <><Topbar title="Loading stay…" back="/" /><HotelSkeleton /></>;
}

export function HotelSkeleton() {
  return <div style={{ padding: 16, display: 'grid', gap: 12 }} aria-busy="true" aria-label="Loading">
    <div className="skeleton" style={{ height: 240, borderRadius: 18 }} />
    {[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ height: 70, borderRadius: 14 }} />)}
  </div>;
}
