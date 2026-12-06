import CityList from '@/components/views/CityList';
export const metadata = { title: 'Popular Destinations in India', description: 'Top destinations across India with live last minute stay deals.' };
export default function Page() { return <CityList kind="destinations" />; }
