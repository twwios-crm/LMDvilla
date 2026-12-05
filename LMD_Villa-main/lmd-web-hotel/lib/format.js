// Display currency: amounts from the back end are INR; they are shown in the guest's currency
// using rates from GET /api/currencies (1 INR = rate units). Payment is always charged in INR.
const FX = { to: 'INR', rates: { INR: 1 } };
export const setFx = (to, list) => { if (to) FX.to = to; if (Array.isArray(list)) list.forEach(c => { if (c && c.rate > 0) FX.rates[c.code] = c.rate; }); };
export const fxReady = () => Object.keys(FX.rates).length > 1;
export const money = (n, cur = 'INR', lang, exact) => {
  if (n == null || isNaN(n)) return '';
  if (!exact) { const from = !cur || cur === FX.to ? 'INR' : cur; const a = FX.rates[from], b = FX.rates[FX.to]; cur = from; if (from !== FX.to && a && b) { n = n / a * b; cur = FX.to; } }
  try { return new Intl.NumberFormat(lang || undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); }
  catch { return `${cur} ${Math.round(n)}`; }
};

export const fmtDate = (iso, lang, opt = { day: 'numeric', month: 'short' }) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString(lang || undefined, opt) : '');
export const dateTime = (iso, lang) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return String(iso);
  return d.toLocaleString(lang || undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};
export const km = d => (d == null ? '' : d < 1 ? `${Math.round(d * 1000)} m` : `${Math.round(d * 10) / 10} km`);

// Supplier data arrives with "" / "null" / "undefined" / "N/A" in text fields. Never print those.
const EMPTY_TEXT = /^(null|undefined|n\/a|na|none|unknown|-+|--+)$/i;
export const cleanText = v => {
  if (v == null) return '';
  const s = String(v).replace(/\s+/g, ' ').trim();
  return EMPTY_TEXT.test(s) ? '' : s;
};
// "pune", " Pune ", "pune division" -> "Pune", "Pune", "Pune Division" so the same place reads the same everywhere.
export const titlePlace = v => cleanText(v).toLowerCase().replace(/(^|[\s(\-/])([a-z])/g, (m, p, c) => p + c.toUpperCase());
// Joins the parts that actually have a value: "Koregaon Park, Pune" instead of ", pune" or " , ".
export const placeLine = (...parts) => parts.map(cleanText).filter(Boolean).join(', ');
// Local calendar date (guest's own time zone, e.g. India), never UTC.
export const localIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todayIso = () => localIso();
export const addDaysIso = (s, n) => { const [y, m, d] = s.split('-').map(Number); return localIso(new Date(y, m - 1, d + n)); };
export const haversine = (a, b) => {
  const R = 6371, r = x => (x * Math.PI) / 180, dl = r(b.lat - a.lat), dg = r(b.lng - a.lng);
  return 2 * R * Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dg / 2) ** 2));
};
