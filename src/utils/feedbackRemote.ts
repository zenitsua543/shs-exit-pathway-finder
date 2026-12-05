import {
  Timestamp,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SEEDED_FEEDBACK, type FeedbackEntry } from './feedback';
import { moderateFeedbackSubmission } from './feedbackModeration';

const FEEDBACK_COLLECTION = 'feedback';

function parseCreatedAt(raw: unknown): { createdAt: string; createdAtMs: number } {
  if (raw instanceof Timestamp) {
    const ms = raw.toMillis();
    return {
      createdAt: new Date(ms).toISOString().slice(0, 10),
      createdAtMs: ms,
    };
  }
  if (
    raw &&
    typeof raw === 'object' &&
    'toMillis' in raw &&
    typeof (raw as { toMillis: () => number }).toMillis === 'function'
  ) {
    const ms = (raw as { toMillis: () => number }).toMillis();
    return {
      createdAt: new Date(ms).toISOString().slice(0, 10),
      createdAtMs: ms,
    };
  }
  const now = Date.now();
  return {
    createdAt: new Date(now).toISOString().slice(0, 10),
    createdAtMs: now,
  };
}

export function subscribePublicFeedback(
  onEntries: (entries: FeedbackEntry[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const feedbackQuery = query(
    collection(db, FEEDBACK_COLLECTION),
    where('status', '==', 'published'),
    limit(40),
  );

  return onSnapshot(
    feedbackQuery,
    (snapshot) => {
      const remoteEntries: FeedbackEntry[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const author = typeof data.author === 'string' ? data.author.trim() : '';
        const sectionOrRole =
          typeof data.sectionOrRole === 'string' ? data.sectionOrRole.trim() : '';
        const comment = typeof data.comment === 'string' ? data.comment.trim() : '';
        const rating = typeof data.rating === 'number' ? data.rating : 0;

        if (!author || !comment || rating < 1 || rating > 5) {
          return;
        }

        if (
          !moderateFeedbackSubmission({
            author,
            sectionOrRole,
            comment,
          }).allowed
        ) {
          return;
        }

        const { createdAt, createdAtMs } = parseCreatedAt(data.createdAt);

        remoteEntries.push({
          id: docSnap.id,
          author: author.slice(0, 60),
          sectionOrRole: (sectionOrRole || 'Grade 12 Visitor').slice(0, 60),
          rating: Math.min(5, Math.max(1, Math.round(rating))),
          comment: comment.slice(0, 280),
          createdAt,
          createdAtMs,
        });
      });

      onEntries([...remoteEntries, ...SEEDED_FEEDBACK]);
    },
    (error) => {
      onError?.(error);
      try {
        handleFirestoreError(error, OperationType.LIST, FEEDBACK_COLLECTION);
      } catch {
        // Logged structurally by handleFirestoreError; keep seeded/local fallback alive
      }
    },
  );
}

export async function submitPublicFeedback(input: {
  author: string;
  sectionOrRole: string;
  rating: number;
  comment: string;
}): Promise<FeedbackEntry> {
  const moderation = moderateFeedbackSubmission(input);
  if (!moderation.allowed) {
    throw new Error('MODERATION_REJECTED');
  }

  const cleanAuthor = (input.author.trim() || 'MMDBCSI Student').slice(0, 60);
  const cleanSection = (input.sectionOrRole.trim() || 'Grade 12 Visitor').slice(0, 60);
  const cleanComment = input.comment.trim().slice(0, 280);
  const clampedRating = Math.min(5, Math.max(1, Math.round(input.rating)));

  const now = Date.now();
  const feedbackId = `fb_${now}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${FEEDBACK_COLLECTION}/${feedbackId}`;

  try {
    await setDoc(doc(db, FEEDBACK_COLLECTION, feedbackId), {
      author: cleanAuthor,
      sectionOrRole: cleanSection,
      rating: clampedRating,
      comment: cleanComment,
      status: 'published',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: feedbackId,
    author: cleanAuthor,
    sectionOrRole: cleanSection,
    rating: clampedRating,
    comment: cleanComment,
    createdAt: new Date(now).toISOString().slice(0, 10),
    createdAtMs: now,
  };
}
