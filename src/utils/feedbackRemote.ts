import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  computeReactionTransition,
  type FeedbackEntry,
  type FeedbackVoteChoice,
} from './feedback';
import { moderateFeedbackSubmission } from './feedbackModeration';

const FEEDBACK_COLLECTION = 'feedback';
export { BOOTSTRAP_ADMIN_EMAIL };
export const FEEDBACK_SCHEMA_VERSION = 2;

export interface AdminFeedbackRecord extends FeedbackEntry {
  status: string;
  schemaVersion: number;
  authorUid: string;
  flaggedByFilter: boolean;
}

export function isBootstrapAdminUser(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL,
  );
}

export function subscribeFeedbackAuth(
  callback: (state: { user: User | null; ready: boolean }) => void,
): () => void {
  return onAuthStateChanged(auth, (user) => {
    callback({ user, ready: true });
  });
}

export async function signInWithGoogleForFeedback(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutFeedbackUser(): Promise<void> {
  await signOut(auth);
}

function parseTimestampMs(raw: unknown): number | null {
  if (raw instanceof Timestamp) {
    return raw.toMillis();
  }
  if (
    raw &&
    typeof raw === 'object' &&
    'toMillis' in raw &&
    typeof (raw as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (raw as { toMillis: () => number }).toMillis();
  }
  return null;
}

function parseCreatedAt(raw: unknown): { createdAt: string; createdAtMs: number } {
  const ms = parseTimestampMs(raw) ?? Date.now();
  return {
    createdAt: new Date(ms).toISOString().slice(0, 10),
    createdAtMs: ms,
  };
}

function parseOptionalUpdatedAt(raw: unknown): {
  updatedAt?: string;
  updatedAtMs?: number;
} {
  const ms = parseTimestampMs(raw);
  if (ms === null) return {};
  return {
    updatedAt: new Date(ms).toISOString().slice(0, 10),
    updatedAtMs: ms,
  };
}

function sanitizeCount(raw: unknown): number {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0
    ? Math.floor(raw)
    : 0;
}

export function subscribePublicFeedback(
  onEntries: (entries: FeedbackEntry[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const feedbackQuery = query(
    collection(db, FEEDBACK_COLLECTION),
    where('status', '==', 'published'),
    where('schemaVersion', '==', FEEDBACK_SCHEMA_VERSION),
    limit(100),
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
        const { updatedAt, updatedAtMs } = parseOptionalUpdatedAt(data.updatedAt);

        remoteEntries.push({
          id: docSnap.id,
          author: author.slice(0, 60),
          authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
          sectionOrRole: (sectionOrRole || 'Grade 12 Visitor').slice(0, 60),
          rating: Math.min(5, Math.max(1, Math.round(rating))),
          comment: comment.slice(0, 280),
          createdAt,
          createdAtMs,
          updatedAt,
          updatedAtMs,
          likeCount: sanitizeCount(data.likeCount),
          dislikeCount: sanitizeCount(data.dislikeCount),
        });
      });

      onEntries(remoteEntries);
    },
    (error) => {
      onError?.(error);
      try {
        handleFirestoreError(error, OperationType.LIST, FEEDBACK_COLLECTION);
      } catch {
        // Logged structurally by handleFirestoreError; preserve empty clean state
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
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  const moderation = moderateFeedbackSubmission(input);
  if (!moderation.allowed) {
    throw new Error('MODERATION_REJECTED');
  }

  const cleanAuthor = (
    input.author.trim() ||
    user.displayName?.trim() ||
    'MMDBCSI Student'
  ).slice(0, 60);
  const cleanSection = (input.sectionOrRole.trim() || 'Grade 12 Visitor').slice(0, 60);
  const cleanComment = input.comment.trim().slice(0, 280);
  const clampedRating = Math.min(5, Math.max(1, Math.round(input.rating)));

  const now = Date.now();
  const feedbackId = `fb_${now}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${FEEDBACK_COLLECTION}/${feedbackId}`;

  try {
    await setDoc(doc(db, FEEDBACK_COLLECTION, feedbackId), {
      author: cleanAuthor,
      authorUid: user.uid,
      sectionOrRole: cleanSection,
      rating: clampedRating,
      comment: cleanComment,
      status: 'published',
      schemaVersion: FEEDBACK_SCHEMA_VERSION,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: feedbackId,
    author: cleanAuthor,
    authorUid: user.uid,
    sectionOrRole: cleanSection,
    rating: clampedRating,
    comment: cleanComment,
    createdAt: new Date(now).toISOString().slice(0, 10),
    createdAtMs: now,
    likeCount: 0,
    dislikeCount: 0,
  };
}

export async function updatePublicFeedback(
  feedbackId: string,
  input: {
    author: string;
    sectionOrRole: string;
    rating: number;
    comment: string;
  },
): Promise<{
  author: string;
  sectionOrRole: string;
  rating: number;
  comment: string;
  updatedAt: string;
  updatedAtMs: number;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  const moderation = moderateFeedbackSubmission(input);
  if (!moderation.allowed) {
    throw new Error('MODERATION_REJECTED');
  }

  const cleanAuthor = (
    input.author.trim() ||
    user.displayName?.trim() ||
    'MMDBCSI Student'
  ).slice(0, 60);
  const cleanSection = (input.sectionOrRole.trim() || 'Grade 12 Visitor').slice(0, 60);
  const cleanComment = input.comment.trim().slice(0, 280);
  const clampedRating = Math.min(5, Math.max(1, Math.round(input.rating)));

  const path = `${FEEDBACK_COLLECTION}/${feedbackId}`;
  try {
    await updateDoc(doc(db, FEEDBACK_COLLECTION, feedbackId), {
      author: cleanAuthor,
      sectionOrRole: cleanSection,
      rating: clampedRating,
      comment: cleanComment,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  const now = Date.now();
  return {
    author: cleanAuthor,
    sectionOrRole: cleanSection,
    rating: clampedRating,
    comment: cleanComment,
    updatedAt: new Date(now).toISOString().slice(0, 10),
    updatedAtMs: now,
  };
}

export async function deleteOwnFeedbackById(feedbackId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const path = `${FEEDBACK_COLLECTION}/${feedbackId}`;
  try {
    await deleteDoc(doc(db, FEEDBACK_COLLECTION, feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserFeedbackVotes(
  feedbackIds: readonly string[],
): Promise<Record<string, FeedbackVoteChoice | null>> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || feedbackIds.length === 0) {
    return {};
  }

  const uniqueIds = Array.from(new Set(feedbackIds)).slice(0, 100);
  const results = await Promise.all(
    uniqueIds.map(async (feedbackId): Promise<[string, FeedbackVoteChoice | null]> => {
      try {
        const snap = await getDoc(
          doc(db, FEEDBACK_COLLECTION, feedbackId, 'votes', user.uid),
        );
        if (!snap.exists()) return [feedbackId, null];
        const vote = snap.data().vote;
        return [
          feedbackId,
          vote === 'like' || vote === 'dislike' ? vote : null,
        ];
      } catch {
        return [feedbackId, null];
      }
    }),
  );

  return Object.fromEntries(results);
}

export async function toggleFeedbackReaction(
  feedbackId: string,
  targetVote: FeedbackVoteChoice,
): Promise<{
  nextVote: FeedbackVoteChoice | null;
  likeCount: number;
  dislikeCount: number;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  const feedbackRef = doc(db, FEEDBACK_COLLECTION, feedbackId);
  const voteRef = doc(db, FEEDBACK_COLLECTION, feedbackId, 'votes', user.uid);
  const path = `${FEEDBACK_COLLECTION}/${feedbackId}/votes/${user.uid}`;

  try {
    return await runTransaction(db, async (tx) => {
      const fbSnap = await tx.get(feedbackRef);
      if (!fbSnap.exists()) {
        throw new Error('FEEDBACK_NOT_FOUND');
      }
      const voteSnap = await tx.get(voteRef);
      const rawVote = voteSnap.exists() ? voteSnap.data().vote : null;
      const currentVote: FeedbackVoteChoice | null =
        rawVote === 'like' || rawVote === 'dislike' ? rawVote : null;

      const fbData = fbSnap.data();
      const prevLikeCount = sanitizeCount(fbData.likeCount);
      const prevDislikeCount = sanitizeCount(fbData.dislikeCount);

      const transition = computeReactionTransition(
        currentVote,
        targetVote,
        prevLikeCount,
        prevDislikeCount,
      );

      tx.update(feedbackRef, {
        likeCount: transition.nextLikeCount,
        dislikeCount: transition.nextDislikeCount,
      });

      if (transition.nextVote === null) {
        tx.delete(voteRef);
      } else {
        tx.set(voteRef, {
          voterUid: user.uid,
          vote: transition.nextVote,
          updatedAt: serverTimestamp(),
        });
      }

      return {
        nextVote: transition.nextVote,
        likeCount: transition.nextLikeCount,
        dislikeCount: transition.nextDislikeCount,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllFeedbackForAdmin(): Promise<AdminFeedbackRecord[]> {
  if (!isBootstrapAdminUser(auth.currentUser)) {
    throw new Error('ADMIN_REQUIRED');
  }

  try {
    const snap = await getDocs(query(collection(db, FEEDBACK_COLLECTION), limit(100)));
    const rows: AdminFeedbackRecord[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const author = typeof data.author === 'string' ? data.author : '(no author)';
      const sectionOrRole =
        typeof data.sectionOrRole === 'string' ? data.sectionOrRole : '(no section)';
      const comment = typeof data.comment === 'string' ? data.comment : '(empty)';
      const rating = typeof data.rating === 'number' ? data.rating : 0;
      const status = typeof data.status === 'string' ? data.status : 'unknown';
      const schemaVersion = typeof data.schemaVersion === 'number' ? data.schemaVersion : 1;
      const authorUid = typeof data.authorUid === 'string' ? data.authorUid : 'legacy-unverified';
      const { createdAt, createdAtMs } = parseCreatedAt(data.createdAt);
      const { updatedAt, updatedAtMs } = parseOptionalUpdatedAt(data.updatedAt);

      const mod = moderateFeedbackSubmission({ author, sectionOrRole, comment });

      rows.push({
        id: docSnap.id,
        author,
        sectionOrRole,
        rating,
        comment,
        createdAt,
        createdAtMs,
        updatedAt,
        updatedAtMs,
        likeCount: sanitizeCount(data.likeCount),
        dislikeCount: sanitizeCount(data.dislikeCount),
        status,
        schemaVersion,
        authorUid,
        flaggedByFilter: !mod.allowed,
      });
    });

    rows.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FEEDBACK_COLLECTION);
  }
}

export async function deleteFeedbackById(feedbackId: string): Promise<void> {
  if (!isBootstrapAdminUser(auth.currentUser)) {
    throw new Error('ADMIN_REQUIRED');
  }
  const path = `${FEEDBACK_COLLECTION}/${feedbackId}`;
  try {
    await deleteDoc(doc(db, FEEDBACK_COLLECTION, feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllFeedbackForAdmin(): Promise<number> {
  if (!isBootstrapAdminUser(auth.currentUser)) {
    throw new Error('ADMIN_REQUIRED');
  }
  let totalDeleted = 0;
  try {
    while (true) {
      const snap = await getDocs(query(collection(db, FEEDBACK_COLLECTION), limit(100)));
      if (snap.empty) break;
      for (const docSnap of snap.docs) {
        await deleteDoc(doc(db, FEEDBACK_COLLECTION, docSnap.id));
        totalDeleted += 1;
      }
      if (snap.docs.length < 100) break;
    }
    return totalDeleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, FEEDBACK_COLLECTION);
  }
}
