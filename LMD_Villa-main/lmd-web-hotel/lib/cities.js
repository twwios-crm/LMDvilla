// Centre points of the main Indian cities.
// The back end's place lookup can return a point far from a city's centre (Pune came back near Mulshi,
// about 28 km west), so a search for a known city starts from its real centre instead.
const CENTRES = {
  pune: [18.5204, 73.8567], 'pimpri chinchwad': [18.6298, 73.7997], mumbai: [19.076, 72.8777], 'navi mumbai': [19.033, 73.0297],
  thane: [19.2183, 72.9781], lonavala: [18.7546, 73.4062], mahabaleshwar: [17.9237, 73.6586], alibaug: [18.6414, 72.8722],
  nashik: [19.9975, 73.7898], nagpur: [21.1458, 79.0882], goa: [15.4909, 73.8278], panaji: [15.4909, 73.8278],
  delhi: [28.6139, 77.209], 'new delhi': [28.6139, 77.209], noida: [28.5355, 77.391], gurugram: [28.4595, 77.0266],
  gurgaon: [28.4595, 77.0266], bengaluru: [12.9716, 77.5946], bangalore: [12.9716, 77.5946], mysuru: [12.2958, 76.6394],
  mysore: [12.2958, 76.6394], hyderabad: [17.385, 78.4867], chennai: [13.0827, 80.2707], kolkata: [22.5726, 88.3639],
  jaipur: [26.9124, 75.7873], udaipur: [24.5854, 73.7125], agra: [27.1767, 78.0081], ahmedabad: [23.0225, 72.5714],
  surat: [21.1702, 72.8311], indore: [22.7196, 75.8577], lucknow: [26.8467, 80.9462], varanasi: [25.3176, 82.9739],
  amritsar: [31.634, 74.8723], chandigarh: [30.7333, 76.7794], shimla: [31.1048, 77.1734], manali: [32.2432, 77.1892],
  rishikesh: [30.0869, 78.2676], kochi: [9.9312, 76.2673], munnar: [10.0889, 77.0595], ooty: [11.4102, 76.695],
  coimbatore: [11.0168, 76.9558], tirupati: [13.6288, 79.4192], visakhapatnam: [17.6868, 83.2185]
};
const key = s => String(s || '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();

// { lat, lng } of a known Indian city by name, or null.
export const cityCentre = name => { const c = CENTRES[key(name)]; return c ? { lat: c[0], lng: c[1] } : null; };

// A place from /places -> the point to search around: the real centre for a known Indian city,
// otherwise the place's own coordinates (areas, landmarks, other cities).
export const placePoint = p => {
  if (!p) return null;
  const isCity = p.kind === 'city' || p.type === 'city';
  const centre = isCity && (!p.country || p.country === 'India') ? cityCentre(p.name) : null;
  return centre || { lat: p.lat, lng: p.lng };
};
