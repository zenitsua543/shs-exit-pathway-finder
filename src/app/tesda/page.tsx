import type { Metadata } from 'next';
import { TesdaView } from '../../components/RouteViews';

export const metadata: Metadata = {
  title: 'TESDA NC II / III & Training Centers — SHS Exit',
  description:
    'Explore TESDA National Certificate II & III programs, scholarship options, and Bataan and Pampanga training centers.',
};

export default function TesdaPage() {
  return <TesdaView />;
}
