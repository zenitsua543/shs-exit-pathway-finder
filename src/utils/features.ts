import { COLLEGE_PROGRAMS, SHS_STRANDS } from '../data/directory';
import { getProgramAvailabilitySummary } from './directory';
import { INSTITUTIONS } from '../data/institutions';
import {
  TESDA_CENTERS,
  TESDA_PROGRAMS,
  type TesdaCenter,
  type TesdaQualification,
} from '../data/tesda';
import type {
  AppRoute,
  CollegeProgram,
  InstitutionProfile,
  StrandId,
} from '../types/directory';

const STRAND_ORDER: Record<StrandId, number> = {
  abm: 0,
  humss: 1,
  stem: 2,
  he: 3,
  ict: 4,
  sports: 5,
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
        weights: { stem: 3, ict: 1 },
      },
      {
        id: 'business-numbers',
        label: 'Accounting, managing budgets, startups, or marketing',
        weights: { abm: 3, he: 1 },
      },
      {
        id: 'people-law',
        label: 'Debates, writing, psychology, teaching, or public service',
        weights: { humss: 3 },
      },
      {
        id: 'coding-media',
        label: 'Programming, digital arts, multimedia, or esports',
        weights: { ict: 3, stem: 1 },
      },
      {
        id: 'hospitality-food',
        label: 'Cooking, hotel/event service, tourism, or nutrition',
        weights: { he: 3, abm: 1 },
      },
      {
        id: 'athletics-fitness',
        label: 'Coaching, sports training, fitness, or rehabilitation',
        weights: { sports: 3, stem: 1 },
      },
    ],
  },
  {
    id: 'environment',
    prompt: 'Where do you picture yourself working after college?',
    options: [
      {
        id: 'hospital-site',
        label: 'Hospital, laboratory, construction site, or research center',
        weights: { stem: 3, sports: 1 },
      },
      {
        id: 'corporate-firm',
        label: 'Corporate office, bank, startup, or real estate firm',
        weights: { abm: 3 },
      },
      {
        id: 'court-school',
        label: 'School, media studio, community agency, or law office',
        weights: { humss: 3 },
      },
      {
        id: 'tech-studio',
        label: 'Software company, data lab, or creative media studio',
        weights: { ict: 3 },
      },
      {
        id: 'hotel-cruise',
        label: 'Resort, culinary kitchen, airline, or cruise ship',
        weights: { he: 3 },
      },
      {
        id: 'arena-clinic',
        label: 'Sports complex, gym, athletic clinic, or PE department',
        weights: { sports: 3 },
      },
    ],
  },
  {
    id: 'strength',
    prompt: 'Which skill feels closest to your natural strength?',
    options: [
      {
        id: 'analytical',
        label: 'Solving scientific or quantitative problems',
        weights: { stem: 2, abm: 1, ict: 1 },
      },
      {
        id: 'communicating',
        label: 'Speaking, writing, and understanding people',
        weights: { humss: 2, abm: 1, he: 1 },
      },
      {
        id: 'building-digital',
        label: 'Building apps, troubleshooting tech, or digital design',
        weights: { ict: 2, stem: 1 },
      },
      {
        id: 'hands-on-active',
        label: 'Hands-on service, culinary prep, or physical coaching',
        weights: { he: 2, sports: 2 },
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
    he: 0,
    ict: 0,
    sports: 0,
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
