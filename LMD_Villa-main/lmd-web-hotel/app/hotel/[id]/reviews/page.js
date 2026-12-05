import { notFound } from 'next/navigation';
import { serverGet, serverLoad } from '@/lib/server';
import HotelLoader from '@/components/HotelLoader';
import { Reviews } from '@/components/views/HotelSub';
export async function generateMetadata({ params }) { const h = await serverGet(`/hotels/${params.id}`); return { title: h ? `Reviews · ${h.name}` : 'Reviews' , robots: { index: false } }; }
export default async function Page({ params }) { const r = await serverLoad(`/hotels/${params.id}`); if (r.status === 404) notFound(); if (!r.data) return <HotelLoader id={params.id} view="reviews" />; const h = r.data; return <Reviews h={h} />; }
