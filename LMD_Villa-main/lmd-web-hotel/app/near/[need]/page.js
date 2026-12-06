import Near from '@/components/views/Near';
const T = {
  station: 'Hotels Near Railway Station', airport: 'Hotels Near Airport', metro: 'Hotels Near Metro Station', hospital: 'Hotels Near Hospital', landmark: 'Hotels Near Landmarks',
  'couple-friendly': 'Couple Friendly Hotels Near Me', 'pet-friendly': 'Pet Friendly Hotels Near Me', pool: 'Hotels With Pool Near Me', hourly: 'Hourly Hotels Near Me',
  '5-star': '5-Star Hotels Near Me', family: 'Family Hotels Near Me', villas: 'Villas Near Me', 'best-price': 'Best Hotel Deals Near Me'
};
export function generateStaticParams() { return Object.keys(T).map(need => ({ need })); }
export function generateMetadata({ params }) {
  const t = T[params.need] || 'Hotels Near Me';
  const description = params.need === 'best-price'
    ? 'Best hotel deals near me tonight: cheap rooms near you, lowest live prices first, across India. Check-in guaranteed, support 24x7.'
    : `${t}: live last minute deals around you, across India. True last minute prices, check-in guaranteed, support 24x7.`;
  return { title: `${t} Tonight`, description, alternates: { canonical: `/near/${params.need}` } };
}
export default function Page({ params }) { return <Near need={params.need} />; }
