import CityList from '@/components/views/CityList';
export const metadata = { title: 'Weekend Getaways Near You', description: 'Last minute weekend getaways within an easy drive, with live prices.' };
export default function Page() { return <CityList kind="getaways" />; }
