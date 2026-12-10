import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFeedbackSummary,
  computeRatingDistribution,
  computeReactionTransition,
  filterAndSortFeedback,
  type FeedbackEntry,
} from './feedback';

const SAMPLE_ENTRIES: FeedbackEntry[] = [
  {
    id: 'r1',
    author: 'Ana',
    authorUid: 'u1',
    sectionOrRole: '12 St. Stephen',
    rating: 5,
    comment: 'Super helpful for comparing Bataan SUCs.',
    createdAt: '2026-11-10',
    createdAtMs: 1_700_000_000_000,
    likeCount: 12,
    dislikeCount: 1,
  },
  {
    id: 'r2',
    author: 'Marco',
    authorUid: 'u2',
    sectionOrRole: '12 St. Roch',
    rating: 2,
    comment: 'Wish there were more jeepney routes listed.',
    createdAt: '2026-11-12',
    createdAtMs: 1_700_200_000_000,
    likeCount: 3,
    dislikeCount: 4,
  },
  {
    id: 'r3',
    author: 'Bea',
    authorUid: 'u3',
    sectionOrRole: '12 St. Stephen',
    rating: 5,
    comment: 'Loved the TESDA NC II guide!',
    createdAt: '2026-11-15',
    createdAtMs: 1_700_500_000_000,
    likeCount: 5,
    dislikeCount: 0,
  },
  {
    id: 'r4',
    author: 'Carlo',
    authorUid: 'u4',
    sectionOrRole: '12 Visitor',
    rating: 4,
    comment: 'Clean layout and easy search.',
    createdAt: '2026-11-11',
    createdAtMs: 1_700_100_000_000,
    likeCount: 8,
    dislikeCount: 2,
  },
];

test('computeRatingDistribution calculates counts and percentages for 5..1 stars', () => {
  const dist = computeRatingDistribution(SAMPLE_ENTRIES);
  assert.deepEqual(
    dist.map((b) => [b.star, b.count, b.percent]),
    [
      [5, 2, 50],
      [4, 1, 25],
      [3, 0, 0],
      [2, 1, 25],
      [1, 0, 0],
    ],
  );
  assert.equal(computeFeedbackSummary(SAMPLE_ENTRIES).average, 4.0);
});

test('filterAndSortFeedback handles Play Store sort modes and star filters', () => {
  const helpful = filterAndSortFeedback(SAMPLE_ENTRIES, { sortBy: 'helpful' });
  assert.deepEqual(
    helpful.map((e) => e.id),
    ['r1', 'r4', 'r3', 'r2'],
  );

  const newest = filterAndSortFeedback(SAMPLE_ENTRIES, { sortBy: 'newest' });
  assert.deepEqual(
    newest.map((e) => e.id),
    ['r3', 'r2', 'r4', 'r1'],
  );

  const highest = filterAndSortFeedback(SAMPLE_ENTRIES, { sortBy: 'highest' });
  assert.deepEqual(
    highest.map((e) => e.id),
    ['r1', 'r3', 'r4', 'r2'],
  );

  const lowest = filterAndSortFeedback(SAMPLE_ENTRIES, { sortBy: 'lowest' });
  assert.equal(lowest[0].id, 'r2');

  const onlyFive = filterAndSortFeedback(SAMPLE_ENTRIES, {
    sortBy: 'helpful',
    starFilter: 5,
  });
  assert.deepEqual(
    onlyFive.map((e) => e.id),
    ['r1', 'r3'],
  );
});

test('computeReactionTransition covers like, dislike, toggle-off, and switch cleanly', () => {
  assert.deepEqual(computeReactionTransition(null, 'like', 4, 1), {
    nextVote: 'like',
    likeDelta: 1,
    dislikeDelta: 0,
    nextLikeCount: 5,
    nextDislikeCount: 1,
  });

  assert.deepEqual(computeReactionTransition('like', 'like', 5, 1), {
    nextVote: null,
    likeDelta: -1,
    dislikeDelta: 0,
    nextLikeCount: 4,
    nextDislikeCount: 1,
  });

  assert.deepEqual(computeReactionTransition('like', 'dislike', 5, 1), {
    nextVote: 'dislike',
    likeDelta: -1,
    dislikeDelta: 1,
    nextLikeCount: 4,
    nextDislikeCount: 2,
  });

  assert.deepEqual(computeReactionTransition('dislike', 'dislike', 4, 2), {
    nextVote: null,
    likeDelta: 0,
    dislikeDelta: -1,
    nextLikeCount: 4,
    nextDislikeCount: 1,
  });
});
