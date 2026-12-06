// SEO landing pages: the page text is written here from live data, so every page is unique and stays current.
// 5 templates: city, area, city + need, near a place, tonight / this weekend. Data: GET /api/seo/page (back-end add-on, src/seo.js).
import { money, fmtDate } from './format';

export const slugify = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const cityUrl = (city, slug) => `/hotels/${slugify(city)}${slug ? `/${slug}` : ''}`;

export const NEED_LABEL = {
  'couple-friendly': ['Couple friendly hotels', 'heart', 'unmarried couples welcome, local ID accepted'],
  'pet-friendly': ['Pet friendly hotels', 'paw', 'pets allowed in the room'],
  family: ['Family hotels', 'family', 'family rooms and extra beds'],
  pool: ['Hotels with pool', 'pool', 'a swimming pool on site'],
  hourly: ['Hourly hotels', 'clock', 'short stays and early check-in'],
  '5-star': ['5-star hotels', 'crown', 'five star service'],
  villas: ['Villas', 'villa', 'private villas for groups'],
  resorts: ['Resorts', 'pool', 'resort stays with more space'],
  budget: ['Budget hotels', 'tag', 'the lowest live prices']
};
export const NEEDS = Object.keys(NEED_LABEL);
export const TIMES = { tonight: 'tonight', 'this-weekend': 'this weekend' };
const PLACE_KIND = { station: 'railway station', airport: 'airport', hospital: 'hospital', landmark: 'landmark' };

const list3 = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] || '');

// Approved SEO keywords (LMD SEO team, Dec 2026): one main keyword per page, used in the title, H1, description
// and one visible paragraph. Key: city slug, or city slug/page slug. Other cities keep the normal templates.
const MUMBAI_LINKS = [['Best hotels in Mumbai', '/hotels/mumbai'], ['Cheap hotels in Mumbai', '/hotels/mumbai/budget'], ['Resorts near Mumbai', '/hotels/mumbai/resorts'], ['Last minute 5 star hotel deals Mumbai', '/hotels/mumbai/5-star'], ['Last minute hotel deals Mumbai tonight', '/hotels/mumbai/tonight']];
const PUNE_LINKS = [['Places to stay in Pune', '/hotels/pune'], ['Resorts near Pune', '/hotels/pune/resorts'], ['Last minute hotel deals Pune tonight', '/hotels/pune/tonight']];
const at = from => (from ? ` from ${from} a night` : '');
export const KEYWORD_PAGES = {
  mumbai: {
    title: 'Best Hotels in Mumbai | Last Minute Hotel Deals Mumbai', h1: ['Best', 'hotels', 'in Mumbai'],
    description: (n, from) => `Mumbai hotel booking made simple: compare the best hotels in Mumbai and cheap hotels in Mumbai with live last minute hotel deals${at(from)}. Instant confirmation, check-in guaranteed.`,
    h2: 'Mumbai hotel booking, from best to cheap hotels in Mumbai',
    text: (n, from) => `${n} stays in Mumbai have rooms you can book now${at(from)}. Sort by guest rating to see the best hotels in Mumbai, or by price for cheap hotels in Mumbai. Looking for stays near Mumbai? See resorts near Mumbai and hotels in nearby cities below.`,
    links: MUMBAI_LINKS
  },
  'mumbai/budget': {
    title: 'Cheap Hotels in Mumbai | Last Minute Hotel Deals', h1: ['Cheap', 'hotels', 'in Mumbai'],
    description: (n, from) => `Cheap hotels in Mumbai with rooms now${at(from)}. Live last minute hotel deals Mumbai, sorted by lowest price, with instant confirmation.`,
    h2: 'Cheap hotels in Mumbai, sorted by price',
    text: (n, from) => `${n} stays in Mumbai have rooms now${at(from)}. The cheapest are at the top, with live prices for your dates.`,
    links: MUMBAI_LINKS
  },
  'mumbai/resorts': {
    title: 'Resorts near Mumbai | Weekend Resorts near Mumbai', h1: ['Resorts', 'near', 'Mumbai'],
    description: (n, from) => `Resorts near Mumbai with rooms now${at(from)}. Weekend resorts near Mumbai at live last minute prices, instant confirmation and check-in guaranteed.`,
    h2: 'Weekend resorts near Mumbai',
    text: (n, from) => `Planning a weekend away? ${n} resorts near Mumbai have rooms${at(from)}. For more stays near Mumbai, see hotels in the nearby cities below.`,
    links: MUMBAI_LINKS
  },
  'mumbai/5-star': {
    title: 'Last Minute 5 Star Hotel Deals Mumbai | Book Tonight', h1: ['Last minute 5 star', 'hotel deals', 'in Mumbai'],
    description: (n, from) => `Last minute 5 star hotel deals in Mumbai${at(from)}. Live prices on Mumbai's best hotels, instant confirmation and check-in guaranteed.`,
    h2: '5 star hotels in Mumbai at last minute prices',
    text: () => 'Five star hotels release unsold rooms close to the date. These are live last minute prices for your dates, so they change through the day.',
    links: MUMBAI_LINKS
  },
  'mumbai/tonight': {
    title: 'Last Minute Hotel Deals Mumbai Tonight', h1: ['Last minute', 'hotel deals', 'in Mumbai tonight'],
    description: (n, from) => `Last minute hotel deals in Mumbai for tonight${at(from)}. ${n} stays with rooms now, instant confirmation, check-in guaranteed.`,
    links: MUMBAI_LINKS
  },
  pune: {
    title: 'Places to Stay in Pune | Last Minute Hotel Deals Pune', h1: ['Places', 'to stay', 'in Pune'],
    description: (n, from) => `Places to stay in Pune with rooms now${at(from)}. Hotels, resorts and homestays with live last minute hotel deals in Pune and stays near Pune.`,
    h2: 'Places to stay in Pune and stays near Pune',
    text: (n, from) => `${n} places to stay in Pune have rooms you can book now${at(from)}. For a weekend outside the city, see resorts near Pune and stays near Pune in the nearby cities below.`,
    links: PUNE_LINKS
  },
  'pune/resorts': {
    title: 'Resorts near Pune | Last Minute Resort Deals', h1: ['Resorts', 'near', 'Pune'],
    description: (n, from) => `Resorts near Pune with rooms now${at(from)}. Live last minute prices, instant confirmation and check-in guaranteed.`,
    h2: 'Weekend resorts near Pune',
    text: (n, from) => `${n} resorts near Pune have rooms${at(from)}. For more stays near Pune, see hotels in the nearby cities below.`,
    links: PUNE_LINKS
  },
  'pune/tonight': {
    title: 'Last Minute Hotel Deals Pune Tonight', h1: ['Last minute', 'hotel deals', 'in Pune tonight'],
    description: (n, from) => `Last minute hotel deals in Pune for tonight${at(from)}. ${n} stays with rooms now, instant confirmation, check-in guaranteed.`,
    links: PUNE_LINKS
  }
};

// Everything a page needs: title, description, h1 parts, intro paragraphs, FAQs, breadcrumbs, canonical.
export function seoCopy(d) {
  const c = d.city, st = d.stats || {}, cur = st.currency || 'INR';
  const from = st.minPrice ? money(st.minPrice, cur, 'en-IN') : null;
  const avg = st.avgPrice ? money(st.avgPrice, cur, 'en-IN') : null;
  const cheapest = [...(d.hotels || [])].filter(h => h.price).sort((a, b) => a.price - b.price)[0];
  const best = [...(d.hotels || [])].filter(h => h.rating).sort((a, b) => b.rating - a.rating).slice(0, 3);
  const areas = (d.areas || []).slice(0, 4).map(a => a.name);
  const station = (d.places || []).find(p => p.kind === 'station'), airport = (d.places || []).find(p => p.kind === 'airport');
  const n = st.total || d.hotels?.length || 0;
  let where = c.name, what = 'hotels', canonical = cityUrl(c.name), h1 = { pre: 'Last minute', em: 'hotels', post: `in ${c.name}` }, crumbs = [['Home', '/'], [`Hotels in ${c.name}`, cityUrl(c.name)]];
  let lead;

  if (d.kind === 'area') {
    where = `${d.area.name}, ${c.name}`; canonical = cityUrl(c.name, d.area.slug);
    h1 = { pre: 'Last minute hotels in', em: d.area.name, post: `, ${c.name}` };
    crumbs.push([d.area.name, canonical]);
    lead = `${d.area.name} is ${d.area.distanceKm ? `${d.area.distanceKm} km from the centre of ${c.name}` : `an area of ${c.name}`}, with ${n} stays within walking distance that have rooms for tonight.`;
  } else if (d.kind === 'need') {
    const [label, , why] = NEED_LABEL[d.need]; what = label.toLowerCase(); canonical = cityUrl(c.name, d.need);
    h1 = { pre: label.split(' ').slice(0, -1).join(' ') || 'Last minute', em: label.split(' ').slice(-1)[0], post: `in ${c.name}` };
    crumbs.push([label, canonical]);
    lead = `${n} ${what} in ${c.name} with ${why}, available last minute.`;
  } else if (d.kind === 'place') {
    const p = d.place; where = p.name; canonical = `/hotels-near/${p.slug}`;
    h1 = { pre: 'Hotels near', em: p.name, post: '' };
    crumbs.push([`Hotels near ${p.name}`, canonical]);
    lead = `${n} stays close to ${p.name}, the ${PLACE_KIND[p.kind] || 'landmark'} in ${c.name}, with rooms you can book right now. The nearest is ${d.hotels?.[0]?.distanceKm ?? '-'} km away.`;
  } else if (d.kind === 'time') {
    const t = TIMES[d.time]; canonical = cityUrl(c.name, d.time);
    h1 = { pre: 'Hotels in', em: c.name, post: t };
    crumbs.push([`${c.name} ${t}`, canonical]);
    lead = `${n} stays in ${c.name} have rooms ${t} (${fmtDate(st.checkin, 'en-IN')} to ${fmtDate(st.checkout, 'en-IN')}), at live last minute prices.`;
  } else {
    lead = `${n} hotels, villas, resorts, homestays and BnBs in ${c.name} have rooms you can book right now.`;
  }

  const intro = [
    `${lead}${from ? ` Prices start at ${from} a night${avg ? `, with most stays around ${avg}` : ''}.` : ''}${st.topRated ? ` ${st.topRated} of them are rated 8.5 or higher by guests.` : ''}`,
    d.kind === 'place' ? `Every stay below is sorted by distance from ${d.place.name}, with live prices for your dates and instant confirmation.`
      : `${areas.length && d.kind !== 'area' ? `Popular areas to stay include ${list3(areas)}. ` : ''}${station ? `${station.name} is ${station.distanceKm} km away` : ''}${station && airport ? ' and ' : ''}${airport ? `${airport.name} is ${airport.distanceKm} km away` : ''}${station || airport ? '.' : ''} Every booking is confirmed instantly, with check-in guaranteed and support 24x7.`
  ];
  const title = d.kind === 'place' ? `Hotels near ${d.place.name}${from ? ` from ${from}` : ''} | Book Tonight`
    : d.kind === 'need' ? `${NEED_LABEL[d.need][0]} in ${c.name}${from ? ` from ${from}` : ''} | Last Minute`
    : d.kind === 'time' ? `Hotels in ${c.name} ${TIMES[d.time]}${from ? ` from ${from}` : ''} | Last Minute Deals`
    : d.kind === 'area' ? `Hotels in ${d.area.name}, ${c.name}${from ? ` from ${from}` : ''} | Last Minute`
    : `Last Minute Hotels in ${c.name} Tonight${from ? ` from ${from}` : ''}`;
  const description = `${n} ${what} in ${where} with rooms now${from ? `, from ${from} a night` : ''}. True last minute prices, instant confirmation, check-in guaranteed.`;

  const faqs = [
    cheapest && [`What is the cheapest ${what.replace(/s$/, '')} in ${where} tonight?`, `Right now it is ${cheapest.name} at ${money(cheapest.price, cur, 'en-IN')} a night. Prices are live and change through the day.`],
    best.length && [`Which ${what} in ${where} are rated best by guests?`, `${list3(best.map(h => `${h.name} (${h.rating})`))}, based on verified guest reviews.`],
    [`Can I book a ${what.replace(/s$/, '')} in ${where} for tonight?`, `Yes. ${n} stays have rooms for tonight. Booking is confirmed instantly and check-in is guaranteed.`],
    d.kind !== 'area' && areas.length && [`Which areas of ${c.name} are best to stay in?`, `${list3(areas)} have the most stays with rooms available last minute.`],
    station && d.kind !== 'place' && [`Are there hotels near ${station.name}?`, `Yes. See hotels near ${station.name}, sorted by distance from the station.`],
    [`Can I pay at the hotel?`, `Many stays offer Pay at hotel or Free cancellation. Look for the tags on each stay.`]
  ].filter(Boolean);
  const key = slugify(c.name) + (d.kind === 'need' ? `/${d.need}` : d.kind === 'time' ? `/${d.time}` : '');
  const kw = (!d.kind || d.kind === 'city' || d.kind === 'need' || d.kind === 'time') ? KEYWORD_PAGES[key] : null;
  if (kw) {
    return { title: kw.title, description: kw.description(n, from), h1: { pre: kw.h1[0], em: kw.h1[1], post: kw.h1[2] }, intro, faqs, crumbs, canonical, where, what, from,
      kw: { h2: kw.h2, text: kw.text ? kw.text(n, from) : null, links: (kw.links || []).filter(([, u]) => u !== canonical) } };
  }
  return { title, description, h1, intro, faqs, crumbs, canonical, where, what, from };
}

// Structured data for Google: breadcrumbs, the list of hotels, FAQs.
export function seoLd(d, copy, site) {
  return {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: copy.crumbs.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + url })) },
      { '@type': 'ItemList', name: copy.title, numberOfItems: d.hotels?.length || 0, itemListElement: (d.hotels || []).map((h, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Hotel', name: h.name, url: `${site}/hotel/${h.hotelId}`, image: h.photo || undefined, address: { '@type': 'PostalAddress', addressLocality: h.city || d.city.name, addressCountry: d.city.country }, aggregateRating: h.rating ? { '@type': 'AggregateRating', ratingValue: h.rating, bestRating: 10, reviewCount: h.reviewCount || 1 } : undefined, priceRange: h.price ? money(h.price, h.currency || d.stats.currency, 'en-IN') : undefined } })) },
      { '@type': 'FAQPage', mainEntity: copy.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
}
