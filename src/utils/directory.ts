import {
  COLLEGE_PROGRAMS,
  SHS_STRANDS,
  UNIVERSITY_DIRECTORY,
} from '../data/directory';
import { SHS_CLUSTERS, getClusterById } from '../data/curriculum';
import { INSTITUTIONS, resolveInstitutionRef } from '../data/institutions';
import { TESDA_PROGRAMS, type TesdaQualification } from '../data/tesda';
import type {
  AppRoute,
  CampusBranch,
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
  'gas',
  'he',
  'ict',
  'afa',
  'ia',
  'sports',
  'arts-design',
]);

/**
 * Maps additional legacy SHS strands/tracks (GAS, Arts & Design, TVL-AFA, TVL-IA)
 * onto the 106 unique CollegeProgram records so totals stay deduplicated while
 * every old-curriculum pathway opens a complete, accurate course directory.
 */
const SECONDARY_STRAND_PROGRAM_MAP: Partial<Record<StrandId, ReadonlySet<string>>> = {
  gas: new Set([
    'humss-beed',
    'humss-bsed',
    'humss-bachelor-early-childhood-education',
    'humss-psychology',
    'humss-communication',
    'humss-public-administration',
    'humss-social-work',
    'humss-political-science',
    'abm-bs-business-administration',
    'abm-bs-entrepreneurship',
    'abm-bs-office-administration',
    'abm-bs-tourism-management',
    'ict-bsit',
    'stem-bs-environmental-science',
    'humss-economics',
    'humss-ba-english-language-studies',
  ]),
  'arts-design': new Set([
    'stem-bs-architecture',
    'ict-ba-bfa-multimedia-arts',
    'ict-bsemc',
    'stem-bs-entertainment-media-computing',
    'stem-bs-animation-interactive-tech',
    'humss-creative-writing',
    'humss-communication',
    'humss-literature',
    'humss-journalism',
    'he-bs-culinary-arts',
  ]),
  afa: new Set([
    'stem-bs-agriculture',
    'stem-bs-animal-science',
    'stem-bs-fisheries',
    'stem-bs-veterinary-medicine',
    'stem-bs-agricultural-biosystems-engineering',
    'stem-bs-crop-science',
    'stem-bs-agroforestry',
    'stem-bs-forestry',
    'stem-bs-environmental-science',
    'stem-bs-food-technology',
    'he-bs-food-technology',
    'abm-bs-agricultural-economics',
    'abm-bs-agricultural-business',
  ]),
  ia: new Set([
    'stem-bs-electrical-engineering',
    'stem-bs-mechanical-engineering',
    'stem-bs-civil-engineering',
    'stem-bs-ece',
    'stem-bs-computer-engineering',
    'stem-bs-industrial-engineering',
    'stem-bs-marine-engineering',
    'stem-bs-marine-engineering-electrotechnology',
    'stem-associate-aircraft-maintenance-technology',
    'stem-associate-aviation-electronics-technology',
    'stem-bs-aircraft-maintenance-technology',
    'stem-bs-aviation-electronics-technology',
    'he-btled',
  ]),
};

export function programMatchesStrand(
  program: CollegeProgram,
  strandId: StrandId,
): boolean {
  if (program.strandId === strandId) {
    return true;
  }
  return Boolean(SECONDARY_STRAND_PROGRAM_MAP[strandId]?.has(program.id));
}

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

const CLUSTER_SHORT_NAMES: Record<ClusterId, { en: string; fil: string }> = {
  'arts-social-sciences-humanities': {
    en: 'Arts & Humanities',
    fil: 'Sining at Humanidades',
  },
  'business-entrepreneurship': {
    en: 'Business & Entrep',
    fil: 'Negosyo',
  },
  stem: { en: 'STEM', fil: 'STEM' },
  'sports-health-wellness': {
    en: 'Sports & Wellness',
    fil: 'Palakasan at Kalusugan',
  },
  'field-experience': {
    en: 'Field Experience',
    fil: 'Field Experience',
  },
  'aesthetic-wellness-human-care': {
    en: 'Wellness & Care',
    fil: 'Wellness at Care',
  },
  'agri-fishery-business-food-innovation': {
    en: 'Agri & Food',
    fil: 'Agri at Pagkain',
  },
  'artisanry-creative-enterprise': {
    en: 'Artisanry & Craft',
    fil: 'Artisanry',
  },
  'automotive-small-engine-technologies': {
    en: 'Automotive Tech',
    fil: 'Automotive',
  },
  'construction-building-technologies': {
    en: 'Construction Tech',
    fil: 'Konstruksyon',
  },
  'creative-arts-design-technologies': {
    en: 'Creative & Design',
    fil: 'Malikhaing Disenyo',
  },
  'hospitality-tourism': {
    en: 'Hospitality & Tourism',
    fil: 'Ospitalidad at Turismo',
  },
  'ict-support-computer-programming-technologies': {
    en: 'ICT & Programming',
    fil: 'ICT at Programming',
  },
  'industrial-technologies': {
    en: 'Industrial Tech',
    fil: 'Industriya',
  },
  maritime: {
    en: 'Maritime',
    fil: 'Maritime',
  },
};

const CATEGORY_SHORT_LABELS: Record<string, string> = {
  'Accountancy and Finance': 'Accountancy',
  'Allied Health and Medical Sciences': 'Allied Health',
  'Behavioral and Social Sciences': 'Social Sciences',
  'Business, Trade, and Management': 'Business & Mgmt',
  'Communication and Social Sciences': 'Comm & Society',
  'Communication, Arts, and Humanities': 'Comm & Arts',
  'Computing and Interactive Technology': 'Computing & IT',
  'Computing, Data, and Interactive Media': 'Computing & Data',
  'Education and Criminology': 'Education & Crim',
  'Engineering, Maritime, and Architecture': 'Engineering & Arch',
  'Home Economics and Livelihood Education': 'Home Economics',
  'Hospitality and Tourism': 'Hospitality',
  'Hospitality, Culinary, and Tourism': 'Hospitality & Culinary',
  'Mathematics, Statistics, and Education': 'Math & Education',
  'Physical Education, Sports, and Rehabilitation': 'PE & Rehab',
  'Political, Legal, and Public Service': 'Political & Legal',
  'Science and Natural Sciences': 'Natural Sciences',
  'Sports, Health, and Physical Education': 'Sports & Health',
};

export function getClusterShortName(
  clusterId: ClusterId,
  lang: 'en' | 'fil' = 'en',
): string {
  const entry = CLUSTER_SHORT_NAMES[clusterId];
  if (entry) {
    return entry[lang];
  }
  const cluster = getClusterById(clusterId);
  return (lang === 'fil' ? cluster?.nameFil : cluster?.name) ?? clusterId;
}

export function getCategoryShortLabel(category: string): string {
  return CATEGORY_SHORT_LABELS[category] ?? category;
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
  return COLLEGE_PROGRAMS.filter((program) =>
    programMatchesStrand(program, strandId),
  ).sort((a, b) => a.order - b.order);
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

export type StrandFamily = 'academic' | 'tvl' | 'specialized';

export function getStrandFamily(strandId: StrandId): StrandFamily {
  if (strandId === 'he' || strandId === 'ict' || strandId === 'afa' || strandId === 'ia') {
    return 'tvl';
  }
  if (strandId === 'sports' || strandId === 'arts-design') {
    return 'specialized';
  }
  return 'academic';
}

export function filterStrandsByFamily(
  family: 'all' | StrandFamily,
): readonly ShsStrand[] {
  if (family === 'all') {
    return SHS_STRANDS;
  }
  return SHS_STRANDS.filter((strand) => getStrandFamily(strand.id) === family);
}

export function getStrandSummaryStats(strandId: StrandId): {
  courseCount: number;
  tesdaCount: number;
  topCategories: string[];
} {
  const courseCount = getProgramsByStrand(strandId).length;
  const tesdaCount = TESDA_PROGRAMS.filter((prog) =>
    prog.alignedTracks.includes(strandId),
  ).length;
  const topCategories = getCategoriesByStrand(strandId).slice(0, 3);
  return { courseCount, tesdaCount, topCategories };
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
  return resolveInstitutionRef(institutionId).institution;
}

export function getInstitutionBranches(
  institution: InstitutionProfile,
): readonly CampusBranch[] {
  return institution.campuses ?? [];
}

export function getDefaultBranch(
  institution: InstitutionProfile,
  preferredBranchId?: string,
): CampusBranch | undefined {
  const campuses = institution.campuses;
  if (!campuses || campuses.length === 0) return undefined;
  if (preferredBranchId) {
    const exact = campuses.find((c) => c.id === preferredBranchId);
    if (exact) return exact;
  }
  return campuses.find((c) => c.isMain) ?? campuses[0];
}

export function resolveInstitutionAndBranch(
  institutionId: string,
  branchId?: string,
): { institution?: InstitutionProfile; branch?: CampusBranch } {
  return resolveInstitutionRef(institutionId, branchId);
}

export function formatBranchAvailabilityLabel(
  institution: InstitutionProfile,
  branchIds?: readonly string[],
  needsCampusConfirmation?: boolean,
): string {
  const campuses = institution.campuses;
  if (!campuses || campuses.length <= 1 || !branchIds || branchIds.length === 0) {
    return needsCampusConfirmation
      ? 'Confirm exact branch availability directly with campus'
      : '';
  }
  const names = branchIds
    .map((id) => campuses.find((c) => c.id === id)?.shortName)
    .filter((name): name is string => Boolean(name));
  if (names.length === 0) {
    return needsCampusConfirmation
      ? 'Confirm exact branch availability directly with campus'
      : '';
  }
  const confirmedPart = `Confirmed: ${names.join(', ')}`;
  if (!needsCampusConfirmation) {
    return confirmedPart;
  }
  return `${confirmedPart} · Confirm other branches directly with campus`;
}

export function getInstitutionProgramCount(institutionId: string): number {
  const resolvedId =
    resolveInstitutionRef(institutionId).institution?.id ?? institutionId;
  const seenPrograms = new Set<string>();
  for (const entry of UNIVERSITY_DIRECTORY) {
    if (entry.institutionId === resolvedId) {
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
    const campuses = inst.campuses ?? [];
    if (
      options.province &&
      inst.province !== options.province &&
      !campuses.some((c) => c.province === options.province)
    ) {
      return false;
    }
    if (options.sector && inst.sector !== options.sector) {
      return false;
    }
    if (
      options.status &&
      inst.verificationStatus !== options.status &&
      !campuses.some((c) => c.verificationStatus === options.status)
    ) {
      return false;
    }
    if (normalizedQuery) {
      const branchHaystack = campuses
        .map((c) => `${c.name} ${c.shortName} ${c.province} ${c.location} ${c.summary ?? ''}`)
        .join(' ');
      const haystack = [
        inst.name,
        inst.province,
        inst.sector,
        inst.location,
        inst.websiteLabel,
        inst.verificationStatus,
        inst.summary ?? '',
        branchHaystack,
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
  branchIds?: readonly string[];
  branches: CampusBranch[];
  needsCampusConfirmation?: boolean;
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
    const institution: InstitutionProfile = resolveInstitutionRef(
      offering.institutionId,
    ).institution ?? {
      id: offering.institutionId,
      name: offering.institutionId,
      province: offering.province,
      sector: offering.sector,
      location: offering.province,
      websiteUrl: null,
      websiteLabel: '[Official link pending verification]',
      verificationStatus: 'Collected Program Listing',
    };

    const branches =
      institution.campuses && offering.branchIds
        ? offering.branchIds
            .map((bid) => institution.campuses?.find((c) => c.id === bid))
            .filter((b): b is CampusBranch => Boolean(b))
        : [];

    const resolved: ResolvedProgramOffering = {
      id: `${program.id}--${offering.institutionId}--${idx}`,
      institution,
      province: offering.province,
      sector: offering.sector,
      campusNote: offering.campusNote,
      branchIds: offering.branchIds,
      branches,
      needsCampusConfirmation: offering.needsCampusConfirmation,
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

  const normalizedInstitutionFilter = options.institutionId
    ? resolveInstitutionRef(options.institutionId).institution?.id ?? options.institutionId
    : undefined;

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
      if (options.strandId && !programMatchesStrand(program, options.strandId)) {
        return false;
      }
      if (normalizedInstitutionFilter && entry.institutionId !== normalizedInstitutionFilter) {
        return false;
      }
      if (options.province && entry.province !== options.province) {
        return false;
      }
      if (options.sector && entry.sector !== options.sector) {
        return false;
      }
      if (normalizedQuery) {
        const inst = INSTITUTIONS[entry.institutionId];
        const branchHaystack = inst?.campuses
          ? inst.campuses
              .map((c) => `${c.name} ${c.shortName} ${c.location}`)
              .join(' ')
          : '';
        const haystack = [
          entry.universityName,
          entry.province,
          entry.sector,
          entry.location,
          entry.programOfferedLabel,
          entry.universityInfo,
          branchHaystack,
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

function parseRouteSegmentsAndQuery(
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
      const branchParam = searchParams.get('branch') ?? undefined;
      const tabParam = searchParams.get('tab') ?? undefined;
      const resolvedRef = institutionParam
        ? resolveInstitutionRef(institutionParam, branchParam)
        : {};
      return {
        view: 'universities',
        programId:
          programParam && getProgramById(programParam)
            ? programParam
            : undefined,
        strandId:
          strandParam && isValidStrandId(strandParam) ? strandParam : undefined,
        institutionId: resolvedRef.institution?.id,
        branchId: resolvedRef.branch?.id,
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
  return parseRouteSegmentsAndQuery(pathPart, queryPart);
}

export function parseRoutePath(pathname: string, search = ''): AppRoute {
  const queryPart = search.startsWith('?') ? search.slice(1) : search;
  return parseRouteSegmentsAndQuery(pathname, queryPart);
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
