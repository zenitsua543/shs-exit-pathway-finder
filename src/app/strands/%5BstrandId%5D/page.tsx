import type { Metadata } from 'next';
import { StrandProgramsView } from '../../../components/RouteViews';
import type { StrandId } from '../../../types/directory';
import { getAllStrands, getStrandById } from '../../../utils/directory';

export function generateStaticParams() {
  return getAllStrands().map((strand) => ({ strandId: strand.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ strandId: string }>;
}): Promise<Metadata> {
  const { strandId } = await params;
  const strand = getStrandById(strandId);
  return {
    title: strand
      ? `${strand.code} College Courses — SHS Exit`
      : `${strandId.toUpperCase()} Courses — SHS Exit`,
    description: strand
      ? strand.summary
      : 'Explore aligned college courses and career pathways for this Senior High School strand.',
  };
}

export default async function StrandProgramsPage({
  params,
}: {
  params: Promise<{ strandId: string }>;
}) {
  const { strandId } = await params;
  return <StrandProgramsView strandId={strandId as StrandId} />;
}
