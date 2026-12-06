import SocialTrip from '@/components/views/SocialTrip';
export default async function Page({params}){const {id}=await params;return <SocialTrip id={id}/>}
