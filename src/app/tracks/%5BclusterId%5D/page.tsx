import type { Metadata } from 'next';
import { ClusterView } from '../../../components/RouteViews';
import { SHS_CLUSTERS, getClusterById } from '../../../data/curriculum';
import type { ClusterId } from '../../../types/directory';
import { isValidClusterId } from '../../../utils/directory';

export function generateStaticParams() {
  return SHS_CLUSTERS.map((cluster) => ({ clusterId: cluster.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ clusterId: string }>;
}): Promise<Metadata> {
  const { clusterId } = await params;
  const cluster = isValidClusterId(clusterId)
    ? getClusterById(clusterId)
    : undefined;
  return {
    title: cluster
      ? `${cluster.name} — SHS Exit`
      : 'Elective Cluster Directory — SHS Exit',
    description: cluster
      ? cluster.summary
      : 'Explore aligned college degree programs and TESDA qualifications for this Strengthened SHS elective cluster.',
  };
}

export default async function ClusterPage({
  params,
}: {
  params: Promise<{ clusterId: string }>;
}) {
  const { clusterId } = await params;
  return <ClusterView clusterId={clusterId as ClusterId} />;
}
