.# Last Minutes Deal: website (Next.js 14)

This is the full mobile-first web app for lastminutessdeal.com, ready to go live. With `NEXT_PUBLIC_DEMO=true` it runs entirely on built-in demo data, so you can click through every page before your APIs are connected.

## Run it

```bash
npm install
cp .env.example .env.local      # set BACKEND_URL, keep NEXT_PUBLIC_DEMO=true until the API is ready
npm run dev                     # http://localhost:3000
npm run build && npm start      # production
```


Deploy on Vercel or any Node host. Set the same variables from `.env.example` there.

## Going live with your APIs

1. Mount the back-end add-on (`lmd-backend-addon`) in your Node.js/MongoDB server, or implement the same routes yourself. **Every request and response is listed in `API.md`.**
2. Set `BACKEND_URL` to your server. The website proxies `/api/*` to it, so you don't need CORS.
3. Set `NEXT_PUBLIC_DEMO=false`.
4. Set `NEXT_PUBLIC_NUITEE_PAYMENT_ENV` to `live` when you take real payments.
5. Delete `lib/demo.js` and `components/triplannerDemo.js` once you no longer need demo mode. Nothing else depends on them.

Your Nuitée (LiteAPI) key and any partner APIs stay on the back end only. The website never calls them directly.

## Pages

| Route | Page |
|---|---|
| `/` | Home: glossy header with logo and location, currency, language and account buttons. Headline. Search box with place suggestions and Nearby. Dates and guests. Closest to you (20, then loads more as you swipe). What's your stay for? Popular in your city. Weekend getaways. Popular destinations. Verified guest reviews. Impact banner. Shared ending. |
| `/search` | Results: quick filters, sort, filter sheet (stay type, max price, booking options), list/map switch, more results as you scroll. |
| `/near`, `/near/[need]` | Hotels near me, plus SEO pages for station, metro, airport, hospital, landmark, couple friendly, pet friendly, pool, hourly, family, villas, 5-star and best price. Each has a map. |
| `/getaways`, `/destinations` | City lists, nearest first. |
| `/hotel/[id]` | Hotel page: photos and categories, header facts, check-in and check-out, rooms and guests, section tabs, room types with price options and filters, about, highlights, property info, amenities, map and what's nearby, directions, rating breakdown, policies and notices, FAQ, explore more, bottom booking bar. Includes Google structured data (Hotel, AggregateRating, FAQPage, Breadcrumbs). |
| `/hotel/[id]/room/[roomId]` | Room details and all options with filters. |
| `/hotel/[id]/photos`, `/reviews`, `/amenities`, `/map` | All photos by category, all reviews with filters and sort, all amenities, full map. |
| `/calendar`, `/guests`, `/locale` | Date picker. Rooms, adults, children with ages, pet. Currency and language. |
| `/checkout`, `/checkout/complete`, `/confirmed/[id]` | Guest details, price lock timer, Nuitée payment form, booking, confirmation with the greener-future block. |
| `/trips`, `/trips/[id]` | Trips (upcoming, completed, cancelled), and manage a booking: edit guest name, invoice, cancel, refund steps. |
| `/account` | Log in with a one-time code. |
| `/partner`, `/mission`, `/about`, `/help`, `/contact`, `/guide`, `/policy/[slug]` | Partner form, mission and 5-year vision, about, help FAQ with search, contact form, booking guide, terms, privacy, cancellation. |
| `sitemap.xml`, `robots.txt`, 404 | SEO basics. |

**Triplanner** is the round robot button on every page. It opens a chat that says only "Ask me anything", and it handles the whole journey in chat:
- search, and finding the cheapest stay
- hotel details and rooms
- booking, with the secure payment form inside the chat
- showing, cancelling and changing bookings

It is powered by `POST /api/triplanner` (see the back-end add-on).

## Structure

```
app/                 routes (server components for SEO, client views for interaction)
components/views/    page views: Home, Search, Near, Hotel, HotelSub, Pickers, Booking, Info, CityList
components/          ui (cards, tabs, sheet, infinite scroll), LiveMap (Leaflet), Ending (promise, mission,
                     partner, support, footer), PaymentForm (Nuitée SDK), Triplanner, useLocation, Providers
lib/                 api (every call to your back end), store (location, dates, guests, currency, wishlist,
                     login, saved on the device), format, icons, config, server (SEO fetch), demo
```

## Design

- **Fonts:** Lato (Google Fonts) for everything — body 400, medium labels 500, headings 600–700, buttons 500–600 — with one heading scale: h1 28/34px, h2 22/26px, h3 18/20px, all 700 (h3 600). Accent words inside headlines stay italic Lato.
- **Colours:** berry #B71D53 for main buttons. Light glossy blush for the header. Green for sustainability. Amber for partners.
- **Icons:** one line-icon set (`lib/icons.jsx`).
- **Layout:** works on any phone and centres at 520 px on bigger screens.
- **Accessibility:** screen-reader labels, focus states and reduced motion are respected.

## Before launch

- **Payment SDK:** check the option names in `components/PaymentForm.jsx` against the current Nuitée payment docs.
- **Map tiles:** `NEXT_PUBLIC_MAP_TILES` lets you swap OpenStreetMap tiles for a paid provider when traffic grows.
- **Play Store link:** add the real package id in `NEXT_PUBLIC_PLAY_STORE_URL`.
- **Analytics:** add your tag (GA4 or Meta pixel) in `app/layout.js`.


## Phone and desktop: one project

This one folder serves both. Nothing separate to build or deploy.

- Under 1024 px wide (phones, small tablets): the app layout with bottom tabs, swipe rails, bottom sheets and the sticky Book bar.
- 1024 px and wider (laptops, desktops): top navigation (`DeskNav`), full-width pink hero with the one-row search bar and quick chips, 4 and 5 column grids, the desktop-only home sections (live strip, plan cards, best value with type tabs, every city with India / Worldwide tabs, reviews next to "Booked near you"), search with a filter sidebar and two-column results, hotel page with a photo gallery and a sticky price card, centred dialogs instead of bottom sheets, a full-width footer, and Triplanner as a corner pop-up.
- How it works: `components/ui.jsx` has `PageFrame` (wraps every page, adds the desktop nav, sets wide or narrow width), `DeskNav` and `useIsDesktop()`. All desktop styles are in the `@media (min-width:1024px)` block at the end of `app/globals.css`. Classes `m-only` and `d-only` show something on phones only or computers only.
- New API used by the desktop home: GET `/api/recent-bookings` (in the back-end add-on).


## SEO landing pages (5 templates, thousands of pages, built automatically)

| Template | Address | Example |
|---|---|---|
| 1. City | `/hotels/[city]` | /hotels/pune |
| 2. Area | `/hotels/[city]/[area]` | /hotels/pune/koregaon-park |
| 3. City + need | `/hotels/[city]/[need]` | /hotels/pune/couple-friendly (also pet-friendly, family, pool, hourly, 5-star, villas, resorts, budget) |
| 4. Near a place | `/hotels-near/[place]` | /hotels-near/pune-railway-station, /hotels-near/mumbai-airport |
| 5. Tonight / weekend | `/hotels/[city]/tonight`, `/this-weekend` | /hotels/pune/tonight |

How it works, with nothing to write by hand:
- **Data:** one endpoint, `GET /api/seo/page?city=&slug=` or `?place=` (back-end add-on, `src/seo.js`). Cities come from the GeoNames seed (every city over 100,000 people, set with `SEO_MIN_POP`), areas from OpenStreetMap suburbs and neighbourhoods with 3+ hotels, places (stations, airports, hospitals, landmarks) from OpenStreetMap, hotels and prices live from Nuitée. New hotels show up on their own.
- **Text:** `lib/seo.js` writes the title, description, H1, intro, stats and FAQs from that data (cheapest stay, best rated, areas, nearest station and airport), so every page is different and current.
- **Rendering:** server rendered for Google, refreshed every 6 hours (ISR). Visitors then see live prices in their own currency and dates (`SeoHotels`). Pages with fewer than 3 stays are set to noindex until they fill up.
- **Google extras:** canonical URL, BreadcrumbList, ItemList of hotels and FAQPage structured data on every page; internal links between city, areas, needs, places, nearby cities, hotel pages and the footer.
- **Sitemap:** `/sitemap/0.xml`, `/sitemap/1.xml`, … (40,000 URLs each) from `GET /api/seo/sitemap`. Submit `/sitemap/0.xml` and the others in Google Search Console.
- **Back-end jobs:** run `npm run seed:cities` once (adds the city slugs), then `npm run build:seo` every night so all area and "hotels near" pages are listed in the sitemap.
- **Reference images:** see the `design-reference/` folder for each template on desktop and phone.
