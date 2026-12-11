import { moderateFeedbackSubmission } from './feedbackModeration';

export type FeedbackVoteChoice = 'like' | 'dislike';
export type FeedbackSortMode = 'helpful' | 'newest' | 'highest' | 'lowest';

export interface FeedbackEntry {
  id: string;
  author: string;
  authorUid?: string;
  sectionOrRole: string;
  rating: number;
  comment: string;
  createdAt: string;
  createdAtMs?: number;
  updatedAt?: string;
  updatedAtMs?: number;
  likeCount?: number;
  dislikeCount?: number;
  isDeveloperNote?: boolean;
}

export interface RatingBreakdownBucket {
  star: 5 | 4 | 3 | 2 | 1;
  count: number;
  percent: number;
}

export interface ReactionTransition {
  nextVote: FeedbackVoteChoice | null;
  likeDelta: number;
  dislikeDelta: number;
  nextLikeCount: number;
  nextDislikeCount: number;
}

export interface TeamCreditMember {
  name: string;
  role: string;
  detail: string;
}

export const BOOTSTRAP_ADMIN_EMAIL = 'zenitsua543@gmail.com';
export const BOOTSTRAP_ADMIN_EMAILS: readonly string[] = [
  'greengrassa13@gmail.com',
  'zenitsua543@gmail.com',
];

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return BOOTSTRAP_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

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
      likeCount: 0,
      dislikeCount: 0,
    },
  ];
}

export function computeRatingDistribution(
  entries: readonly FeedbackEntry[],
): RatingBreakdownBucket[] {
  const total = entries.length;
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  for (const entry of entries) {
    const rounded = Math.min(5, Math.max(1, Math.round(entry.rating))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    counts[rounded] += 1;
  }

  const stars: readonly (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];
  return stars.map((star) => ({
    star,
    count: counts[star],
    percent: total === 0 ? 0 : Math.round((counts[star] / total) * 100),
  }));
}

export function filterAndSortFeedback(
  entries: readonly FeedbackEntry[],
  opts?: {
    sortBy?: FeedbackSortMode;
    starFilter?: number | null;
  },
): FeedbackEntry[] {
  const sortBy = opts?.sortBy ?? 'newest';
  const starFilter = opts?.starFilter ?? null;

  const filtered =
    starFilter !== null && starFilter >= 1 && starFilter <= 5
      ? entries.filter((entry) => Math.round(entry.rating) === starFilter)
      : [...entries];

  return filtered.sort((a, b) => {
    if (a.isDeveloperNote !== b.isDeveloperNote) {
      return a.isDeveloperNote ? 1 : -1;
    }

    if (sortBy === 'helpful') {
      const scoreA = (a.likeCount ?? 0) - (a.dislikeCount ?? 0);
      const scoreB = (b.likeCount ?? 0) - (b.dislikeCount ?? 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      const likesDiff = (b.likeCount ?? 0) - (a.likeCount ?? 0);
      if (likesDiff !== 0) return likesDiff;
    } else if (sortBy === 'highest') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      const scoreDiff =
        (b.likeCount ?? 0) -
        (b.dislikeCount ?? 0) -
        ((a.likeCount ?? 0) - (a.dislikeCount ?? 0));
      if (scoreDiff !== 0) return scoreDiff;
    } else if (sortBy === 'lowest') {
      if (a.rating !== b.rating) return a.rating - b.rating;
      const scoreDiff =
        (b.likeCount ?? 0) -
        (b.dislikeCount ?? 0) -
        ((a.likeCount ?? 0) - (a.dislikeCount ?? 0));
      if (scoreDiff !== 0) return scoreDiff;
    }

    const msDiff = (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0);
    if (msDiff !== 0) return msDiff;
    const dateDiff = b.createdAt.localeCompare(a.createdAt);
    if (dateDiff !== 0) return dateDiff;
    return b.rating - a.rating;
  });
}

export function computeReactionTransition(
  currentVote: FeedbackVoteChoice | null,
  targetVote: FeedbackVoteChoice,
  currentLikeCount = 0,
  currentDislikeCount = 0,
): ReactionTransition {
  const nextVote: FeedbackVoteChoice | null =
    currentVote === targetVote ? null : targetVote;

  const prevLike = currentVote === 'like' ? 1 : 0;
  const prevDislike = currentVote === 'dislike' ? 1 : 0;
  const nextLike = nextVote === 'like' ? 1 : 0;
  const nextDislike = nextVote === 'dislike' ? 1 : 0;

  const likeDelta = nextLike - prevLike;
  const dislikeDelta = nextDislike - prevDislike;

  return {
    nextVote,
    likeDelta,
    dislikeDelta,
    nextLikeCount: Math.max(0, currentLikeCount + likeDelta),
    nextDislikeCount: Math.max(0, currentDislikeCount + dislikeDelta),
  };
}

export function computeFeedbackSummary(entries: readonly FeedbackEntry[]): {
  average: number;
  total: number;
  featured: FeedbackEntry[];
  distribution: RatingBreakdownBucket[];
} {
  const distribution = computeRatingDistribution(entries);
  if (entries.length === 0) {
    return { average: 0, total: 0, featured: [], distribution };
  }
  const sum = entries.reduce((acc, entry) => acc + entry.rating, 0);
  const average = Math.round((sum / entries.length) * 10) / 10;
  const sorted = filterAndSortFeedback(entries, { sortBy: 'newest' });
  return {
    average,
    total: entries.length,
    featured: sorted,
    distribution,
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
