import type { Metadata } from 'next';
import { TracksView } from '../../components/RouteViews';

export const metadata: Metadata = {
  title: 'Strengthened SHS Tracks (Academic & TechPro) — SHS Exit',
  description:
    'Explore DepEd Strengthened Senior High School Academic and TechPro elective clusters and aligned college and TESDA pathways.',
};

export default function TracksPage() {
  return <TracksView />;
}
