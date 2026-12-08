import { moderateFeedbackSubmission } from './feedbackModeration';

export interface FeedbackEntry {
  id: string;
  author: string;
  sectionOrRole: string;
  rating: number;
  comment: string;
  createdAt: string;
  createdAtMs?: number;
  isDeveloperNote?: boolean;
}

export interface TeamCreditMember {
  name: string;
  role: string;
  detail: string;
}

export const BOOTSTRAP_ADMIN_EMAIL = 'zenitsua543@gmail.com';

export const DEVELOPER_CREDITS = {
  mainDeveloper: 'King Castilla',
  fullDeveloperName: 'King Emmanuel B. Castilla',
  role: 'Website Developer',
  section: 'Grade 12 St. Stephen (TVL) & St. Roch (Sports)',
  footerAttribution: 'Developed by Grade 12 St. Stephen & St. Roch of MMDBCSI',
  email: 'zenitsua543@gmail.com',
  school: 'Mother Margherita De Brincat Catholic School, Inc.',
  schoolShort: 'MMDBCSI',
  classAdviser: 'Kianna Mae Cahanding',
} as const;

export const TEAM_CREDITS: readonly TeamCreditMember[] = [
  {
    name: 'King Castilla',
    role: 'Website Development',
    detail: 'System architecture, UI design, interactive tools, and maintenance.',
  },
  {
    name: 'Danielle Reyes',
    role: 'Data Gathering & Research',
    detail: 'Collected and organized SHS tracks, college courses, schools, and TESDA data.',
  },
  {
    name: 'Berny David',
    role: 'Website Publishing',
    detail: 'Managed deployment and live publishing for student access.',
  },
  {
    name: 'Allan Ignacio',
    role: 'Photography',
    detail: 'Captured and curated MMDBCSI photography used in the project.',
  },
  {
    name: 'Cjay Carmesis',
    role: 'Project Funding',
    detail: 'Provided financial support and resources for the project.',
  },
  {
    name: 'Kianna Mae Cahanding',
    role: 'Class Adviser',
    detail: 'Guided and advised the Grade 12 team throughout development.',
  },
] as const;

const LEGACY_FEEDBACK_STORAGE_KEY = 'shs_exit_mmdbcsi_feedback_v1';
const FEEDBACK_STORAGE_KEY = 'shs_exit_mmdbcsi_feedback_v2';

export const SEEDED_FEEDBACK: FeedbackEntry[] = [];

export function clearLegacyFeedbackStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_FEEDBACK_STORAGE_KEY);
    window.localStorage.removeItem(FEEDBACK_STORAGE_KEY);
  } catch {
    // Ignore storage access errors safely
  }
}

export function loadFeedbackEntries(): FeedbackEntry[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LEGACY_FEEDBACK_STORAGE_KEY);
    } catch {
      // Ignore storage access errors safely
    }
  }
  return SEEDED_FEEDBACK;
}

export function saveUserFeedbackEntry(input: {
  author: string;
  sectionOrRole: string;
  rating: number;
  comment: string;
}): FeedbackEntry[] {
  const moderation = moderateFeedbackSubmission(input);
  if (!moderation.allowed) {
    return loadFeedbackEntries();
  }

  const clampedRating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const cleanAuthor = input.author.trim().slice(0, 60) || 'MMDBCSI Student';
  const cleanSection = input.sectionOrRole.trim().slice(0, 60) || 'Grade 12 Visitor';
  const cleanComment = input.comment.trim().slice(0, 280);
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);

  return [
    {
      id: `feedback-${now}`,
      author: cleanAuthor,
      sectionOrRole: cleanSection,
      rating: clampedRating,
      comment: cleanComment,
      createdAt: today,
      createdAtMs: now,
    },
  ];
}

export function computeFeedbackSummary(entries: readonly FeedbackEntry[]): {
  average: number;
  total: number;
  featured: FeedbackEntry[];
} {
  if (entries.length === 0) {
    return { average: 0, total: 0, featured: [] };
  }
  const sum = entries.reduce((acc, entry) => acc + entry.rating, 0);
  const average = Math.round((sum / entries.length) * 10) / 10;
  const sorted = [...entries].sort((a, b) => {
    if (a.isDeveloperNote !== b.isDeveloperNote) {
      return a.isDeveloperNote ? 1 : -1;
    }
    const msDiff = (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0);
    if (msDiff !== 0) return msDiff;
    const dateDiff = b.createdAt.localeCompare(a.createdAt);
    if (dateDiff !== 0) return dateDiff;
    return b.rating - a.rating;
  });
  return {
    average,
    total: entries.length,
    featured: sorted,
  };
}

export function buildDeveloperMailto(opts?: {
  subject?: string;
  rating?: number;
  author?: string;
  sectionOrRole?: string;
  comment?: string;
}): string {
  const subject = encodeURIComponent(
    opts?.subject ?? 'SHS Exit (MMDBCSI) — Feedback & Support',
  );
  const lines = [
    'Hi SHS Exit MMDBCSI Team,',
    '',
    opts?.rating ? `Rating: ${opts.rating} / 5 stars` : '',
    opts?.author ? `Name: ${opts.author}` : '',
    opts?.sectionOrRole ? `Section / Role: ${opts.sectionOrRole}` : '',
    opts?.comment
      ? `Feedback:\n${opts.comment}`
      : 'I would like to share feedback / support for SHS Exit:',
    '',
    'Sent from SHS Exit (MMDBCSI)',
  ].filter(Boolean);
  const body = encodeURIComponent(lines.join('\n'));
  return `mailto:${DEVELOPER_CREDITS.email}?subject=${subject}&body=${body}`;
}
