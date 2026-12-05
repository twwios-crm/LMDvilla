// Demo back end: same response shapes as the real API (see BACKEND.md), generated locally.
// Lets the whole app be clicked through with NEXT_PUBLIC_DEMO=true. Delete when the API is live.
const NAMES = ['Hotel Horizon', 'Moon Wake Resort', 'The Station Inn', 'Green Leaf BnB', 'Skyline Suites', 'Riverside Villa', 'Urban Nest', 'Palm Court', 'Lake View Retreat', 'City Lights Hotel', 'Garden Stay', 'Harbour House'];
const TYPES = ['Hotel', 'Villa', 'Resort', 'BnB'];
const TAGS = [['Free cancellation', 'Couple friendly'], ['Pay at hotel', 'Breakfast included'], ['Free cancellation', 'Late check-in'], ['Pet friendly', 'Pay at hotel'], ['Breakfast included', 'Free cancellation']];
const CLS = [['free', 'couple'], ['pah', 'bf'], ['free', 'late'], ['pet', 'pah'], ['bf', 'free']];
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const PUNE_CENTRE = { lat: 18.5204, lng: 73.8567 };

const centre = s => {
  const selectedCity = String(s.where?.city || 'Pune').toLowerCase();
  const city = CITIES.find(c => c[0].toLowerCase() === selectedCity);

  return city
    ? { lat: city[1], lng: city[2] }
    : PUNE_CENTRE;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

function hotels(s, n = 120, seed = 7) {
  const r = rnd(seed), c = centre(s);
  return Array.from({ length: n }, (_, i) => {
    const d = 0.3 + r() * 19.5, a = r() * Math.PI * 2, t = i % 5;
    return {
      hotelId: `lp${1000 + i}`, name: `${NAMES[i % NAMES.length]}${i >= NAMES.length ? ' ' + (Math.floor(i / NAMES.length) + 1) : ''}`,
      type: TYPES[i % 4], area: ['Station Road', 'Old Town', 'Riverside', 'Central', 'Hill View'][i % 5], city: s.where?.city || 'Your city',
      lat: c.lat + (d / 111) * Math.cos(a), lng: c.lng + (d / 111) * Math.sin(a), distanceKm: Math.round(d * 10) / 10,
      rating: (7 + r() * 2.8).toFixed(1), reviewCount: 20 + Math.floor(r() * 900), stars: 2 + (i % 4),
      price: Math.round((1500 + r() * 6000) * (s.currency === 'INR' ? 1 : 0.012)), currency: s.currency, tags: TAGS[t], filters: CLS[t], photo: null,
      ptype: ['Hotel', 'Guest house', 'Apartment', 'Resort', 'Villa', 'Hostel', 'Holiday home', 'Bed and breakfast'][i % 8], meal: ['Room only', 'Breakfast included', 'Half board', 'Room only', 'All inclusive'][i % 5], roomType: ['Deluxe room', 'Standard room', 'Suite', 'Family room', 'Twin room', 'Superior room'][i % 6], brand: ['Independent', 'Taj', 'Hyatt', 'Marriott', 'FabHotel', 'OYO'][i % 6]
    };
  }).sort((x, y) => x.distanceKm - y.distanceKm);
}
function page(list, offset = 0, size = 20) {
  const items = list.slice(+offset, +offset + size);
  return { items, next: +offset + size < list.length ? +offset + size : null, total: list.length };
}


function applyFilters(list, q) {
  const f = (q.filters || '').split(',').filter(Boolean);

  let out = list.filter(h =>
    f.every(k => h.filters.includes(k) || (k === 'r4' && +h.rating >= 8))
  );

  // Filter by selected destination.
  const cityTerm = String(q.place || '').trim().toLowerCase();

  if (cityTerm) {
    out = out.filter(h =>
      String(h.city || '').toLowerCase() === cityTerm
    );
  }

  // Search by hotel name, area, or city.
  const term = String(q.text || '').trim().toLowerCase();

  if (term) {
    out = out.filter(h =>
      [h.name, h.area, h.city].some(value =>
        String(value || '').toLowerCase().includes(term)
      )
    );
  }

  if (q.type && q.type !== 'all') {
    out = out.filter(h => h.type.toLowerCase() === q.type);
  }

  if (q.maxPrice) {
    out = out.filter(h => h.price <= +q.maxPrice);
  }

  if (q.sort === 'price') {
    out = [...out].sort((a, b) => a.price - b.price);
  }

  if (q.sort === 'rating') {
    out = [...out].sort((a, b) => b.rating - a.rating);
  }

  return out;
}


const CITIES = [['Mumbai', 19.076, 72.8777, 'India'], ['Lonavala', 18.75, 73.4, 'India'],  ['Pune', 18.5204, 73.8567, 'India'], ['Mahabaleshwar', 17.92, 73.66, 'India'], ['Goa', 15.49, 73.82, 'India'], ['Nashik', 19.99, 73.79, 'India'], ['Dubai', 25.2, 55.27, 'UAE'], ['Bangkok', 13.75, 100.5, 'Thailand'], ['Singapore', 1.35, 103.82, 'Singapore'], ['London', 51.5, -0.12, 'UK'], ['Bali', -8.4, 115.19, 'Indonesia']];
const dist = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(b.lat - a.lat), dg = r(b.lng - a.lng); return 2 * R * Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dg / 2) ** 2)); };
const hasLS = typeof window !== 'undefined';
let BOOKINGS = hasLS ? JSON.parse(localStorage.getItem('lmd.demo.bookings') || '[]') : [];
const saveB = () => hasLS && localStorage.setItem('lmd.demo.bookings', JSON.stringify(BOOKINGS));

export async function demo(path, q = {}, s, method = 'GET') {
  await sleep(250);
  if (path.startsWith('/seo/')) return seoDemo(path, q, s);
  const all = hotels(s);
  if (path === '/where') {
  return {
    area: 'Shivajinagar',
    city: 'Pune',
    country: 'India',
    countryCode: 'IN',
    lat: 18.5204,
    lng: 73.8567
  };
}

if (path === '/places') {
  const term = String(q.q || '').trim().toLowerCase();

  if (!term) return [];

  // City suggestions.
  const cityRows = [
    ...CITIES,
    ...(s.where?.city
      ? [[s.where.city, centre(s).lat, centre(s).lng, s.where.country || 'India']]
      : [])
  ];

  const seenCities = new Set();

  const cityMatches = cityRows
    .filter(c => c[0].toLowerCase().includes(term))
    .filter(c => {
      const key = c[0].toLowerCase();
      if (seenCities.has(key)) return false;
      seenCities.add(key);
      return true;
    })
    .map(c => ({
      placeId: 'city_' + c[0],
      name: c[0],
      country: c[3],
      subtitle: `City · ${c[3]}`,
      lat: c[1],
      lng: c[2],
      kind: 'city',
      type: 'city'
    }));

  // Area suggestions.
  const seenAreas = new Set();

  const areaMatches = all
    .filter(h => h.area.toLowerCase().includes(term))
    .filter(h => {
      const key = h.area.toLowerCase();
      if (seenAreas.has(key)) return false;
      seenAreas.add(key);
      return true;
    })
    .slice(0, 5)
    .map(h => ({
      placeId: 'area_' + h.area,
      name: h.area,
      city: h.city,
      country: s.where?.country || 'India',
      subtitle: `Area · ${h.city}`,
      lat: centre(s).lat,
      lng: centre(s).lng,
      kind: 'area',
      type: 'area'
    }));

  // Hotel suggestions.
  const hotelMatches = all
    .filter(h => h.name.toLowerCase().includes(term))
    .slice(0, 5)
    .map(h => ({
      placeId: 'hotel_' + h.hotelId,
      name: h.name,
      city: h.city,
      country: s.where?.country || 'India',
      subtitle: `Hotel · ${h.city}`,
      lat: h.lat,
      lng: h.lng,
      kind: 'hotel',
      type: 'hotel'
    }));

  return [...cityMatches, ...areaMatches, ...hotelMatches].slice(0, 12);
}

  if (path === '/nearby' || path === '/search') {
    const csv = k => String(q[k] || '').split(',').filter(Boolean);
    let l = applyFilters(all, q);
    for (const [k, f] of [['ptypes', 'ptype'], ['meals', 'meal'], ['rooms', 'roomType'], ['brands', 'brand'], ['areas', 'area']]) { const w = csv(k); if (w.length) l = l.filter(h => w.includes(h[f])); }
    const st = csv('starList').map(Number); if (st.length) l = l.filter(h => st.includes(h.stars));
    if (q.minPrice) l = l.filter(h => h.price >= +q.minPrice); if (q.maxPrice) l = l.filter(h => h.price <= +q.maxPrice);
    if (q.minRating) l = l.filter(h => +h.rating >= +q.minRating); if (q.maxKm) l = l.filter(h => h.distanceKm <= +q.maxKm);
    if (q.sort === 'price') l = [...l].sort((a, b) => a.price - b.price); else if (q.sort === 'price_desc') l = [...l].sort((a, b) => b.price - a.price); else if (q.sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating); else if (q.sort === 'stars') l = [...l].sort((a, b) => b.stars - a.stars);
    const res = page(l, q.offset);
    if (+(q.offset || 0) === 0) {
      const cnt = f => { const m = new Map(); all.forEach(h => m.set(f(h), (m.get(f(h)) || 0) + 1)); return [...m].map(([value, n]) => ({ value, n })).sort((a, b) => b.n - a.n); };
      const ps = all.map(h => h.price), mn = Math.min(...ps), mx = Math.max(...ps), stp = (mx - mn) / 24 || 1;
      res.facets = { price: { min: mn, max: mx, hist: Array.from({ length: 24 }, (_, i) => ps.filter(p => p >= mn + i * stp && p < mn + (i + 1) * stp + (i === 23 ? 1 : 0)).length) },
        ptypes: cnt(h => h.ptype), meals: cnt(h => h.meal), rooms: cnt(h => h.roomType), brands: cnt(h => h.brand), areas: cnt(h => h.area), stars: cnt(h => h.stars),
        amen: ['free', 'bf', 'pool', 'parking', 'wifi', 'ac', 'tv', 'kitchen', 'balcony', 'spa', 'gym', 'restaurant', 'pet', 'family'].map((value, i) => ({ value, n: Math.max(2, all.length - i * 6) })),
        ratings: [9, 8, 7, 6].map(v => ({ value: v, n: all.filter(h => +h.rating >= v).length })), distances: [1, 3, 5, 10, 25].map(v => ({ value: v, n: all.filter(h => h.distanceKm <= v).length })), total: all.length };
    }
    return res;
  }
  if (path === '/stay-types') return [['hotel', 'Hotels'], ['villa', 'Villas'], ['luxury-villa', 'Luxury villas'], ['resort', 'Resorts'], ['camping', 'Camping'], ['bnb', 'Homestays & BnB']].map(([key, label], i) => ({ key, label, count: 40 - i * 6 }));
  if (path === '/popular-city') return { city: s.where?.city || 'Pune', ...page([...all.slice(0, 40)].sort((a, b) => b.rating * Math.log(b.reviewCount) - a.rating * Math.log(a.reviewCount)), 0, 8) };
  if (path === '/getaways' || path === '/destinations') {
    const p = centre(s); const band = path === '/getaways' ? [40, 400] : [0, 99999];
    return CITIES.map(([name, lat, lng, country]) => ({ name, lat, lng, country, distanceKm: Math.round(dist(p, { lat, lng })), minPrice: Math.round(1800 * (s.currency === 'INR' ? 1 : 0.012)), currency: s.currency, photo: null }))
      .filter(c => c.distanceKm >= band[0] && c.distanceKm <= band[1]).sort((a, b) => a.distanceKm - b.distanceKm);
  }
  if (path.startsWith('/near/')) {
    const need = path.split('/')[2];
    const poi = { station: 'Pune Junction', airport: 'Pune Airport (PNQ)', hospital: 'Ruby Hall Clinic', metro: 'Civil Court Metro', landmark: 'Shaniwar Wada' }[need];
    const filt = { 'couple-friendly': 'couple', 'pet-friendly': 'pet', pool: 'bf', family: 'free' }[need];
    let list = filt ? all.filter(h => h.filters.includes(filt)) : need === 'best-price' ? [...all].sort((a, b) => a.price - b.price) : need === '5-star' ? all.filter(h => h.stars >= 4) : all;
    const title = poi ? `Hotels near ${poi}` : `${need.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase())} hotels near you`;
    return { title, place: poi ? { name: poi, ...centre(s), distanceKm: 2.4 } : null, places: poi ? [{ name: poi, distanceKm: 2.4 }] : [], ...page(list, q.offset) };
  }
  const hm = path.match(/^\/hotels\/([^/]+)(\/(rates|reviews))?$/);
  if (hm) {
    const h = all.find(x => x.hotelId === hm[1]) || all[0];
    if (hm[3] === 'rates') {
      const b = h.price;
      const plan = (name, board, refundable, pah, k) => ({ offerId: `of_${h.hotelId}_${k}`, name, boardName: board, refundable, payAtHotel: pah, freeCancelUntil: refundable ? '18:00 today' : null, price: Math.round(b * k), currency: s.currency });
      return { rooms: [
        { roomId: 'r1', name: 'Deluxe Double Room', recommended: true, size: '24 m²', bed: '1 queen bed', maxOccupancy: 2, view: 'City view', photos: [null, null], amenities: ['AC', 'TV', 'Free Wi-Fi', 'Private bathroom', 'Kettle'], rates: [plan('Room only', 'Room only', true, true, 1), plan('Breakfast included', 'Breakfast', true, false, 1.12), plan('Breakfast included', 'Breakfast', false, false, 1.05)] },
        { roomId: 'r2', name: 'Superior Twin Room', size: '28 m²', bed: '2 single beds', maxOccupancy: 2, view: 'Garden view', photos: [null], amenities: ['AC', 'TV', 'Free Wi-Fi', 'Work desk'], rates: [plan('Room only', 'Room only', true, false, 1.15), plan('Breakfast and dinner', 'Half board', true, false, 1.4)] }] };
    }
    if (hm[3] === 'reviews') return { items: Array.from({ length: 6 }, (_, i) => ({ name: ['Aarav', 'Maya', 'John', 'Sara', 'Rohit', 'Lena'][i], type: ['Couple', 'Family', 'Solo', 'Business', 'Group', 'Couple'][i], country: 'India', date: 'Oct 2026', score: (8 + (i % 3) * 0.5).toFixed(1), pros: 'Clean room, quick check-in, helpful staff.', cons: 'Breakfast could have more choice.' })), next: null, scores: { Cleanliness: 8.6, Location: 9.2, Staff: 8.8, Value: 9, Comfort: 8.4, Food: 8 } };
    return { ...h, description: 'A calm, well kept stay close to the station and the old town, popular with last minute travellers. Rooms are bright with fresh linen, fast Wi-Fi and 24-hour reception.', photos: Array(8).fill(null), photoCount: 24,
      checkIn: '12:00', checkOut: '11:00', address: `${h.area}, ${h.city}`, facilities: ['Free Wi-Fi', 'Air conditioning', 'Parking', 'Restaurant', 'Power backup', 'Lift', 'TV', '24-hour security', 'Fitness centre', 'Hot water'],
      facilityGroups: { Room: 'TV · Wardrobe · Work desk · Safe', Bathroom: 'Hot water · Toiletries · Towels', 'Food and drink': 'Restaurant · Room service · Breakfast', Services: '24-hour front desk · Luggage storage · Laundry', Accessibility: 'Lift' },
      policies: { id: 'Valid government photo ID', couples: 'Unmarried couples welcome with valid ID', children: 'Children of all ages welcome', pets: 'Pets not allowed', other: 'No parties or events' },
      nearby: [{ name: 'Pune Junction', type: 'train', distanceKm: 1.2 }, { name: 'Pune Airport (PNQ)', type: 'plane', distanceKm: 9.8 }, { name: 'Shaniwar Wada', type: 'monument', distanceKm: 2.1 }],
      info: { 'Reception open': '24 hours', 'Year opened': '2015', 'Number of rooms': '42', Floors: '5', 'Languages spoken': 'English, Hindi, Marathi' },
      faqs: [{ q: 'What are the check-in and check-out times?', a: 'Check-in from 12:00, check-out by 11:00.' }, { q: 'Is parking available?', a: 'Yes, free on-site parking.' }],
      scores: { Cleanliness: 8.6, Location: 9.2, Staff: 8.8, Value: 9, Comfort: 8.4, Food: 8 }, positivePercent: 91, phone: '+91 20 0000 0000' };
  }
  if (path === '/guest-reviews') return all.slice(0, 4).map((h, i) => ({ text: ['Booked at 9 pm, checked in by 10. Clean room and a fair price.', 'Our train was cancelled. Found a lovely stay nearby in minutes.', 'Exactly what the photos showed. Will use again.', 'Helpful staff and a quiet room after a long day.'][i], name: ['Aarav', 'Maya', 'John', 'Sara'][i], score: '9.0', hotelId: h.hotelId, hotelName: h.name, city: h.city }));
  if (path === '/currencies') return [['INR', 'Indian rupee'], ['USD', 'US dollar'], ['EUR', 'Euro'], ['GBP', 'British pound'], ['AED', 'UAE dirham'], ['SGD', 'Singapore dollar'], ['THB', 'Thai baht'], ['AUD', 'Australian dollar'], ['JPY', 'Japanese yen'], ['CAD', 'Canadian dollar']].map(([code, name]) => ({ code, name }));
  if (path === '/prebook') return { paymentProvider: 'nuitee', supplier: 'nuitee', prebookId: 'pb_' + Date.now(), transactionId: 'tr_demo', secretKey: 'demo', expiresAt: Date.now() + 10 * 60e3, price: q.price, currency: s.currency };
  if (path === '/book') { const b = { bookingId: 'LMD' + String(Date.now()).slice(-6), status: 'CONFIRMED', ...q, createdAt: Date.now() }; BOOKINGS.unshift(b); saveB(); return b; }
  if (path === '/bookings') return BOOKINGS;
  const bm = path.match(/^\/bookings\/([^/]+)(\/(cancel|amend))?$/);
  if (bm) {
    const b = BOOKINGS.find(x => x.bookingId === bm[1]);
    if (bm[3] === 'cancel') { b.status = 'CANCELLED'; b.refund = { amount: b.price, steps: ['Requested', 'Approved'] }; saveB(); }
    if (bm[3] === 'amend') { b.guest = q; saveB(); }
    return b;
  }
  if (path === '/auth/otp') return { sent: true };
  if (path === '/auth/verify') return { token: 'demo-token', user: { firstName: 'Guest', contact: q.to } };
  // ---------- auth demo handlers ----------
  if (path === '/auth/resend') return { sent: true };
  if (path === '/auth/signin') return { token: 'demo-token', user: { firstName: q.id?.includes('@') ? 'Guest' : 'Guest', contact: q.id } };
  if (path === '/auth/signup') return { sent: true };
  if (path === '/auth/signup/verify') return { token: 'demo-token', user: { firstName: 'Guest', phone: q.phone, contact: q.phone } };
  if (path === '/auth/forgot') return { sent: true };
  if (path === '/auth/reset') return { token: 'demo-token', user: { firstName: 'Guest', contact: q.id } };
  // ---------- /me demo handlers ----------
  const demoUser = s.user || { firstName: 'Guest', lastName: '', email: '', phone: '', contact: 'guest@demo' };
  if (path === '/me' && method === 'GET') return { ...demoUser };
  if (path === '/me' && method === 'PUT') return { ...demoUser, ...q };
  if (path === '/me/phone') return { sent: true };
  if (path === '/me/phone/verify') return { ...demoUser, phone: q.phone, contact: q.phone };
  if (path === '/me/password') return { ok: true };
  // ---- Join travel, Moments, Ideas (same shapes as the back end's /app/community, /app/moments, /app/ideas) ----
  if (path.startsWith('/community/trips') || path === '/moments' || path.startsWith('/moments/') || path.startsWith('/ideas/')) return communityDemo(path, q, s, method);
  if (path === '/partners/leads' || path === '/contact') return { ok: true };
  if (path === '/recent-bookings') return all.slice(0, 5).map((h, i) => ({ hotelId: h.hotelId, hotelName: h.name, area: h.area, city: h.city, minutesAgo: [4, 11, 19, 27, 42][i] }));
  if (path === '/impact') return { nights: '5,000+', travellers: '25,000+' };
  return {};
}


// ---- SEO pages (demo). Same shape as GET /api/seo/page in the back-end add-on.
const SEO_CITIES = [['Pune', 18.5204, 73.8567, 'India'], ...CITIES];
const slug = x => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const DEMO_NEEDS = { 'couple-friendly': { f: 'couple' }, 'pet-friendly': { f: 'pet' }, family: { f: 'free' }, pool: { f: 'bf' }, hourly: {}, '5-star': { stars: 4 }, villas: { type: 'villa' }, resorts: { type: 'resort' }, budget: { sort: 'price' } };
function seoDemo(path, q, s) {
  const cities = SEO_CITIES.map(([name, lat, lng, country]) => ({ name, slug: slug(name), lat, lng, country, pop: 1e6 }));
  if (path === '/seo/cities') return cities;
  const areaNames = ['Station Road', 'Old Town', 'Riverside', 'Central', 'Hill View'];
  const areasOf = c => areaNames.map((n, i) => ({ name: n, slug: slug(n), lat: c.lat + 0.02 * Math.cos(i), lng: c.lng + 0.02 * Math.sin(i), count: 24 - i * 3, distanceKm: Math.round((1.2 + i * 0.9) * 10) / 10 }));
  const placesOf = c => [['station', `${c.name} Railway Station`], ['airport', `${c.name} Airport`], ['hospital', `${c.name} City Hospital`], ['landmark', `${c.name} Fort`], ['landmark', `${c.name} Lake Garden`]].map(([kind, name], i) => ({ kind, name, slug: slug(name), lat: c.lat + 0.01 * (i + 1), lng: c.lng - 0.01 * i, city: c.name, citySlug: c.slug }));
  if (path === '/seo/sitemap') return cities.flatMap(c => [`/hotels/${c.slug}`, ...Object.keys(DEMO_NEEDS).map(n => `/hotels/${c.slug}/${n}`), `/hotels/${c.slug}/tonight`, `/hotels/${c.slug}/this-weekend`, ...areasOf(c).map(a => `/hotels/${c.slug}/${a.slug}`), ...placesOf(c).map(p => `/hotels-near/${p.slug}`)]);
  let c, kind = 'city', area = null, need = null, place = null, time = null, centre;
  if (q.place) { const all = cities.flatMap(placesOf); place = all.find(p => p.slug === q.place); if (!place) return null; c = cities.find(x => x.slug === place.citySlug); kind = 'place'; centre = place; }
  else {
    c = cities.find(x => x.slug === q.city); if (!c) return null; centre = c;
    if (q.slug && DEMO_NEEDS[q.slug]) { kind = 'need'; need = q.slug; }
    else if (q.slug === 'tonight' || q.slug === 'this-weekend') { kind = 'time'; time = q.slug; }
    else if (q.slug) { area = areasOf(c).find(a => a.slug === q.slug); if (!area) return null; kind = 'area'; centre = area; }
  }
  let list = hotels({ point: { lat: centre.lat, lng: centre.lng }, where: { city: c.name }, currency: s.currency || 'INR' }, 60, c.name.length + 3);
  if (area) list = list.map(h => ({ ...h, area: area.name }));
  const n = DEMO_NEEDS[need] || {};
  if (n.f) list = list.filter(h => h.filters.includes(n.f));
  if (n.type) list = list.filter(h => h.type.toLowerCase() === n.type);
  if (n.stars) list = list.filter(h => h.stars >= n.stars);
  if (kind !== 'place' && kind !== 'area') list = [...list].sort((a, b) => (n.sort === 'price' ? a.price - b.price : b.rating - a.rating));
  const prices = list.map(h => h.price), today = new Date().toISOString().slice(0, 10), tmr = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  return {
    kind, city: c, area, need, time, place, hotels: list.slice(0, 24),
    stats: { total: list.length, priced: list.length, minPrice: Math.min(...prices), avgPrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length), avgRating: +(list.reduce((a, h) => a + +h.rating, 0) / list.length).toFixed(1), topRated: list.filter(h => +h.rating >= 8.5).length, currency: s.currency || 'INR', checkin: today, checkout: tmr },
    areas: areasOf(c), places: placesOf(c).map(p => ({ ...p, distanceKm: Math.round(dist(centre, p) * 10) / 10 })),
    nearbyCities: cities.filter(x => x.slug !== c.slug).map(x => ({ ...x, distanceKm: Math.round(dist(c, x)) })).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 8),
    needs: Object.keys(DEMO_NEEDS), updatedAt: new Date().toISOString()
  };
}


// ---------- demo: Join travel, Moments, Ideas ----------
const dIso = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const TRIPS = [
  { id: 't1', title: 'Sunrise trek at Rajmachi', kind: 'trek', dest: 'Rajmachi, Lonavala', km: 62, a: dIso(5), b: dIso(6), seats: 12, members: ['Rohan', 'Meera', 'Kabir', 'Ankit', 'Sara'], org: 'Rohan', meet: 'Lonavala station, 5 am', about: 'Easy night trek, camp under the stars and sunrise at the fort.', q: [{ n: 'Meera', t: 'Is it okay for first-timers?' }, { n: 'Rohan', t: 'Yes, easy trail. Bring a headlamp.' }] },
  { id: 't2', title: 'Need one buddy for Hampi', kind: 'buddy', dest: 'Hampi', km: 520, a: dIso(6), b: dIso(8), seats: 2, members: ['Arjun'], org: 'Arjun', meet: 'Pune station', about: 'Overnight train, cycle around the ruins, sunset at Matanga hill.', q: [] },
  { id: 't3', title: 'Sunday ride to Tamhini Ghat', kind: 'riders', dest: 'Tamhini Ghat', km: 48, a: dIso(7), b: dIso(7), seats: 15, members: ['Vikram', 'Sahil', 'Zoya', 'Om'], org: 'Vikram', meet: 'Chandni Chowk, 6 am', about: 'Easy morning ride, breakfast at the top, back by noon.', q: [] },
  { id: 't4', title: 'Goa long weekend, beaches and cafes', kind: 'long-weekend', dest: 'North Goa', km: 450, a: dIso(12), b: dIso(15), seats: 8, members: ['Priya', 'Nikhil', 'Tanvi'], org: 'Priya', meet: 'Swargate', about: 'Road trip in two cars. Anjuna, Vagator and a sunset cruise.', q: [] },
  { id: 't5', title: 'Shirdi and Trimbakeshwar darshan', kind: 'spiritual', dest: 'Shirdi', km: 185, a: dIso(7), b: dIso(8), seats: 10, members: ['Suresh', 'Lata', 'Vinod'], org: 'Suresh', meet: 'Shivajinagar', about: 'Morning darshan at Shirdi, evening at Trimbakeshwar. Families welcome.', q: [] },
];
const MOMENTS = [];
const IDEA = { short: ['Weekend nearby', ['Lonavala', 'Mahabaleshwar', 'Alibaug', 'Matheran', 'Nashik']], next: ['Next weekend', ['Lonavala', 'Igatpuri', 'Alibaug', 'Goa']], long: ['Long weekend', ['Goa', 'Hampi', 'Gokarna', 'Udaipur', 'Coorg']], couple: ['Couple getaways', ['Goa', 'Udaipur', 'Coorg', 'Munnar', 'Bali']], solo: ['Solo trips', ['Gokarna', 'Hampi', 'Pondicherry', 'Rishikesh']], family: ['Family trips', ['Lonavala', 'Mysuru', 'Ooty', 'Singapore']], spiritual: ['Spiritual getaways', ['Shirdi', 'Trimbakeshwar', 'Pandharpur', 'Varanasi']] };
function communityDemo(path, q, s, method = 'GET') {
  const me = s.user?.firstName || 'You';
  const view = t => ({ ...t, joined: t.members.includes(me), mine: t.org === me, shareUrl: `https://lastminutessdeal.com/community/${t.id}` });
  if (path === '/community/trips' && method === 'POST') { const t = { id: 't' + Date.now(), km: 0, members: [me], org: me, q: [], seats: 6, ...q }; TRIPS.unshift(t); return view(t); }
  if (path === '/community/trips') { let l = TRIPS.filter(t => !t.circle || t.members.includes(me)); if (q.kind) l = l.filter(t => t.kind === q.kind); if (String(q.mine) === '1') l = l.filter(t => t.members.includes(me)); return { items: l.map(view).sort((a, b) => a.km - b.km), next: null, total: l.length }; }
  const m = path.match(/^\/community\/trips\/([^/]+)(?:\/(join|leave|messages|report))?$/);
  if (m) { const t = TRIPS.find(x => x.id === m[1]); if (!t) throw new Error('Trip not found.');
    if (m[2] === 'join' && !t.members.includes(me)) t.members.push(me);
    if (m[2] === 'leave') { if (t.org === me) { TRIPS.splice(TRIPS.indexOf(t), 1); return { cancelled: true }; } t.members = t.members.filter(x => x !== me); }
    if (m[2] === 'messages') t.q.push({ n: me, t: q.text });
    if (m[2] === 'report') return { ok: true };
    return view(t); }
  if (path === '/moments' && method === 'POST') { const x = { id: 'm' + Date.now(), ...q }; MOMENTS.unshift(x); return x; }
  if (path === '/moments') return MOMENTS;
  if (path.startsWith('/moments/')) { const i = MOMENTS.findIndex(x => x.id === path.split('/')[2]); if (i >= 0) MOMENTS.splice(i, 1); return { ok: true }; }
  const k = path.split('/')[2]; const [title, names] = IDEA[k] || IDEA.short;
  const sat = new Date(); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7) + (k === 'next' ? 7 : 0));
  const iso = d => d.toISOString().slice(0, 10);
  return { title, dates: { checkin: iso(sat), checkout: iso(new Date(sat.getTime() + (k === 'long' ? 3 : 1) * 864e5)) }, items: names.map((name, i) => ({ name, lat: 18.5 + i, lng: 73.8 + i, distanceKm: 60 + i * 90, photo: null, minPrice: null, currency: 'INR' })) };
}
