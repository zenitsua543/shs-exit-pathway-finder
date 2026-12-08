import type { Metadata } from 'next';
import { AboutView } from '../../components/RouteViews';

export const metadata: Metadata = {
  title: 'About Project, Credits & Sources — SHS Exit | MMDBCSI',
  description:
    'About the MMDBCSI Grade 12 research portal, research credits, data verification sources, QR poster, and public portal export.',
};

export default function AboutPage() {
  return <AboutView />;
}
