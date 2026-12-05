import { Idea } from '@/components/views/Community';
const IDEA_KINDS = { short: 'Weekend nearby', next: 'Next weekend', long: 'Long weekend', couple: 'Couple getaways', solo: 'Solo trips', family: 'Family trips', spiritual: 'Spiritual getaways' };
const DESC = { short: 'Weekend getaways near you with live last minute stays.', next: 'Plan next weekend: nearby escapes with live last minute stays.', long: 'Long weekend trip ideas with live last minute hotel deals.', couple: 'Couple getaways and romantic stays, last minute deals.', solo: 'Solo trip ideas with safe, well-rated last minute stays.', family: 'Family trips with family-friendly last minute stays.', spiritual: 'Spiritual getaways: temple towns and pilgrim stays, last minute deals.' };
export function generateStaticParams() { return Object.keys(IDEA_KINDS).map(kind => ({ kind })); }
export function generateMetadata({ params }) {
  const t = IDEA_KINDS[params.kind] || 'Trip ideas';
  return { title: `${t} — trip ideas and last minute stays`, description: DESC[params.kind] || DESC.short, alternates: { canonical: `/idea/${params.kind}` } };
}
export default function Page({ params }) { return <Idea kind={params.kind} />; }
