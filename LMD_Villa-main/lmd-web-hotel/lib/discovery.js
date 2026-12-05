// Six travel sections on the home page (developer handover 02). The labels come from the back end
// (GET /api/discovery/cards, built from backend/cards.json). This copy holds the same labels, so the rows
// still show while that route is not live yet or if it fails.
const GROUPS = [
  ['travel-together', 'Travel Together', ['School Reunion', 'Alumni Getaway', 'Riding Adventures', 'Campus Crew', 'Friends Reunited', 'Create Your Crew']],
  ['trip-ideas', 'Trip Ideas', ['Weekend Nearby', 'Next Weekend', 'Long Weekend', 'Couple Escape', 'After Office', 'One Night Away']],
  ['make-a-memory', 'Make a Memory', ['Birthday Escape', 'Anniversary Away', 'Surprise Your Parents', 'Celebrate a Win', 'Farewell Getaway', 'Just Because']],
  ['chase-the-moment', 'Chase the Moment', ['Chase the Sunrise', 'Sunset Escape', 'Under the Stars', 'Monsoon Magic', 'Above the Clouds', 'Bonfire Nights']],
  ['escape-the-everyday', 'Escape the Everyday', ['Digital Detox', 'Mindful Escape', 'Do Nothing Weekend', 'Me Time', 'Into the Wild', 'Reset & Recharge']],
  ['lets-go', "Let's Go!", ['Nature', 'Adventure', 'Romantic', 'Luxury', 'Peace', 'Surprise Me']]
];

// These groups stay available on their discovery pages but are hidden from the home page.
const HIDDEN_HOME_GROUPS = new Set(['trip-ideas', 'chase-the-moment', 'escape-the-everyday']);

// Same rule as slug() in backend/discoveryRoutes.mjs, so card ids match the back end.
export const cardSlug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

export const DISCOVERY_GROUPS = GROUPS.map(([id, title, cards]) => ({ id, title, cards: cards.map(t => ({ id: cardSlug(t), title: t, image: null })) }));

export const HOME_GROUPS = DISCOVERY_GROUPS.filter(g => !HIDDEN_HOME_GROUPS.has(g.id));

// Back end answer -> the same shape. Cards may come as objects or plain titles; the destination-details
// group ("explore") is not a home row, and neither are the hidden groups.
export function normaliseGroups(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(g => g && g.id && g.id !== 'explore' && !HIDDEN_HOME_GROUPS.has(g.id) && Array.isArray(g.cards))
    .map(g => ({ id: g.id, title: g.title || g.id, cards: g.cards.map(c => (typeof c === 'string' ? { id: cardSlug(c), title: c, image: null } : { id: c.id || cardSlug(c.title || ''), title: c.title || c.id, image: c.image || null })).filter(c => c.id && c.title) }))
    .filter(g => g.cards.length);
}

// Travel Together opens group creation or joining (existing community pages) instead of destinations.
const TRAVEL_KIND = { 'school-reunion': 'buddy', 'alumni-getaway': 'alumni', 'riding-adventures': 'riders', 'campus-crew': 'classmates', 'friends-reunited': 'friends' };

export function cardHref(group, card) {
  if (group.id === 'travel-together') return TRAVEL_KIND[card.id] ? `/community?kind=${TRAVEL_KIND[card.id]}` : '/newtrip';
  return `/discover/${card.id}`;
}

// Card id -> { group, card }, for the discover page title (works without the back end).
export function findCard(id, groups = DISCOVERY_GROUPS) {
  for (const g of groups) { const c = g.cards.find(x => x.id === id); if (c) return { group: g, card: c }; }
  return null;
}

// While destination suggestions are not live, these cards still lead somewhere useful (existing idea pages).
export const IDEA_FALLBACK = { 'weekend-nearby': ['/idea/short', 'Weekend nearby'], 'next-weekend': ['/idea/next', 'Next weekend'], 'long-weekend': ['/idea/long', 'Long weekend'], 'couple-escape': ['/idea/couple', 'Couple getaways'] };
