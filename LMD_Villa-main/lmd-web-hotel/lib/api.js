'use client';
// Every call goes to YOUR back end (/api/* is proxied to BACKEND_URL). The Nuitée key never reaches the browser.
// Endpoint contract: see BACKEND_API.md. With NEXT_PUBLIC_DEMO=true the built-in demo data answers instead.
import { CONFIG } from './config';
import { demo } from './demo';

let STATE = null;                       // latest store state, set by <ApiBridge/>
export const setApiState = s => { STATE = s; };

function base(extra = {}) {
  const s = STATE || {};
  const p = {
    currency: s.currency, lang: s.lang,
    checkin: s.dates?.checkin, checkout: s.dates?.checkout,
    occupancies: s.rooms ? JSON.stringify(s.rooms.map(r => ({ adults: r.adults, children: r.children }))) : undefined,
    ...(s.point ? { lat: s.point.lat, lng: s.point.lng } : {}), ...extra
  };
  return new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
}
const auth = () => (STATE?.token ? { authorization: `Bearer ${STATE.token}` } : {});
// Speed: short browser cache for public lookups (same answer for everyone), shared in-flight requests,
// and a timeout so a slow supplier never leaves a page loading for ever. Personal data is never cached.
const TTL = [[/^\/(currencies|languages)$/, 6 * 3600e3], [/^\/places/, 24 * 3600e3], [/^\/(seo|ideas)\//, 3600e3],
  [/^\/hotels\/[^/]+$/, 5 * 60e3], [/^\/(nearby|search|home|sections|getaways|destinations|stays|impact|near\/|stay-types|popular-city|where)/, 3 * 60e3]];
const mem = new Map(), inflight = new Map();
const ttlOf = path => (TTL.find(([re]) => re.test(path)) || [, 0])[1];
const store = { get(k) { try { const v = JSON.parse(sessionStorage.getItem('c:' + k)); return v && v.e > Date.now() ? v.d : null; } catch { return null; } },
  set(k, d, ttl) { try { sessionStorage.setItem('c:' + k, JSON.stringify({ e: Date.now() + ttl, d })); } catch { /* storage full or blocked */ } } };
async function fetchJson(url, opt = {}, ms = 65000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  // A caller's own signal (a newer search replaced this one) cancels the request too.
  const outer = opt.signal; if (outer) { if (outer.aborted) ctl.abort(); else outer.addEventListener('abort', () => ctl.abort(), { once: true }); }
  try {
    const r = await fetch(url, { ...opt, signal: ctl.signal });
    if (!r.ok) { const e = await r.json().catch(() => ({})); throw Object.assign(new Error(e.error || e.message || `Something went wrong (${r.status})`), { status: r.status }); }
    return await r.json();
  } catch (e) {
    if (e.name === 'AbortError' && outer?.aborted) throw Object.assign(new Error('Cancelled'), { cancelled: true });
    if (e.name === 'AbortError') throw Object.assign(new Error('This is taking longer than usual. Please try again.'), { status: 504 });
    throw e;
  } finally { clearTimeout(t); }
}
async function get(path, extra, signal) {
  if (CONFIG.DEMO) return demo(path, extra || {}, STATE || {});
  const url = `${CONFIG.API_BASE}${path}?${base(extra)}`;
  const ttl = ttlOf(path);
  if (ttl) {
    const hit = mem.get(url);
    if (hit && hit.e > Date.now()) return hit.d;
    const ss = store.get(url); if (ss) { mem.set(url, { e: Date.now() + ttl, d: ss }); return ss; }
  }
  if (signal) return fetchJson(url, { headers: auth(), signal }).then(d => { if (ttl && (!Array.isArray(d) || d.length)) { mem.set(url, { e: Date.now() + ttl, d }); store.set(url, d, ttl); } return d; }); // cancellable: not shared with other callers
  if (inflight.has(url)) return inflight.get(url);
  const p = fetchJson(url, { headers: auth() }).then(d => { if (ttl && !d?.supplierErrors?.length && (!Array.isArray(d?.items) || d.items.length)) { mem.set(url, { e: Date.now() + ttl, d }); store.set(url, d, ttl); } return d; }).finally(() => inflight.delete(url));
  inflight.set(url, p);
  return p;
}
async function send(method, path, body = {}) {
  if (CONFIG.DEMO) return demo(path, body, STATE || {}, method);
  const r = await fetch(`${CONFIG.API_BASE}${path}`, {
  method,
  credentials: 'include',
  headers: {
    'content-type': 'application/json',
    ...auth()
  },
  body: JSON.stringify({
    currency: STATE?.currency,
    lang: STATE?.lang,
    ...body
  })
});
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw Object.assign(new Error(e.error || e.message || `Something went wrong (${r.status})`), { status: r.status }); }
  return r.json();
}

async function authSend(method, path, body = {}) {
  const r = await fetch(`${CONFIG.AUTH_API_BASE || '/auth-api'}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      ...auth()
    },
    body: JSON.stringify(body)
  });

  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw Object.assign(
      new Error(e.error || e.message || `Something went wrong (${r.status})`),
      { status: r.status }
    );
  }

  return r.json();
}

async function authGet(path, token) {
  const r = await fetch(`${CONFIG.AUTH_API_BASE || '/auth-api'}${path}`, {
    headers: token ? { authorization: `Bearer ${token}` } : auth()
  });

  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw Object.assign(
      new Error(e.error || e.message || `Something went wrong (${r.status})`),
      { status: r.status }
    );
  }

  const data = await r.json();
  return data.data || data;
}

// India-only site: drop anything the back end marks as abroad (items with no country are kept).
const inIndia = r => (Array.isArray(r) ? r.filter(x => !x.country || x.country === 'India' || x.countryCode === 'IN') : r);
// Search results (a hotel-name search covers every supplier): keep stays inside India's map area.
const inIndiaBox = x => x.lat == null || x.lng == null || (x.lat >= 6 && x.lat <= 37.5 && x.lng >= 68 && x.lng <= 97.5);
const indiaStays = r => (r && Array.isArray(r.items) ? { ...r, items: r.items.filter(x => (!x.country || x.country === 'India') && inIndiaBox(x)) } : r);
export const api = {
  where: () => get('/where'),
  places: (q, signal) => get('/places', { q }, signal).then(inIndia),           // India-only site: no places abroad in the search suggestions
  nearby: (extra = {}) => get('/nearby', extra),
  stayTypes: () => get('/stay-types'),                     // icons under the search box: only types that have stays near the guest
  search: (extra = {}) => get('/search', extra).then(indiaStays),
  popularCity: () => get('/popular-city'),
  getaways: () => get('/getaways').then(inIndia),
  // India-only site: the back end also sends destinations abroad (Paris, New York ...), keep only Indian ones.
  destinations: () => get('/destinations').then(r => (Array.isArray(r) ? r.filter(d => d.country === 'India' || d.countryCode === 'IN') : r)),
  near: (need, extra = {}) => get(`/near/${need}`, extra),
  hotel: id => get(`/hotels/${id}`),
  rates: id => get(`/hotels/${id}/rates`),
  reviews: (id, extra = {}) => get(`/hotels/${id}/reviews`, extra),
  currencies: () => get('/currencies'),
  languages: () => get('/languages'),
  impact: () => get('/impact'),
  guestReviews: () => get('/guest-reviews'),
  recentBookings: () => get('/recent-bookings'),          // confirmed bookings near the guest in the last hour (no guest names)           // recent top reviews of nearby hotels (Nuitée /data/reviews)
  prebook: body => send('POST', '/prebook', body),
  acceptPrice: body => send('POST', '/prebook/accept-price', body), // FX-Port: guest confirms a changed total
  pay: prebookId => send('POST', '/pay', { prebookId }),   // starts Cashfree for this prebook
  book: body => send('POST', '/book', body),
  bookings: () => get('/bookings'),
  booking: id => get(`/bookings/${id}`),
  cancel: id => send('PUT', `/bookings/${id}/cancel`),
  amend: (id, guest) => send('PUT', `/bookings/${id}/amend`, guest),
  invoice: async id => {                                   // PDF blob; needs the login token, so not a plain link
    const r = await fetch(`${CONFIG.API_BASE}/bookings/${encodeURIComponent(id)}/invoice`, { headers: auth() });
    if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error || `Could not download the invoice (${r.status})`); }
    return r.blob();
  },
  otpStart: to => send('POST', '/auth/otp', { to }),
  otpVerify: (to, code) => send('POST', '/auth/verify', { to, code }),
  resend: (to, purpose) => send('POST', '/auth/resend', { to, purpose }),
  signIn: (id, password) => authSend('POST', '/auth/customer/login', {
  email: id.includes('@') ? id.trim() : undefined,
  phone: id.includes('@') ? undefined : id.trim(),
  userName: id.trim(),
  password
}),
  logout: () => authSend('POST', '/auth/customer/logout', {}),
  signUp: f => authSend('POST', '/auth/customer/signup', {
  firstName: f.firstName?.trim() || '',
  lastName: f.lastName?.trim() || '',
  email: f.email || '',
  phone: f.phone || '',
  password: f.password,
  confirmPassword: f.password
}),
  signUpVerify: (userId, code) => authSend('POST', '/auth/customer/verify-otp', {
  userId,
  otp: code
}),
  forgot: id => authSend('POST', '/auth/customer/forgot-password',
  id.includes('@')
    ? { email: id.trim() }
    : { phone: id.trim() }
),
verifyCustomerOtp: (userId, otp) => authSend('POST', '/auth/customer/verify-otp', {
  userId,
  otp
}),
resendCustomerOtp: userId => authSend('POST', '/auth/customer/resend-otp', {
  userId
}),
reset: (userId, password) => authSend('POST', '/auth/customer/reset-password', {
  userId,
  newPassword: password,
  confirmPassword: password
}),
  me: () => authGet('/auth/customer/profile'),
  profileWithToken: token => authGet('/auth/customer/profile', token), // Google OAuth callback: profile of the token just issued
  updateMe: async b => {
  const r = await authSend('PUT', '/auth/customer/profile', b);
  return r.data || r;
},
  phoneStart: phone => send('POST', '/me/phone', { phone }),
  phoneVerify: (phone, code) => send('POST', '/me/phone/verify', { phone, code }),
  changePassword: (current, password) => authSend('POST', '/auth/customer/change-password', {
  currentPassword: current,
  oldPassword: current,
  current_password: current,
  old_password: current,
  password: current,
  newPassword: password,
  new_password: password,
  confirmPassword: password,
  confirm_password: password
}),
  // Travel together (Join travel), Moments, travel ideas
  trips: (extra = {}) => get('/community/trips', extra),
  trip: id => get(`/community/trips/${id}`),
  createTrip: t => send('POST', '/community/trips', t),
  joinTrip: id => send('POST', `/community/trips/${id}/join`),
  leaveTrip: id => send('POST', `/community/trips/${id}/leave`),
  tripMessage: (id, text) => send('POST', `/community/trips/${id}/messages`, { text }),
  reportTrip: (id, reason) => send('POST', `/community/trips/${id}/report`, { reason }),
  moments: () => get('/moments'),
  addMoment: m => send('POST', '/moments', m),
  deleteMoment: id => send('DELETE', `/moments/${id}`),
  ideas: kind => get(`/ideas/${kind}`),
  partnerLead: lead => send('POST', '/partners/leads', lead),
  contact: msg => send('POST', '/contact', msg)
};

// Social Travel (trips, private chat, votes): /api/social/* on the back end, with the signed-in customer.
export const social = (path,body) => fetchJson(`${CONFIG.API_BASE}/social${path}`, {credentials:"include",cache:"no-store",headers:{...auth(),"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
