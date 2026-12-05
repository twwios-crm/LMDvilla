# LMD website (lastminutessdeal.com) — go-live notes (Nov 2026)

Last Minutes Deal | Confidential

Next.js 14 (patched to 14.2.35). Same structure and booking flow as the Android app, website design of its own.

## Run / deploy
```bash
npm ci
cp .env.example .env.production   # fill it (NEXT_PUBLIC_DEMO=false !)
npm run build && npm start        # or deploy on Vercel with the same env
```
`/api/*` → `BACKEND_URL/lmd/api/v1/app/*`, `/auth-api/*` → `BACKEND_URL/lmd/api/v1/*` (next.config.js rewrites).

## Added in this drop
| Where | What |
|---|---|
| `app/community`, `app/community/[id]`, `app/newtrip` | **Join travel** — trips near you (nearest first), filters (buddy, treks, riders, long weekend, spiritual, family, solo), trip page with join/leave, share, questions, report, "Find stays" there; start a trip (private circle option). |
| `app/moments` | **Moments** — save and delete travel memories (Travox can also save them). |
| `app/idea/[kind]` | **Trip ideas** — weekend nearby, next weekend, long weekend, couple, solo, family, spiritual; each opens search with dates. |
| `components/views/Community.jsx` | Views for all of the above. |
| `components/views/Home.jsx` | "Travel together" and "Trip ideas" sections. |
| `components/Triplanner.jsx` | Assistant renamed **Travox**; calls `/api/travox`; renders day-wise plans, trips and saved moments. |
| `components/Ending.jsx`, `lib/config.js` | Footer social icons (Instagram nearby.hoteldeals and Facebook set by default; add LinkedIn/YouTube/X URLs in env), "Travel together" links, Play Store button → `com.twwios.lmd`. |
| `components/views/Auth.jsx`, `Info.jsx` | Google login only; OTP screens kept but hidden until `NEXT_PUBLIC_OTP_LOGIN=true`. |
| `lib/api.js`, `lib/demo.js` | API calls + demo data for the new features. |

Payments: Nuitée hotels — guest pays Nuitée directly on its payment form; partners — Cashfree or pay at hotel; FX-Port and others — Cashfree — decided by the back end per hotel. No Razorpay.

## SEO (built in, no design change)
- Every page: title, description, canonical, Open Graph. Hotel pages: Hotel + Breadcrumb JSON-LD. Site-wide Organization (logo, Instagram, Facebook, X, Play Store) + WebSite search JSON-LD.
- City / area / "hotels near" / stay-type pages from the back end's `/seo/*` APIs; old site URLs 301-redirect to the new pages.
- `/sitemap/0.xml` (main, SEO, Join travel, Trip ideas and every hotel) and `/robots.txt` (private pages blocked).
- After deploy: add the site in Google Search Console (code in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) and submit `https://lastminutessdeal.com/sitemap/0.xml`.

## Checks
- [ ] `NEXT_PUBLIC_DEMO=false`, `BACKEND_URL` = live API.
- [ ] Google login works (back end `GOOGLE_CLIENT_ID`, redirect origin allowed).
- [ ] Book one stay each: partner (Cashfree + pay at hotel), Nuitée, FX-Port.
- [ ] Social URLs filled; Play Store link opens the app listing.

## Currencies and languages (added)
- Currency picker lists every world currency; all prices convert live from INR. Checkout also shows the exact INR amount charged.
- Language picker lists 59 languages; the whole site is translated automatically (Google Website Translate, English source), with right-to-left layout for Arabic, Urdu, Persian and Hebrew.
