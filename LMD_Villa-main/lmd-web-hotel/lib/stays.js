// National "way to stay" hubs, one page per entry at /stays/<slug>.
// Each entry: [label, icon, why (per-need phrase, keeps the copy distinct), /search query used by the CTA].
// Order is the order shown on the home page and on every hub's "Other ways to stay" row.
export const STAYS = {
  'couple-friendly': ['Couple friendly hotels', 'heart', 'unmarried couples welcome with local ID accepted', 'filters=couple'],
  'pet-friendly': ['Pet friendly hotels', 'paw', 'pets allowed in the room', 'filters=pet'],
  family: ['Family hotels', 'family', 'family rooms and extra beds', 'filters=family'],
  pool: ['Hotels with pool', 'pool', 'a swimming pool on site', 'filters=pool'],
  hourly: ['Hourly hotels', 'clock', 'short stays and early check-in', 'filters=late'],
  '5-star': ['5-star hotels', 'crown', 'five star service', 'sort=rating'],
  villas: ['Villas', 'villa', 'private villas for groups', 'type=villa'],
  'luxury-villas': ['Luxury villas', 'crown', 'premium private villas with a pool', 'type=villa&sort=rating'],
  resorts: ['Resorts', 'pool', 'resort stays with more space', 'type=resort'],
  camping: ['Camping', 'leaf', 'tents and camps under the stars', 'type=camping'],
  bnb: ['Homestays & BnB', 'home', 'homely bed and breakfast stays with local hosts', 'type=bnb'],
  budget: ['Budget hotels', 'tag', 'the lowest live prices', 'sort=price'],
  best: ['Best hotels', 'crown', 'the highest guest ratings', 'sort=rating'],
  cheap: ['Cheap hotels', 'tag', 'the lowest prices tonight', 'sort=price'],
  luxury: ['Luxury hotels', 'crown', '4 and 5 star comfort', 'sort=rating'],
  '3-star': ['3-star hotels', 'tag', 'good value 3 star rooms', 'sort=price'],
  '4-star': ['4-star hotels', 'crown', 'upscale 4 star rooms', 'sort=rating'],
  'under-1000': ['Hotels under ₹1000', 'tag', 'rooms below ₹1000 a night', 'maxPrice=1000'],
  'under-2000': ['Hotels under ₹2000', 'tag', 'rooms below ₹2000 a night', 'maxPrice=2000'],
  'under-3000': ['Hotels under ₹3000', 'tag', 'rooms below ₹3000 a night', 'maxPrice=3000'],
  'under-5000': ['Hotels under ₹5000', 'tag', 'rooms below ₹5000 a night', 'maxPrice=5000'],
  breakfast: ['Hotels with breakfast', 'coin', 'breakfast included', 'filters=bf'],
  parking: ['Hotels with parking', 'car', 'parking on site', 'type=hotel'],
  honeymoon: ['Honeymoon hotels', 'heart', 'romantic stays for couples', 'filters=couple'],
  'private-pool-villas': ['Villas with private pool', 'pool', 'a private pool', 'type=villa&filters=pool'],
  lodges: ['Lodges', 'home', 'simple budget lodges', 'sort=price'],
  'guest-houses': ['Guest houses', 'home', 'guest houses with local hosts', 'type=bnb'],
  rooms: ['Rooms', 'bed', 'rooms at the best price', 'sort=price']
};
export const STAY_SLUGS = Object.keys(STAYS);
