import type { AppRoute, ClusterId, StrandId } from '../types/directory';

export const VALID_STRAND_IDS = new Set<StrandId>([
  'abm',
  'humss',
  'stem',
  'gas',
  'he',
  'ict',
  'afa',
  'ia',
  'sports',
  'arts-design',
]);

export const VALID_CLUSTER_IDS = new Set<ClusterId>([
  'arts-social-sciences-humanities',
  'business-entrepreneurship',
  'stem',
  'sports-health-wellness',
  'field-experience',
  'aesthetic-wellness-human-care',
  'agri-fishery-business-food-innovation',
  'artisanry-creative-enterprise',
  'automotive-small-engine-technologies',
  'construction-building-technologies',
  'creative-arts-design-technologies',
  'hospitality-tourism',
  'ict-support-computer-programming-technologies',
  'industrial-technologies',
  'maritime',
]);

export function isValidStrandId(value: string): value is StrandId {
  return VALID_STRAND_IDS.has(value as StrandId);
}

export function isValidClusterId(value: string): value is ClusterId {
  return VALID_CLUSTER_IDS.has(value as ClusterId);
}

const VALID_PROGRAM_OR_INSTITUTION_SEGMENT = /^[a-z0-9-]+$/i;

function parseRouteSegmentsLightweight(
  cleanedPath: string,
  queryPart: string,
): AppRoute {
  const cleaned = cleanedPath.replace(/^\/+|\/+$/g, '');

  if (!cleaned) {
    return { view: 'home' };
  }

  const parts = cleaned.split('/');
  const head = parts[0];

  if (head === 'tracks') {
    if (parts[1] && isValidClusterId(parts[1])) {
      return { view: 'cluster-programs', clusterId: parts[1] };
    }
    return { view: 'tracks' };
  }

  if (head === 'strands') {
    if (parts[1] && isValidStrandId(parts[1])) {
      return { view: 'strand-programs', strandId: parts[1] };
    }
    return { view: 'strands' };
  }

  if (head === 'programs' && parts[1] && VALID_PROGRAM_OR_INSTITUTION_SEGMENT.test(parts[1])) {
    return { view: 'program-detail', programId: parts[1] };
  }

  if (head === 'universities') {
    if (queryPart) {
      const searchParams = new URLSearchParams(queryPart);
      const programParam = searchParams.get('program') ?? undefined;
      const strandParam = searchParams.get('strand') ?? undefined;
      const institutionParam = searchParams.get('institution') ?? undefined;
      const branchParam = searchParams.get('branch') ?? undefined;
      const tabParam = searchParams.get('tab') ?? undefined;
      return {
        view: 'universities',
        programId:
          programParam && VALID_PROGRAM_OR_INSTITUTION_SEGMENT.test(programParam)
            ? programParam
            : undefined,
        strandId:
          strandParam && isValidStrandId(strandParam) ? strandParam : undefined,
        institutionId:
          institutionParam && VALID_PROGRAM_OR_INSTITUTION_SEGMENT.test(institutionParam)
            ? institutionParam
            : undefined,
        branchId:
          branchParam && VALID_PROGRAM_OR_INSTITUTION_SEGMENT.test(branchParam)
            ? branchParam
            : undefined,
        tab:
          tabParam === 'institutions' ||
          tabParam === 'offerings' ||
          tabParam === 'school-detail'
            ? tabParam
            : undefined,
      };
    }
    return { view: 'universities' };
  }

  if (head === 'tesda') {
    if (queryPart) {
      const searchParams = new URLSearchParams(queryPart);
      const trackParam = searchParams.get('track') ?? undefined;
      return {
        view: 'tesda',
        strandId:
          trackParam && isValidStrandId(trackParam) ? trackParam : undefined,
      };
    }
    return { view: 'tesda' };
  }

  if (head === 'work-business') {
    if (queryPart) {
      const searchParams = new URLSearchParams(queryPart);
      const exitParam = searchParams.get('exit') ?? undefined;
      const trackParam = searchParams.get('track') ?? undefined;
      return {
        view: 'work-business',
        exitType:
          exitParam === 'employment' || exitParam === 'entrepreneurship'
            ? exitParam
            : undefined,
        strandId:
          trackParam && isValidStrandId(trackParam) ? trackParam : undefined,
      };
    }
    return { view: 'work-business' };
  }

  if (head === 'about') {
    return { view: 'about' };
  }

  return { view: 'home' };
}

export function parseRouteHash(rawHash: string): AppRoute {
  const withoutHash = rawHash.replace(/^#/, '');
  const queryIndex = withoutHash.indexOf('?');
  const pathPart = queryIndex !== -1 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const queryPart = queryIndex !== -1 ? withoutHash.slice(queryIndex + 1) : '';
  return parseRouteSegmentsLightweight(pathPart, queryPart);
}

export function parseRoutePath(pathname: string, search = ''): AppRoute {
  const queryPart = search.startsWith('?') ? search.slice(1) : search;
  return parseRouteSegmentsLightweight(pathname, queryPart);
}

export function buildRoutePath(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '/';
    case 'tracks':
      return '/tracks';
    case 'cluster-programs':
      return `/tracks/${route.clusterId}`;
    case 'strands':
      return '/strands';
    case 'strand-programs':
      return `/strands/${route.strandId}`;
    case 'program-detail':
      return `/programs/${route.programId}`;
    case 'universities': {
      const params = new URLSearchParams();
      if (route.programId) {
        params.set('program', route.programId);
      }
      if (route.strandId) {
        params.set('strand', route.strandId);
      }
      if (route.institutionId) {
        params.set('institution', route.institutionId);
      }
      if (route.branchId) {
        params.set('branch', route.branchId);
      }
      if (route.tab === 'institutions' || route.tab === 'school-detail') {
        params.set('tab', route.tab);
      }
      const query = params.toString();
      return query ? `/universities?${query}` : '/universities';
    }
    case 'tesda':
      return route.strandId ? `/tesda?track=${route.strandId}` : '/tesda';
    case 'work-business': {
      const params = new URLSearchParams();
      if (route.exitType) {
        params.set('exit', route.exitType);
      }
      if (route.strandId) {
        params.set('track', route.strandId);
      }
      const query = params.toString();
      return query ? `/work-business?${query}` : '/work-business';
    }
    case 'about':
      return '/about';
  }
}

export function buildRouteHash(route: AppRoute): string {
  return `#${buildRoutePath(route)}`;
}
