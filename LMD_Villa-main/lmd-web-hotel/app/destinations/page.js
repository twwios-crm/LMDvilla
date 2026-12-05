import CityList from '@/components/views/CityList';
export const metadata = { title: 'Popular Destinations Worldwide', description: 'Top destinations around the world with live last minute stay deals.' };
export default function Page() { return <CityList kind="destinations" />; }
