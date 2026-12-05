# API contract: what the website calls

Base path: `/api`. The website proxies `/api/*` to `BACKEND_URL`.

Every GET can take these common query params:

| Param | Meaning |
|---|---|
| `lat`, `lng` | The user's point. If missing, the IP address is used. |
| `checkin`, `checkout` | `YYYY-MM-DD` |
| `occupancies` | JSON, e.g. `[{"adults":2,"children":[5]}]` |
| `currency` | e.g. `INR`, `USD` |
| `lang` | e.g. `en` |

POST bodies also carry `currency` and `lang`. Errors return `{ "error": "message the user can read" }` with a 4xx or 5xx status.

**Hotel card fields**, used in the lists below:

```
{ hotelId, name, type, area, city, lat, lng, distanceKm, rating, reviewCount, stars, photo, price, currency, liveDeal: true, tags: [] }
```

`price` is per night, in the user's currency.

## Location and discovery

| Method and path | Extra params | Returns |
|---|---|---|
| GET `/where` | | `{ area, city, country, countryCode, lat, lng }` |
| GET `/places` | `q` (2+ chars) | Up to 8 suggestions, each `{ placeId, kind: hotel\|city\|area\|state\|country, name, subtitle, city, country, lat, lng, hotelId? }`. From our own content (partner hotels, RateHawk and Hotelbeds static content) with fuzzy hotel-name matching; only items with coordinates. A typed place leads; OpenStreetMap fills in only when nothing of ours matches. `kind: hotel` -> open `/hotel/{hotelId}`; anything else -> search around `lat,lng`. |
| GET `/nearby` | `offset`, `radiusKm=20`, `sort`, `filters` | `{ items: [card], next: offset or null, total }`. 20 per page. Keep calling with `next` for unlimited scroll. |
| GET `/search` | `offset`, `sort=distance\|price\|rating`, `filters=free,pah,couple,bf,pet,pool,family,late,r4`, `type=all\|hotel\|villa\|resort\|homestay`, `maxPrice`, `text`, `for` | same as `/nearby` |
| GET `/popular-city` | | `{ city, items: [card], next, total }` |
| GET `/getaways` | | Up to 10 places 50-350 km away, the most important first-picked then nearest first: Only places with a photo. `[{ name, country, continent, lat, lng, slug, distanceKm, stayCount, minPrice, currency, photo }]`. `slug` is set only when a `/hotels/<slug>` SEO page exists; otherwise link to `/search?place=&lat=&lng=`. `stayCount` = partner + RateHawk + Hotelbeds stays there. `minPrice` is filled in the background from live search, so it can be `null` on the first call. |
| GET `/destinations` | | Global showcase: up to 40 cities with a photo, at most 2 per country, continents taking turns (Europe, Asia, North America, Africa, South America, Oceania), then up to 5 more from the guest's own country. Built from our content (partner, RateHawk, Hotelbeds cities with 5+ stays) and `data/cities.js`. Same shape as `/getaways`, plus `continent`. |
| GET `/near/:need` | `offset`, `radiusKm`, `filters` | `{ title, place?, places?, items, next, total }` |

`need` is one of: `station`, `metro`, `airport`, `hospital`, `landmark`, `couple-friendly`, `pet-friendly`, `pool`, `hourly`, `family`, `villas`, `5-star`, `best-price`.

## Hotel

| Method and path | Returns |
|---|---|
| GET `/hotels/:id` | `{ hotelId, name, type, stars, rating, ratingLabel, reviewCount, description, notices, photos[], photo, photoCount, photoGroups{caption:[url]}, address, area, city, country, lat, lng, phone, checkIn, checkOut, facilities[], facilityGroups?, policies{id,couples,children,pets,other}, info{label:value}, nearby[{name,type,distanceKm}], faqs[{q,a}], scores? }` |
| GET `/hotels/:id/rates` | `{ rooms: [{ roomId, name, recommended?, size, bed, maxOccupancy, view?, photos[], amenities[], rates: [{ offerId, name, boardName, refundable, freeCancelUntil, payAtHotel, price (per night), total, currency }] }] }` |
| GET `/hotels/:id/reviews` | `{ items: [{ name, type, country, date, score, headline, pros, cons }], scores{category:rating}, pros[], cons[] }` |
| GET `/guest-reviews` | `[{ text, name, score, hotelId, hotelName, city }]` |
| GET `/recent-bookings` | `[{ hotelId, hotelName, area, city, minutesAgo }]`, confirmed in the last hour within 50 km, nearest first. Never includes guest details. |
| GET `/currencies` | `[{ code, name }]` |
| GET `/impact` | `{ nights: "5,000+", travellers: "25,000+" }` |

## Booking

| Method and path | Body | Returns |
|---|---|---|
| POST `/prebook` | `{ offerId, hotelId, guest, price }` | `{ prebookId, supplier, paymentProvider, price, currency, expiresAt }` plus, for `nuitee`: `transactionId, secretKey`; for `razorpay`: `orderId, keyId, amount` |
| POST `/book` | `{ prebookId, transactionId (Nuitée transaction or Razorpay payment id), signature (Razorpay only), guest{firstName,lastName,email,phone,request}, hotel, room, rate, dates, currency }` | booking: `{ bookingId, status, guest, hotel, room, rate, dates, price, currency, refund? }` |
| GET `/bookings` (logged in) | | `[booking]`, newest first: bookings made on this website **plus older ones** (the same data the old website's booking history shows: supplier stays in `ebookings`, partner-hotel orders incl. price enquiries). Only real bookings (confirmed, being confirmed, cancelled); abandoned checkouts are left out. Older partner orders may have no stay dates (`dates.checkin` null): show the booking date (`createdAt`). `/bookings/:id`, `/cancel`, `/invoice` accept these ids too. |
| GET `/bookings/:id` | | booking |
| PUT `/bookings/:id/cancel` | | booking with `status: CANCELLED` and `refund: { amount, steps[] }` |
| PUT `/bookings/:id/amend` | `{ firstName, lastName }` | booking |
| GET `/bookings/:id/invoice` (logged in) | | PDF (`application/pdf`) built from the booking: guest, stay, cancellation terms, total, payment method, refund. Send the `Authorization` header (`api.invoice(id)` returns a Blob); a plain link has no token. Legal name / GSTIN / address print when `LMD_LEGAL_NAME`, `LMD_GSTIN`, `LMD_ADDRESS` are set on the back end. |

## Account, leads, contact

| Method and path | Body | Returns |
|---|---|---|
| POST `/auth/otp` | `{ to }` (phone or email) | `{ sent: true }` |
| POST `/auth/verify` | `{ to, code }` | `{ token, user: { firstName, contact, email, phone } }` |
| POST `/partners/leads` | `{ property, city, type, rooms, name, phone, email }` | `{ ok: true }` |
| POST `/contact` | `{ name, email, bookingId, message }` | `{ ok: true }` |

## Triplanner

POST `/triplanner`

Body:

```
{ messages: [{ role, content }], context: { point, where, dates, rooms, currency, lang, page } }
```

Returns:

```
{ reply, blocks, state? }
```

Each item in `blocks` is one of these:
- `{ type: 'hotels', items: [card] }`
- `{ type: 'rates', hotel, rooms }`
- `{ type: 'payment', hotel, total, currency, prebook, pending }`
- `{ type: 'booking', booking }`
- `{ type: 'bookings', items }`
- `{ type: 'link', href, label }`
- `{ type: 'suggestions', items: [text] }`

`state` holds trip changes Triplanner made (dates, rooms, currency, point, where). The website saves them.

## SEO

| Method and path | Returns |
|---|---|
| GET `/sitemap/hotels` | `[hotelId]` for `sitemap.xml`. Extend this with your top hotels per city. |
