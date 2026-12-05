'use client';
import { SearchBox } from '@/components/views/Home';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useLocation } from '@/components/useLocation';
import { CityCard, Topbar, Tabs, Skeletons } from '@/components/ui';
export default function CityList({ kind }) {
  const { ready } = useLocation();
  const [list, setList] = useState(null);
  useEffect(() => { if (ready) (kind === 'getaways' ? api.getaways() : api.destinations()).then(setList).catch(() => setList([])); }, [ready, kind]);
  return (<>
    <Topbar title={kind === 'getaways' ? 'Weekend getaways' : 'Popular destinations'} sub={kind === 'getaways' ? 'Easy drives from where you are' : 'Top destinations in India'} back="/" />
    <div style={{ padding: '10px 12px 0' }}><SearchBox compact /></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12, padding: 16 }}>{list ? list.map(c => <CityCard key={c.name} c={c} wide />) : <Skeletons n={4} w="auto" h={190} r={18} />}</div>
    <Tabs /></>);
}
