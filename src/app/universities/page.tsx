import type { Metadata } from 'next';
import { UniversitiesView } from '../../components/RouteViews';

export const metadata: Metadata = {
  title: 'Bataan & Pampanga Schools & Tuition Directory — SHS Exit',
  description:
    'Search Bataan and Pampanga colleges, universities, campus branches, tuition estimates, scholarships, and verified admissions links.',
};

export default function UniversitiesPage() {
  return <UniversitiesView />;
}
