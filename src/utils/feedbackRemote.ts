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
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { type FeedbackEntry } from './feedback';
import { moderateFeedbackSubmission } from './feedbackModeration';

const FEEDBACK_COLLECTION = 'feedback';
export const BOOTSTRAP_ADMIN_EMAIL = 'zenitsua543@gmail.com';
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
    where('schemaVersion', '==', FEEDBACK_SCHEMA_VERSION),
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
    sectionOrRole: cleanSection,
    rating: clampedRating,
    comment: cleanComment,
    createdAt: new Date(now).toISOString().slice(0, 10),
    createdAtMs: now,
  };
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

      const mod = moderateFeedbackSubmission({ author, sectionOrRole, comment });

      rows.push({
        id: docSnap.id,
        author,
        sectionOrRole,
        rating,
        comment,
        createdAt,
        createdAtMs,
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
    // Loop in bounded 100-doc batches until empty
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
