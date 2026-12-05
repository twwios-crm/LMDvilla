// Built-in Triplanner brain: drives the whole chat with the website's own API (search, near, hotel,
// rates, prebook, bookings, cancel) so the assistant keeps working when the back end's AI
// (POST /api/triplanner, needs ANTHROPIC_API_KEY) is not switched on. NEXT_PUBLIC_DEMO=true uses it too.
import { api, setApiState } from '@/lib/api';
import { money } from '@/lib/format';

const iso = d => d.toISOString().slice(0, 10);
const HELP = ['Cheapest stay near me', 'Hotels near the airport', 'Free cancellation tonight', 'Best rated stays', 'My bookings'];

const needOf = q =>
  /railway|train|station/.test(q) ? 'station' :
  /metro|subway/.test(q) ? 'metro' :
  /airport|flight/.test(q) ? 'airport' :
  /hospital|clinic|doctor/.test(q) ? 'hospital' :
  /landmark|temple|fort|mall|beach/.test(q) ? 'landmark' :
  /couple/.test(q) ? 'couple-friendly' :
  /pet|dog|cat/.test(q) ? 'pet-friendly' :
  /pool/.test(q) ? 'pool' :
  /family|kids|children/.test(q) ? 'family' : null;

const filtersOf = q => [
  /couple/.test(q) && 'couple', /pet|dog|cat/.test(q) && 'pet', /breakfast|\bbf\b/.test(q) && 'bf',
  /free cancel/.test(q) && 'free', /pay at (the )?(hotel|property)/.test(q) && 'pah', /pool/.test(q) && 'pool',
  /family/.test(q) && 'family', /late/.test(q) && 'late', /8\+|top rated|best rated/.test(q) && 'r4',
].filter(Boolean).join(',');

const sortOf = q =>
  /cheap|lowest|budget|best price|affordable/.test(q) ? 'price' :
  /best|top|rated|review/.test(q) ? 'rating' : 'distance';

const datesOf = q => {
  if (/tomorrow/.test(q)) { const t = new Date(Date.now() + 864e5); return { checkin: iso(t), checkout: iso(new Date(+t + 864e5)) }; }
  if (/tonight|today/.test(q)) { const t = new Date(); return { checkin: iso(t), checkout: iso(new Date(+t + 864e5)) }; }
  return null;
};

const roomsOf = q => {
  const m = q.match(/(\d+)\s*(?:adults?|people|persons?|guests?)/);
  if (!m) return null;
  return [{ adults: Math.max(1, Math.min(6, +m[1])), children: [] }];
};

const STOP = /^(me|here|my place|my location|the city|town|area|tonight|tomorrow|now|cheapest|best|hotels?|stays?|rooms?)$/;

// A place after "in/near/around", e.g. "hotels in goa", "stays near lonavala for tonight".
const placeOf = async q => {
  const m = q.match(/\b(?:in|near|around)\s+([\p{L}][\p{L}\s'.-]{1,40})/u);
  if (!m) return null;
  const name = m[1].replace(/\b(for|tonight|tomorrow|with|under|below|this|next|from|to)\b.*$/, '').trim();
  if (!name || STOP.test(name)) return null;
  try { const list = await api.places(name); return list[0] || null; } catch { return null; }
};

export async function triplannerDemo(messages, ctx) {
  setApiState(ctx);
  const q = String(messages[messages.length - 1]?.content || '').toLowerCase().trim();
  const state = {};
  const dates = datesOf(q) || null;
  const rooms = roomsOf(q);
  if (dates) state.dates = dates;
  if (rooms) state.rooms = rooms;

  try {
    // "Payment done for …" after the demo payment form
    if (/payment done/.test(q)) return { reply: 'Paid and confirmed. You will find the booking in Trips.', blocks: [{ type: 'link', href: '/trips', label: 'Open my trips' }] };

    // Rooms for a hotel: the card button sends "(hotel <id>)"
    const hotelId = (q.match(/\(hotel ([^)]+)\)/) || q.match(/\((lp[0-9a-z_-]+)\)/i) || [])[1];
    const offerId = (q.match(/\(offer ([^)]+)\)/) || [])[1];
    if (hotelId && !offerId && /room|option|rate/.test(q)) {
      const [h, r] = await Promise.all([api.hotel(hotelId), api.rates(hotelId)]);
      if (!r.rooms?.length) return { reply: `No rooms left at ${h.name} for these dates. Want me to try other dates?`, blocks: [] };
      return {
        reply: `${r.rooms.length} room option${r.rooms.length > 1 ? 's' : ''} at ${h.name}. Tap Book on the one you like.`,
        blocks: [{ type: 'rates', hotel: { hotelId: h.hotelId, name: h.name }, rooms: r.rooms }],
      };
    }

    // Book an offer: the rate button sends "(offer <id>) (hotel <id>)"
    if (offerId) {
      if (!ctx.token) return { reply: 'Log in first and I will hold the room for you.', blocks: [{ type: 'link', href: '/account', label: 'Log in' }] };
      if (!hotelId) return { reply: 'Which stay is that for? Open its page and tap Book, or ask me to show the rooms again.', blocks: [] };
      const [h, r] = await Promise.all([api.hotel(hotelId), api.rates(hotelId)]);
      const room = r.rooms.find(x => x.rates.some(y => y.offerId === offerId));
      if (!room) return { reply: 'That option just sold out. Ask me for the rooms again and I will show what is left.', blocks: [] };
      const rate = room.rates.find(y => y.offerId === offerId);
      const u = ctx.user || {};
      const guest = { firstName: u.firstName || '', lastName: u.lastName || '', email: u.email || '', phone: u.phone || '' };
      if (!guest.firstName || !guest.email || !guest.phone) {
        return { reply: 'I need your name, email and phone to hold the room. Add them to your profile, then tap Book again.', blocks: [{ type: 'link', href: '/profile', label: 'Open my profile' }] };
      }
      const pre = await api.prebook({ offerId: rate.offerId, hotelId: h.hotelId, guest, price: rate.price });
      return {
        reply: `Price locked: ${money(rate.total || rate.price, rate.currency || ctx.currency, ctx.lang)} for ${room.name} at ${h.name}. Pay below to confirm.`,
        blocks: [{ type: 'payment', hotel: { name: h.name }, total: rate.total || rate.price, currency: rate.currency || ctx.currency, prebook: pre, pending: { hotel: { hotelId: h.hotelId, name: h.name, area: h.area, city: h.city, photo: h.photo, checkIn: h.checkIn, lat: h.lat, lng: h.lng }, room: { roomId: room.roomId, name: room.name }, rate, guest } }],
      };
    }

    // My bookings
    if (/my (bookings?|trips?)|show (my )?bookings?|booking status/.test(q)) {
      if (!ctx.token) return { reply: 'Log in and I will show your trips.', blocks: [{ type: 'link', href: '/account', label: 'Log in' }] };
      const items = await api.bookings();
      return { reply: items.length ? `You have ${items.length} booking${items.length > 1 ? 's' : ''}.` : 'No bookings yet.', blocks: [{ type: 'bookings', items }] };
    }

    // Cancel a specific booking (from the confirmation buttons)
    const cancelId = (q.match(/cancel(?: booking)?\s+([a-z0-9][a-z0-9_-]{3,})/i) || [])[1];
    if (cancelId) {
      if (!ctx.token) return { reply: 'Log in first so I can cancel that for you.', blocks: [{ type: 'link', href: '/account', label: 'Log in' }] };
      const b = await api.cancel(cancelId);
      return { reply: `Cancelled ${b.bookingId}. The refund has started, you can track it in Trips.`, blocks: [{ type: 'booking', booking: b }] };
    }

    // Ask which booking to cancel
    if (/\bcancel\b/.test(q)) {
      if (!ctx.token) return { reply: 'Log in first and I will cancel it for you.', blocks: [{ type: 'link', href: '/account', label: 'Log in' }] };
      const list = (await api.bookings()).filter(b => b.status !== 'CANCELLED');
      if (!list.length) return { reply: 'You have no active bookings to cancel.', blocks: [] };
      if (list.length === 1) {
        const b = list[0];
        return { reply: `Cancel ${b.hotel?.name || 'this stay'} (${b.bookingId})?`, blocks: [{ type: 'suggestions', items: [`Cancel booking ${b.bookingId}`] }] };
      }
      return { reply: 'Which one should I cancel?', blocks: [{ type: 'suggestions', items: list.slice(0, 6).map(b => `Cancel booking ${b.bookingId}`) }] };
    }

    // Hello / help
    if (!q || /^(hi|hey|hello|help|what can you do|what can i ask)\b/.test(q)) {
      return { reply: 'I can find live stays near you, compare prices, show rooms and manage your bookings. What do you need?', blocks: [{ type: 'suggestions', items: HELP }] };
    }

    const sort = sortOf(q), filters = filtersOf(q);
    const place = await placeOf(q);

    if (place) {
      const r = await api.search({ lat: place.lat, lng: place.lng, sort, filters, ...(dates || {}) });
      const items = r.items || [];
      if (!items.length) return { reply: `No live stays in ${place.name} for those dates. Want me to widen the search?`, blocks: [], state };
      const top = items[0];
      const lead = sort === 'price'
        ? `The lowest price in ${place.name} is ${top.name} at ${money(top.price, top.currency || ctx.currency, ctx.lang)} a night.`
        : `Here are ${items.length} live stays in ${place.name}, ${sort === 'rating' ? 'best rated first' : 'closest first'}.`;
      return { reply: `${lead} Want the rooms for one of them?`, blocks: [{ type: 'hotels', items: items.slice(0, 8) }], state };
    }

    const need = needOf(q);
    if (need) {
      const r = await api.near(need, { ...(dates || {}) });
      const items = r.items || [];
      if (!items.length) return { reply: `Nothing live near the ${need.replace('-', ' ')} right now. Try another area?`, blocks: [], state };
      return { reply: `${r.title || 'Live stays near you'}: ${items.length} options, closest first.`, blocks: [{ type: 'hotels', items: items.slice(0, 8) }], state };
    }

    const r = await api.search({ sort, filters, ...(dates || {}) });
    const items = r.items || [];
    if (!items.length) return { reply: 'I could not find live stays for that right now. Try another area or remove a filter?', blocks: [], state };
    const top = items[0];
    const lead = sort === 'price'
      ? `The cheapest stay nearby is ${top.name} at ${money(top.price, top.currency || ctx.currency, ctx.lang)} a night.`
      : `${items.length} live stays near ${ctx.where?.city || 'you'}, ${sort === 'rating' ? 'best rated first' : 'closest first'}.`;
    return { reply: `${lead} Want me to show the rooms for one?`, blocks: [{ type: 'hotels', items: items.slice(0, 8) }], state };
  } catch (e) {
    if (e?.status === 401) return { reply: 'Please log in first, then ask me again.', blocks: [{ type: 'link', href: '/account', label: 'Log in' }] };
    return { reply: e?.message || 'Something went wrong just now. Try again in a moment.', blocks: [], state };
  }
}
