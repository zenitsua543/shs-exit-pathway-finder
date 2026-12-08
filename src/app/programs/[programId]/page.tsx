import type { Metadata } from 'next';
import { ProgramDetailView } from '../../../components/RouteViews';
import { COLLEGE_PROGRAMS } from '../../../data/directory';
import { getProgramById } from '../../../utils/directory';

export function generateStaticParams() {
  return COLLEGE_PROGRAMS.map((program) => ({ programId: program.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ programId: string }>;
}): Promise<Metadata> {
  const { programId } = await params;
  const program = getProgramById(programId);
  return {
    title: program ? `${program.name} — SHS Exit` : 'Course Details — SHS Exit',
    description: program
      ? program.shortDescription || program.generalOverview
      : 'Review curriculum alignment, Bataan and Pampanga university offerings, tuition details, and board exam context.',
  };
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ programId: string }>;
}) {
  const { programId } = await params;
  return <ProgramDetailView programId={programId} />;
}
