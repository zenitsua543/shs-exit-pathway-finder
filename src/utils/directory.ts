import {
  COLLEGE_PROGRAMS,
  SHS_STRANDS,
  UNIVERSITY_DIRECTORY,
} from '../data/directory';
import { SHS_CLUSTERS, getClusterById } from '../data/curriculum';
import { INSTITUTIONS } from '../data/institutions';
import { TESDA_PROGRAMS, type TesdaQualification } from '../data/tesda';
import type {
  AppRoute,
  ClusterId,
  CollegeProgram,
  InstitutionProfile,
  InstitutionSector,
  Province,
  ShsStrand,
  StrandId,
  UniversityDirectoryEntry,
  VerificationStatus,
} from '../types/directory';

const VALID_STRAND_IDS = new Set<StrandId>([
  'abm',
  'humss',
  'stem',
  'he',
  'ict',
  'sports',
]);

const VALID_CLUSTER_IDS = new Set<ClusterId>(
  SHS_CLUSTERS.map((cluster) => cluster.id),
);

export function isValidStrandId(value: string): value is StrandId {
  return VALID_STRAND_IDS.has(value as StrandId);
}

export function isValidClusterId(value: string): value is ClusterId {
  return VALID_CLUSTER_IDS.has(value as ClusterId);
}

export function getProgramsByCluster(clusterId: ClusterId): CollegeProgram[] {
  const cluster = getClusterById(clusterId);
  if (!cluster) return [];
  const programMap = new Map(COLLEGE_PROGRAMS.map((p) => [p.id, p]));
  return cluster.alignedProgramIds
    .map((id) => programMap.get(id))
    .filter((p): p is CollegeProgram => Boolean(p));
}

export function getCategoriesByCluster(clusterId: ClusterId): string[] {
  const categories: string[] = [];
  const seen = new Set<string>();
  for (const program of getProgramsByCluster(clusterId)) {
    if (!seen.has(program.category)) {
      seen.add(program.category);
      categories.push(program.category);
    }
  }
  return categories;
}

export function getProgramsByClusterAndCategory(
  clusterId: ClusterId,
  category = '',
  query = '',
): CollegeProgram[] {
  const normalizedQuery = query.trim().toLowerCase();
  return getProgramsByCluster(clusterId).filter((program) => {
    if (category && program.category !== category) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        program.name,
        program.category,
        program.shortDescription,
        program.generalOverview,
        program.availabilitySummary,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function getTesdaByCluster(clusterId: ClusterId): TesdaQualification[] {
  const cluster = getClusterById(clusterId);
  if (!cluster) return [];
  const tesdaMap = new Map(TESDA_PROGRAMS.map((t) => [t.id, t]));
  return cluster.alignedTesdaIds
    .map((id) => tesdaMap.get(id))
    .filter((t): t is TesdaQualification => Boolean(t));
}

export function getAllStrands(): readonly ShsStrand[] {
  return SHS_STRANDS;
}

export function getStrandById(strandId: string): ShsStrand | undefined {
  return SHS_STRANDS.find((strand) => strand.id === strandId);
}

export function getProgramsByStrand(strandId: StrandId): CollegeProgram[] {
  return COLLEGE_PROGRAMS.filter((program) => program.strandId === strandId).sort(
    (a, b) => a.order - b.order,
  );
}

export function getCategoriesByStrand(strandId: StrandId): string[] {
  const categories: string[] = [];
  const seen = new Set<string>();
  for (const program of getProgramsByStrand(strandId)) {
    if (!seen.has(program.category)) {
      seen.add(program.category);
      categories.push(program.category);
    }
  }
  return categories;
}

export function getProgramsByStrandAndCategory(
  strandId: StrandId,
  category = '',
  query = '',
): CollegeProgram[] {
  const normalizedQuery = query.trim().toLowerCase();
  return getProgramsByStrand(strandId).filter((program) => {
    if (category && program.category !== category) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        program.name,
        program.category,
        program.shortDescription,
        program.generalOverview,
        program.availabilitySummary,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function getAllPrograms(): readonly CollegeProgram[] {
  return COLLEGE_PROGRAMS;
}

export function getProgramById(programId: string): CollegeProgram | undefined {
  return COLLEGE_PROGRAMS.find((program) => program.id === programId);
}

export function getRelatedPrograms(
  programId: string,
  limit = 3,
): CollegeProgram[] {
  const current = getProgramById(programId);
  if (!current) return [];
  const sameCategory = COLLEGE_PROGRAMS.filter(
    (p) =>
      p.id !== current.id &&
      p.strandId === current.strandId &&
      p.category === current.category,
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const sameStrand = COLLEGE_PROGRAMS.filter(
    (p) =>
      p.id !== current.id &&
      p.strandId === current.strandId &&
      p.category !== current.category,
  );
  return [...sameCategory, ...sameStrand].slice(0, limit);
}

export function getProgramAvailabilitySummary(program: CollegeProgram): string {
  const counts = getProgramOfferingCounts(program);
  if (counts.total === 0) {
    return 'No institution is currently listed for this course in the directory. Contact nearby schools to confirm availability.';
  }
  const listingWord = counts.total === 1 ? 'listing' : 'listings';
  return `${counts.total} directory ${listingWord} · Bataan: ${counts.bataan} · Pampanga: ${counts.pampanga}. Confirm the current campus offering directly with the school.`;
}

export function getProgramOfferingCounts(program: CollegeProgram): {
  total: number;
  bataan: number;
  pampanga: number;
  bataanPublic: number;
  bataanPrivate: number;
  pampangaPublic: number;
  pampangaPrivate: number;
} {
  let bataan = 0;
  let pampanga = 0;
  let bataanPublic = 0;
  let bataanPrivate = 0;
  let pampangaPublic = 0;
  let pampangaPrivate = 0;

  for (const offering of program.offerings) {
    if (offering.province === 'Bataan') {
      bataan += 1;
      if (offering.sector === 'Public') bataanPublic += 1;
      else if (offering.sector === 'Private') bataanPrivate += 1;
    } else if (offering.province === 'Pampanga') {
      pampanga += 1;
      if (offering.sector === 'Public') pampangaPublic += 1;
      else if (offering.sector === 'Private') pampangaPrivate += 1;
    }
  }
  return {
    total: program.offerings.length,
    bataan,
    pampanga,
    bataanPublic,
    bataanPrivate,
    pampangaPublic,
    pampangaPrivate,
  };
}

export function getAllInstitutions(): InstitutionProfile[] {
  return Object.values(INSTITUTIONS).filter((institution) => {
    const location = institution.location.toLowerCase();
    return (
      institution.verificationStatus !== 'Reported Closed / Unverified' &&
      !location.includes('no verified')
    );
  });
}

export function getInstitutionById(
  institutionId: string,
): InstitutionProfile | undefined {
  return INSTITUTIONS[institutionId];
}

export function getInstitutionProgramCount(institutionId: string): number {
  const seenPrograms = new Set<string>();
  for (const entry of UNIVERSITY_DIRECTORY) {
    if (entry.institutionId === institutionId) {
      seenPrograms.add(entry.programId);
    }
  }
  return seenPrograms.size;
}

export interface InstitutionFilterOptions {
  province?: Province | '';
  sector?: InstitutionSector | '';
  status?: VerificationStatus | '';
  query?: string;
}

export function filterInstitutions(
  options: InstitutionFilterOptions = {},
): InstitutionProfile[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();
  return getAllInstitutions().filter((inst) => {
    if (options.province && inst.province !== options.province) {
      return false;
    }
    if (options.sector && inst.sector !== options.sector) {
      return false;
    }
    if (options.status && inst.verificationStatus !== options.status) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        inst.name,
        inst.province,
        inst.sector,
        inst.location,
        inst.websiteLabel,
        inst.verificationStatus,
        inst.summary ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export interface ResolvedProgramOffering {
  id: string;
  institution: InstitutionProfile;
  province: Province;
  sector: InstitutionSector;
  campusNote?: string;
}

export function getProgramOfferingsGrouped(programId: string): {
  bataan: ResolvedProgramOffering[];
  pampanga: ResolvedProgramOffering[];
} {
  const program = getProgramById(programId);
  if (!program) {
    return { bataan: [], pampanga: [] };
  }

  const bataan: ResolvedProgramOffering[] = [];
  const pampanga: ResolvedProgramOffering[] = [];

  program.offerings.forEach((offering, idx) => {
    const institution: InstitutionProfile = INSTITUTIONS[offering.institutionId] ?? {
      id: offering.institutionId,
      name: offering.institutionId,
      province: offering.province,
      sector: offering.sector,
      location: offering.province,
      websiteUrl: null,
      websiteLabel: '[Official link pending verification]',
      verificationStatus: 'Collected Program Listing',
    };

    const resolved: ResolvedProgramOffering = {
      id: `${program.id}--${offering.institutionId}--${idx}`,
      institution,
      province: offering.province,
      sector: offering.sector,
      campusNote: offering.campusNote,
    };

    if (offering.province === 'Bataan') {
      bataan.push(resolved);
    } else {
      pampanga.push(resolved);
    }
  });

  return { bataan, pampanga };
}

export function getUniversitiesForProgram(
  programId: string,
): UniversityDirectoryEntry[] {
  return UNIVERSITY_DIRECTORY.filter((entry) => entry.programId === programId);
}

export interface UniversityFilterOptions {
  programId?: string;
  strandId?: StrandId | '';
  institutionId?: string;
  province?: Province | '';
  sector?: InstitutionSector | '';
  query?: string;
}

export interface EnrichedUniversityEntry {
  entry: UniversityDirectoryEntry;
  program: CollegeProgram;
  strand: ShsStrand;
}

export function filterUniversityEntries(
  options: UniversityFilterOptions = {},
): EnrichedUniversityEntry[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();

  return UNIVERSITY_DIRECTORY.map((entry) => {
    const program = getProgramById(entry.programId);
    if (!program) {
      return null;
    }
    const strand = getStrandById(program.strandId);
    if (!strand) {
      return null;
    }
    return { entry, program, strand };
  })
    .filter((item): item is EnrichedUniversityEntry => item !== null)
    .filter(({ entry, program, strand }) => {
      if (options.programId && program.id !== options.programId) {
        return false;
      }
      if (options.strandId && program.strandId !== options.strandId) {
        return false;
      }
      if (options.institutionId && entry.institutionId !== options.institutionId) {
        return false;
      }
      if (options.province && entry.province !== options.province) {
        return false;
      }
      if (options.sector && entry.sector !== options.sector) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          entry.universityName,
          entry.province,
          entry.sector,
          entry.location,
          entry.programOfferedLabel,
          entry.universityInfo,
          program.name,
          program.category,
          strand.code,
          strand.name,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
}

export function parseRouteHash(rawHash: string): AppRoute {
  const withoutHash = rawHash.replace(/^#/, '');
  const queryIndex = withoutHash.indexOf('?');
  const pathPart = queryIndex !== -1 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const queryPart = queryIndex !== -1 ? withoutHash.slice(queryIndex + 1) : '';
  const cleaned = pathPart.replace(/^\/+|\/+$/g, '');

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

  if (head === 'programs' && parts[1]) {
    const program = getProgramById(parts[1]);
    if (program) {
      return { view: 'program-detail', programId: program.id };
    }
    return { view: 'strands' };
  }

  if (head === 'universities') {
    if (queryPart) {
      const searchParams = new URLSearchParams(queryPart);
      const programParam = searchParams.get('program') ?? undefined;
      const strandParam = searchParams.get('strand') ?? undefined;
      const institutionParam = searchParams.get('institution') ?? undefined;
      const tabParam = searchParams.get('tab') ?? undefined;
      return {
        view: 'universities',
        programId:
          programParam && getProgramById(programParam)
            ? programParam
            : undefined,
        strandId:
          strandParam && isValidStrandId(strandParam) ? strandParam : undefined,
        institutionId:
          institutionParam && getInstitutionById(institutionParam)
            ? institutionParam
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

  if (head === 'about') {
    return { view: 'about' };
  }

  return { view: 'home' };
}

export function buildRouteHash(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '#/';
    case 'tracks':
      return '#/tracks';
    case 'cluster-programs':
      return `#/tracks/${route.clusterId}`;
    case 'strands':
      return '#/strands';
    case 'strand-programs':
      return `#/strands/${route.strandId}`;
    case 'program-detail':
      return `#/programs/${route.programId}`;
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
      if (route.tab === 'institutions' || route.tab === 'school-detail') {
        params.set('tab', route.tab);
      }
      const query = params.toString();
      return query ? `#/universities?${query}` : '#/universities';
    }
    case 'tesda':
      return route.strandId ? `#/tesda?track=${route.strandId}` : '#/tesda';
    case 'about':
      return '#/about';
  }
}
