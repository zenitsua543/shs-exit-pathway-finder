import type { Metadata } from 'next';
import { StrandsView } from '../../components/RouteViews';

export const metadata: Metadata = {
  title: 'Previous SHS Pathways (10 Classic Strands) — SHS Exit',
  description:
    'Browse ABM, HUMSS, STEM, GAS, TVL-HE, TVL-ICT, AFA, IA, Sports, and Arts & Design strand pathways.',
};

export default function StrandsPage() {
  return <StrandsView />;
}
