import { SHS_CLUSTERS } from '../data/curriculum';
import { INSTITUTIONS } from '../data/institutions';
import type { AppRoute } from '../types/directory';
import { getProgramById, getStrandById } from './directory';

export interface RecentlyViewedItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'course' | 'school' | 'cluster' | 'strand';
  route: AppRoute;
  viewedAt: number;
}

const RECENT_STORAGE_KEY = 'shs_exit_mmdbcsi_recent_v1';
const BASE_TITLE = 'SHS Exit — College Pathways & University Directory | MMDBCSI';

export function getPageTitle(route: AppRoute, lang: 'en' | 'fil' = 'en'): string {
  const fil = lang === 'fil';
  switch (route.view) {
    case 'home':
      return BASE_TITLE;
    case 'tracks':
      return fil
        ? 'Mga Strengthened SHS Track (Academic & TechPro) — SHS Exit'
        : 'Strengthened SHS Tracks (Academic & TechPro) — SHS Exit';
    case 'cluster-programs': {
      const cluster = SHS_CLUSTERS.find((c) => c.id === route.clusterId);
      return cluster
        ? `${cluster.name} — SHS Exit`
        : 'Elective Cluster Directory — SHS Exit';
    }
    case 'strands':
      return fil
        ? 'Mga Nakaraang SHS Strand Pathways — SHS Exit'
        : 'Previous SHS Pathways (10 Classic Strands) — SHS Exit';
    case 'strand-programs': {
      const strand = getStrandById(route.strandId);
      return strand
        ? `${strand.code} College Courses — SHS Exit`
        : `${route.strandId.toUpperCase()} Courses — SHS Exit`;
    }
    case 'program-detail': {
      const program = getProgramById(route.programId);
      return program ? `${program.name} — SHS Exit` : 'Course Details — SHS Exit';
    }
    case 'universities': {
      if (route.institutionId) {
        const inst = INSTITUTIONS[route.institutionId];
        if (inst) {
          return `${inst.name} — SHS Exit`;
        }
      }
      return fil
        ? 'Direktoryo ng mga Paaralan sa Bataan at Pampanga — SHS Exit'
        : 'Bataan & Pampanga Schools & Tuition Directory — SHS Exit';
    }
    case 'tesda':
      return fil
        ? 'TESDA NC II / III at Training Centers — SHS Exit'
        : 'TESDA NC II / III & Training Centers — SHS Exit';
    case 'work-business':
      return fil
        ? 'Trabaho at Negosyo Pathways (DOLE, DTI, DOST) — SHS Exit'
        : 'Work & Business Pathways (DOLE, DTI, DOST) — SHS Exit';
    case 'about':
      return fil
        ? 'Tungkol sa Proyekto at Mga Pinagkunan — SHS Exit | MMDBCSI'
        : 'About Project, Credits & Sources — SHS Exit | MMDBCSI';
  }
}

export function buildRecentlyViewedItem(
  route: AppRoute,
  now = Date.now(),
): RecentlyViewedItem | null {
  switch (route.view) {
    case 'program-detail': {
      const program = getProgramById(route.programId);
      if (!program) return null;
      return {
        id: `course:${program.id}`,
        title: program.name,
        subtitle: `${program.strandId.toUpperCase()} · ${program.category}`,
        kind: 'course',
        route,
        viewedAt: now,
      };
    }
    case 'universities': {
      if (!route.institutionId) return null;
      const inst = INSTITUTIONS[route.institutionId];
      if (!inst) return null;
      return {
        id: `school:${inst.id}`,
        title: inst.name,
        subtitle: `${inst.province} · ${inst.sector}`,
        kind: 'school',
        route,
        viewedAt: now,
      };
    }
    case 'cluster-programs': {
      const cluster = SHS_CLUSTERS.find((c) => c.id === route.clusterId);
      if (!cluster) return null;
      return {
        id: `cluster:${cluster.id}`,
        title: cluster.name,
        subtitle: `${cluster.trackId === 'academic' ? 'Academic Track' : 'TechPro Track'} · ${cluster.alignedProgramIds.length} courses`,
        kind: 'cluster',
        route,
        viewedAt: now,
      };
    }
    case 'strand-programs': {
      const strand = getStrandById(route.strandId);
      if (!strand) return null;
      return {
        id: `strand:${strand.id}`,
        title: `${strand.code} Courses`,
        subtitle: strand.name,
        kind: 'strand',
        route,
        viewedAt: now,
      };
    }
    default:
      return null;
  }
}

export function mergeRecentlyViewed(
  current: readonly RecentlyViewedItem[],
  incoming: RecentlyViewedItem,
  maxItems = 5,
): RecentlyViewedItem[] {
  const filtered = current.filter((item) => item.id !== incoming.id);
  return [incoming, ...filtered].slice(0, maxItems);
}

export function loadRecentlyViewed(): RecentlyViewedItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentlyViewedItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.subtitle === 'string' &&
        typeof item.route === 'object',
    );
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(route: AppRoute): RecentlyViewedItem[] {
  const item = buildRecentlyViewedItem(route);
  const current = loadRecentlyViewed();
  if (!item) return current;
  const next = mergeRecentlyViewed(current, item);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function clearRecentlyViewed(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECENT_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
