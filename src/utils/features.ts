import { COLLEGE_PROGRAMS, SHS_STRANDS } from '../data/directory';
import { getProgramAvailabilitySummary } from './directory';
import { INSTITUTIONS } from '../data/institutions';
import {
  TESDA_CENTERS,
  TESDA_PROGRAMS,
  type TesdaCenter,
  type TesdaQualification,
} from '../data/tesda';
import { WORK_AND_BUSINESS_OPPORTUNITIES } from '../data/workAndBusiness';
import type {
  AppRoute,
  CollegeProgram,
  InstitutionProfile,
  StrandId,
  WorkBusinessOpportunity,
} from '../types/directory';

const STRAND_ORDER: Record<StrandId, number> = {
  abm: 0,
  humss: 1,
  stem: 2,
  gas: 3,
  he: 4,
  ict: 5,
  afa: 6,
  ia: 7,
  sports: 8,
  'arts-design': 9,
};

export function getRouteDepth(route: AppRoute): number {
  switch (route.view) {
    case 'home':
      return 0;
    case 'tracks':
    case 'strands':
      return 1;
    case 'cluster-programs':
    case 'strand-programs':
      return 2;
    case 'program-detail':
      return 3;
    case 'universities':
      return 4;
    case 'tesda':
      return 4;
    case 'work-business':
      return 4;
    case 'about':
      return 4;
  }
}

export function getSlideDirection(prev: AppRoute, next: AppRoute): 1 | -1 {
  const prevDepth = getRouteDepth(prev);
  const nextDepth = getRouteDepth(next);
  if (nextDepth !== prevDepth) {
    return nextDepth > prevDepth ? 1 : -1;
  }
  if (prev.view === 'strand-programs' && next.view === 'strand-programs') {
    return STRAND_ORDER[next.strandId] >= STRAND_ORDER[prev.strandId] ? 1 : -1;
  }
  return 1;
}

export interface GlobalSearchResults {
  programs: CollegeProgram[];
  institutions: InstitutionProfile[];
}

export function searchGlobalDirectory(
  query: string,
  maxPrograms = 8,
  maxInstitutions = 6,
): GlobalSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { programs: [], institutions: [] };
  }

  const programs = COLLEGE_PROGRAMS.filter((p) => {
    const haystack = [
      p.name,
      p.strandId,
      p.category,
      p.shortDescription,
      p.availabilitySummary,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).slice(0, maxPrograms);

  const institutions = Object.values(INSTITUTIONS)
    .filter((inst) => {
      if (
        inst.verificationStatus === 'Reported Closed / Unverified' ||
        inst.location.toLowerCase().includes('no verified')
      ) {
        return false;
      }
      const branchHaystack = (inst.campuses ?? [])
        .map((c) => `${c.name} ${c.shortName} ${c.province} ${c.location} ${c.summary ?? ''}`)
        .join(' ');
      const haystack = [
        inst.name,
        inst.province,
        inst.sector,
        inst.location,
        inst.summary ?? '',
        branchHaystack,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, maxInstitutions);

  return { programs, institutions };
}

export interface TesdaSearchResults {
  qualifications: TesdaQualification[];
  centers: TesdaCenter[];
}

export function searchTesdaDirectory(
  query: string,
  maxQualifications = 6,
  maxCenters = 4,
): TesdaSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { qualifications: [], centers: [] };
  }

  const qualifications = TESDA_PROGRAMS.filter((prog) => {
    const haystack = [
      prog.title,
      prog.level,
      prog.sector,
      prog.summary,
      prog.alignedTracks.join(' '),
      'tesda nc',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).slice(0, maxQualifications);

  const centers = TESDA_CENTERS.filter((center) => {
    const haystack = [
      center.name,
      center.shortName,
      center.province,
      center.location,
      center.summary,
      center.featuredPrograms.join(' '),
      'tesda',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).slice(0, maxCenters);

  return { qualifications, centers };
}

export function searchWorkBusinessDirectory(
  query: string,
  maxItems = 6,
): WorkBusinessOpportunity[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return WORK_AND_BUSINESS_OPPORTUNITIES.filter((item) => {
    const haystack = [
      item.title,
      item.exitType,
      item.province,
      item.municipality,
      item.organization,
      item.summary,
      item.recommendedStrands.join(' '),
      'work job employment business entrepreneurship startup grant peso dole afab clark dti dost',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).slice(0, maxItems);
}

export function toggleSavedProgramId(
  currentIds: readonly string[],
  programId: string,
  maxItems = 8,
): string[] {
  if (currentIds.includes(programId)) {
    return currentIds.filter((id) => id !== programId);
  }
  const next = [programId, ...currentIds];
  return next.slice(0, maxItems);
}

export function formatShortlistSummaryText(programs: CollegeProgram[]): string {
  if (programs.length === 0) {
    return 'SHS Exit (MMDBCSI) — No saved programs yet.';
  }
  const lines = [
    'SHS Exit (MMDBCSI) — Saved College Pathway Shortlist',
    '',
    ...programs.map(
      (p, idx) =>
        `${idx + 1}. ${p.name} (previous ${p.strandId.toUpperCase()} pathway) — ${getProgramAvailabilitySummary(p)}`,
    ),
  ];
  return lines.join('\n');
}

export interface StrandQuizQuestion {
  id: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    weights: Partial<Record<StrandId, number>>;
  }>;
}

export const STRAND_QUIZ_QUESTIONS: readonly StrandQuizQuestion[] = [
  {
    id: 'focus',
    prompt: 'Which kind of class activity sounds most enjoyable to you?',
    options: [
      {
        id: 'lab-tech',
        label: 'Science labs, medical care, math, or engineering design',
        weights: { stem: 3, ict: 1, ia: 2, afa: 1 },
      },
      {
        id: 'business-numbers',
        label: 'Accounting, managing budgets, startups, or marketing',
        weights: { abm: 3, he: 1, gas: 1 },
      },
      {
        id: 'people-law',
        label: 'Debates, writing, psychology, teaching, or public service',
        weights: { humss: 3, gas: 2, 'arts-design': 1 },
      },
      {
        id: 'coding-media',
        label: 'Programming, digital arts, multimedia, or creative design',
        weights: { ict: 3, 'arts-design': 3, stem: 1 },
      },
      {
        id: 'hospitality-food',
        label: 'Cooking, hotel/event service, tourism, agri-food, or nutrition',
        weights: { he: 3, afa: 2, abm: 1 },
      },
      {
        id: 'athletics-fitness',
        label: 'Coaching, sports training, fitness, or hands-on workshop trades',
        weights: { sports: 3, ia: 2, stem: 1 },
      },
    ],
  },
  {
    id: 'environment',
    prompt: 'Where do you picture yourself working after college?',
    options: [
      {
        id: 'hospital-site',
        label: 'Hospital, laboratory, engineering plant, or farm/vet facility',
        weights: { stem: 3, afa: 2, ia: 2, sports: 1 },
      },
      {
        id: 'corporate-firm',
        label: 'Corporate office, bank, startup, or real estate firm',
        weights: { abm: 3, gas: 2 },
      },
      {
        id: 'court-school',
        label: 'School, media studio, community agency, or law office',
        weights: { humss: 3, gas: 2 },
      },
      {
        id: 'tech-studio',
        label: 'Software company, architecture firm, or design studio',
        weights: { ict: 3, 'arts-design': 3 },
      },
      {
        id: 'hotel-cruise',
        label: 'Resort, culinary kitchen, airline, or cruise ship',
        weights: { he: 3, afa: 1 },
      },
      {
        id: 'arena-clinic',
        label: 'Sports complex, gym, workshop floor, or PE department',
        weights: { sports: 3, ia: 2 },
      },
    ],
  },
  {
    id: 'strength',
    prompt: 'Which skill feels closest to your natural strength?',
    options: [
      {
        id: 'analytical',
        label: 'Solving scientific, farming, or quantitative problems',
        weights: { stem: 2, abm: 1, ict: 1, afa: 2 },
      },
      {
        id: 'communicating',
        label: 'Speaking, writing, teaching, and understanding people',
        weights: { humss: 2, gas: 2, abm: 1, he: 1 },
      },
      {
        id: 'building-digital',
        label: 'Building apps, visual art, or mechanical/electrical drafting',
        weights: { ict: 2, 'arts-design': 2, ia: 2, stem: 1 },
      },
      {
        id: 'hands-on-active',
        label: 'Hands-on culinary prep, physical coaching, or craft trades',
        weights: { he: 2, sports: 2, ia: 1, afa: 1 },
      },
    ],
  },
];

export interface StrandQuizResult {
  strandId: StrandId;
  code: string;
  name: string;
  score: number;
}

export function rankStrandsFromQuiz(
  answers: Record<string, string>,
): StrandQuizResult[] {
  const scores: Record<StrandId, number> = {
    abm: 0,
    humss: 0,
    stem: 0,
    gas: 0,
    he: 0,
    ict: 0,
    afa: 0,
    ia: 0,
    sports: 0,
    'arts-design': 0,
  };

  for (const question of STRAND_QUIZ_QUESTIONS) {
    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) continue;
    const option = question.options.find((opt) => opt.id === selectedOptionId);
    if (!option) continue;
    for (const [strandKey, weight] of Object.entries(option.weights)) {
      const key = strandKey as StrandId;
      scores[key] += weight ?? 0;
    }
  }

  return SHS_STRANDS.map((strand) => ({
    strandId: strand.id,
    code: strand.code,
    name: strand.name,
    score: scores[strand.id],
  })).sort((a, b) => b.score - a.score);
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (!text || typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}
