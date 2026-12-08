import type { Metadata } from 'next';
import { WorkBusinessView } from '../../components/RouteViews';

export const metadata: Metadata = {
  title: 'Work & Business Pathways (DOLE, DTI, DOST) — SHS Exit',
  description:
    'Explore direct employment opportunities around AFAB and Clark plus DTI, DOLE, and DOST youth entrepreneurship programs.',
};

export default function WorkBusinessPage() {
  return <WorkBusinessView />;
}
