// Server-side fetch for SEO (metadata, JSON-LD, first paint).
import { demo } from './demo';
export async function serverGet(path, q = {}, revalidate = 86400) {
  if (process.env.NEXT_PUBLIC_DEMO === 'true' || !process.env.BACKEND_URL) { try { return await demo(path, q, { currency: 'INR' }); } catch { return null; } }
  try {
    const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v != null && v !== '')).toString();
    // Never hold the page: after SERVER_FETCH_MS the page renders and the browser loads the data itself.
    const r = await fetch(`${process.env.BACKEND_URL.replace(/\/$/, "")}/lmd/api/v1/app${path}${qs ? `?${qs}` : ''}`, { next: { revalidate }, signal: AbortSignal.timeout(Number(process.env.SERVER_FETCH_MS || 6000)) });
    return r.ok ? r.json() : null;
  } catch { return null; }
}

// Like serverGet, but tells a real 404 apart from a slow/unreachable back end.
// -> { status: 200, data } | { status: 404 } | { status: 0 } (timeout / error: let the browser load it)
export async function serverLoad(path, q = {}, revalidate = 300, ms = Number(process.env.SERVER_FETCH_MS || 6000)) {
  if (process.env.NEXT_PUBLIC_DEMO === 'true' || !process.env.BACKEND_URL) { try { const d = await demo(path, q, { currency: 'INR' }); return d ? { status: 200, data: d } : { status: 404 }; } catch { return { status: 404 }; } }
  try {
    const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v != null && v !== '')).toString();
    const r = await fetch(`${process.env.BACKEND_URL.replace(/\/$/, "")}/lmd/api/v1/app${path}${qs ? `?${qs}` : ''}`, { next: { revalidate }, signal: AbortSignal.timeout(ms) });
    if (r.status === 404) return { status: 404 };
    return r.ok ? { status: 200, data: await r.json() } : { status: 0 };
  } catch { return { status: 0 }; }
}
