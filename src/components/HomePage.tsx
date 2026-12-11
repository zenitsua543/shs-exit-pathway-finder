import { memo, useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import type { User } from 'firebase/auth';
import { cardScrollRevealProps } from '../utils/motion';
import { preloadRouteView } from '../utils/routePreload';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Bus,
  Check,
  ChevronDown,
  Compass,
  GraduationCap,
  Heart,
  HelpCircle,
  Layers,
  LogIn,
  LogOut,
  Mail,
  Pencil,
  QrCode,
  RefreshCw,
  Send,
  Share2,
  Shield,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import type { AppRoute } from '../types/directory';
import { useLanguage } from '../i18n/LanguageContext';
import { HeroInfographic } from './HeroInfographic';
import {
  CareerBriefcaseIcon,
  CompassNorthStarIcon,
  GradCapDiplomaIcon,
  JoestarBirthmarkIcon,
  MoraTriquetraIcon,
  NcCertificateBadgeIcon,
  SaikiKCoffeeJellyIcon,
  TesdaWrenchGearIcon,
} from './FandomMotifs';
import { copyTextSafely } from '../utils/lightHelpers';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  DEVELOPER_CREDITS,
  buildDeveloperMailto,
  computeFeedbackSummary,
  computeReactionTransition,
  filterAndSortFeedback,
  loadFeedbackEntries,
  type FeedbackEntry,
  type FeedbackSortMode,
  type FeedbackVoteChoice,
} from '../utils/feedback';
import { moderateFeedbackSubmission } from '../utils/feedbackModeration';
import type { AdminFeedbackRecord } from '../utils/feedbackRemote';
import { showToast } from '../utils/toast';

type FeedbackRemoteModule = typeof import('../utils/feedbackRemote');
let feedbackRemotePromise: Promise<FeedbackRemoteModule> | null = null;
function getFeedbackRemote(): Promise<FeedbackRemoteModule> {
  if (!feedbackRemotePromise) {
    feedbackRemotePromise = import('../utils/feedbackRemote');
  }
  return feedbackRemotePromise;
}

interface HomePageProps {
  onStartExplore: () => void;
  onOpenPreviousPathways: () => void;
  onOpenTutorial: () => void;
  onOpenCommute: () => void;
  onOpenShortlist: () => void;
  onOpenQrPoster: () => void;
  onOpenAbout: () => void;
  onNavigate: (route: AppRoute) => void;
  onNavigateHash?: (hrefHash: string) => void;
  savedCount: number;
  courseProfileCount?: number;
  tesdaQualificationCount?: number;
  careerPathCount?: number;
}

const StarRow = memo(function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= Math.round(rating)
              ? 'fill-[#F4B400] text-[#D99B00]'
              : 'fill-transparent text-[#C7B39B]'
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
});

export function HomePage({
  onStartExplore,
  onOpenPreviousPathways,
  onOpenTutorial,
  onOpenCommute,
  onOpenShortlist,
  onOpenQrPoster,
  onOpenAbout,
  onNavigate,
  onNavigateHash,
  savedCount,
  courseProfileCount = 119,
  tesdaQualificationCount = 18,
  careerPathCount = 54,
}: HomePageProps) {
  const { t, lang } = useLanguage();
  const fil = lang === 'fil';
  const withCourseCount = (value: string) =>
    value.replace(/\b(?:90|96|98|99|106|114|119)\b/g, String(courseProfileCount));

  const [feedbackEntries, setFeedbackEntries] = useState<FeedbackEntry[]>(() =>
    loadFeedbackEntries(),
  );
  const [ratingInput, setRatingInput] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorInput, setAuthorInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [feedbackNotice, setFeedbackNotice] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [sortBy, setSortBy] = useState<FeedbackSortMode>('helpful');
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [userVotes, setUserVotes] = useState<Record<string, FeedbackVoteChoice | null>>({});
  const [voteBusyId, setVoteBusyId] = useState<string | null>(null);
  const fetchedVoteKeysRef = useRef<Set<string>>(new Set());

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editAuthor, setEditAuthor] = useState('');
  const [editSection, setEditSection] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [editHoverRating, setEditHoverRating] = useState<number | null>(null);
  const [editComment, setEditComment] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteBusyId, setDeleteBusyId] = useState<string | null>(null);

  const [adminRecords, setAdminRecords] = useState<AdminFeedbackRecord[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [adminBusyAction, setAdminBusyAction] = useState<string | null>(null);

  const isAdmin = Boolean(
    authUser &&
      authUser.emailVerified &&
      authUser.email &&
      authUser.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL,
  );

  const refreshAdminRecords = useCallback(async () => {
    if (!isAdmin) {
      setAdminRecords([]);
      return;
    }
    setAdminLoading(true);
    setAdminError(null);
    try {
      const remote = await getFeedbackRemote();
      const rows = await remote.fetchAllFeedbackForAdmin();
      setAdminRecords(rows);
    } catch {
      setAdminError('Could not load moderator queue. Please retry.');
    } finally {
      setAdminLoading(false);
    }
  }, [isAdmin]);

  const feedbackSectionRef = useRef<HTMLElement>(null);
  const authPanelRef = useRef<HTMLDivElement>(null);
  const shareTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const remoteStartedRef = useRef(false);
  const remoteCleanupRef = useRef<() => void>(() => {});
  const [remoteSyncStarted, setRemoteSyncStarted] = useState(false);

  const ensureRemoteSync = useCallback(() => {
    if (!mountedRef.current || remoteStartedRef.current) return;
    remoteStartedRef.current = true;
    setRemoteSyncStarted(true);
    let unsubscribeAuth = () => {};
    let unsubscribeFeedback = () => {};
    remoteCleanupRef.current = () => {
      unsubscribeAuth();
      unsubscribeFeedback();
    };
    void getFeedbackRemote()
      .then((remote) => {
        if (!mountedRef.current) return;
        unsubscribeAuth = remote.subscribeFeedbackAuth(({ user, ready }) => {
          setAuthUser(user);
          setAuthReady(ready);
          if (user?.displayName) {
            setAuthorInput((prev) => prev || user.displayName || '');
          }
        });
        unsubscribeFeedback = remote.subscribePublicFeedback((remoteEntries) => {
          setFeedbackEntries(remoteEntries);
        });
      })
      .catch(() => {
        if (mountedRef.current) {
          setAuthReady(true);
        }
      });
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      remoteCleanupRef.current();
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void refreshAdminRecords();
    } else {
      setAdminRecords([]);
      setConfirmDeleteAll(false);
    }
  }, [isAdmin, refreshAdminRecords]);

  const currentUid = authUser?.emailVerified ? authUser.uid : null;
  const feedbackIdSignature = feedbackEntries.map((entry) => entry.id).join('|');

  useEffect(() => {
    if (!currentUid) {
      fetchedVoteKeysRef.current.clear();
      setUserVotes({});
      setEditingReviewId(null);
      setConfirmDeleteId(null);
      return;
    }
    if (!feedbackIdSignature) return;

    const idsToFetch = feedbackIdSignature
      .split('|')
      .filter((id) => id && !fetchedVoteKeysRef.current.has(`${currentUid}:${id}`));

    if (idsToFetch.length === 0) return;

    let cancelled = false;
    idsToFetch.forEach((id) => fetchedVoteKeysRef.current.add(`${currentUid}:${id}`));

    void getFeedbackRemote()
      .then((remote) => remote.fetchUserFeedbackVotes(idsToFetch))
      .then((fetched) => {
        if (cancelled) return;
        setUserVotes((prev) => ({ ...prev, ...fetched }));
      })
      .catch(() => {
        if (cancelled) return;
        idsToFetch.forEach((id) =>
          fetchedVoteKeysRef.current.delete(`${currentUid}:${id}`),
        );
      });

    return () => {
      cancelled = true;
    };
  }, [currentUid, feedbackIdSignature]);

  const summary = useMemo(
    () => computeFeedbackSummary(feedbackEntries),
    [feedbackEntries],
  );
  const filteredReviews = useMemo(
    () => filterAndSortFeedback(feedbackEntries, { sortBy, starFilter }),
    [feedbackEntries, sortBy, starFilter],
  );
  const visibleReviews = useMemo(
    () => (showAllReviews ? filteredReviews : filteredReviews.slice(0, 6)),
    [showAllReviews, filteredReviews],
  );

  const handleGoogleSignIn = async () => {
    if (authBusy) return;
    ensureRemoteSync();
    setAuthBusy(true);
    setFeedbackNotice(null);
    try {
      const remote = await getFeedbackRemote();
      const signedIn = await remote.signInWithGoogleForFeedback();
      if (signedIn.displayName) {
        setAuthorInput((prev) => prev || signedIn.displayName || '');
      }
    } catch {
      setFeedbackNotice({
        type: 'error',
        text: fil
          ? 'Hindi nakumpleto ang Google Sign-In. Pakisubukan muli.'
          : 'Google Sign-In was cancelled or blocked. Please try again.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const remote = await getFeedbackRemote();
      await remote.signOutFeedbackUser();
      setFeedbackNotice(null);
      setUserVotes({});
      fetchedVoteKeysRef.current.clear();
      setEditingReviewId(null);
      setConfirmDeleteId(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleVote = async (
    entry: FeedbackEntry,
    targetVote: FeedbackVoteChoice,
  ) => {
    if (voteBusyId === entry.id) return;
    ensureRemoteSync();

    if (!authUser || !authUser.emailVerified) {
      const msg = fil
        ? 'Mag-sign in gamit ang verified Google account para makapag-like o dislike ng review.'
        : 'Sign in with a verified Google account to rate reviews helpful.';
      setFeedbackNotice({ type: 'error', text: msg });
      showToast(msg);
      authPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const prevVote = userVotes[entry.id] ?? null;
    const prevLikes = entry.likeCount ?? 0;
    const prevDislikes = entry.dislikeCount ?? 0;
    const transition = computeReactionTransition(
      prevVote,
      targetVote,
      prevLikes,
      prevDislikes,
    );

    setVoteBusyId(entry.id);
    setUserVotes((prev) => ({ ...prev, [entry.id]: transition.nextVote }));
    setFeedbackEntries((prev) =>
      prev.map((item) =>
        item.id === entry.id
          ? {
              ...item,
              likeCount: transition.nextLikeCount,
              dislikeCount: transition.nextDislikeCount,
            }
          : item,
      ),
    );

    try {
      const remote = await getFeedbackRemote();
      const confirmed = await remote.toggleFeedbackReaction(entry.id, targetVote);
      setUserVotes((prev) => ({ ...prev, [entry.id]: confirmed.nextVote }));
      setFeedbackEntries((prev) =>
        prev.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                likeCount: confirmed.likeCount,
                dislikeCount: confirmed.dislikeCount,
              }
            : item,
        ),
      );
    } catch (err) {
      setUserVotes((prev) => ({ ...prev, [entry.id]: prevVote }));
      setFeedbackEntries((prev) =>
        prev.map((item) =>
          item.id === entry.id
            ? { ...item, likeCount: prevLikes, dislikeCount: prevDislikes }
            : item,
        ),
      );
      const rawMsg = err instanceof Error ? err.message : '';
      const isPerm =
        rawMsg.includes('permission') || rawMsg.includes('PERMISSION_DENIED');
      showToast(
        isPerm
          ? fil
            ? 'Kailangan munang ma-deploy ang bagong Firestore security rules para sa votes.'
            : 'Vote blocked by Firestore rules — deploy updated security rules to enable live reactions.'
          : fil
            ? 'Hindi na-save ang boto. Pakisubukan muli.'
            : 'Could not save your vote. Please try again.',
      );
    } finally {
      setVoteBusyId(null);
    }
  };

  const startEditingReview = (entry: FeedbackEntry) => {
    setConfirmDeleteId(null);
    setEditingReviewId(entry.id);
    setEditAuthor(entry.author);
    setEditSection(entry.sectionOrRole);
    setEditRating(entry.rating);
    setEditHoverRating(null);
    setEditComment(entry.comment);
    setEditError(null);
  };

  const cancelEditingReview = () => {
    setEditingReviewId(null);
    setEditHoverRating(null);
    setEditError(null);
  };

  const handleSaveReviewEdit = async (event: FormEvent, entry: FeedbackEntry) => {
    event.preventDefault();
    if (editSubmitting) return;

    const moderation = moderateFeedbackSubmission({
      author: editAuthor,
      sectionOrRole: editSection,
      comment: editComment,
    });

    if (!moderation.allowed) {
      setEditError(
        moderation.reason === 'empty'
          ? fil
            ? 'Pakilagay ang iyong mensahe bago i-save.'
            : 'Please enter a review message before saving.'
          : moderation.reason === 'inappropriate'
            ? fil
              ? 'May nakitang hindi angkop na salita. Pakigawang magalang ang mensahe.'
              : 'Your edited review contains inappropriate language and cannot be saved.'
            : fil
              ? 'Lumampas sa 280-karakter ang review.'
              : 'Your review must stay within 280 characters.',
      );
      return;
    }

    setEditSubmitting(true);
    setEditError(null);
    try {
      const remote = await getFeedbackRemote();
      const updated = await remote.updatePublicFeedback(entry.id, {
        author: editAuthor,
        sectionOrRole: editSection,
        rating: editRating,
        comment: editComment,
      });

      setFeedbackEntries((prev) =>
        prev.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                author: updated.author,
                sectionOrRole: updated.sectionOrRole,
                rating: updated.rating,
                comment: updated.comment,
                updatedAt: updated.updatedAt,
                updatedAtMs: updated.updatedAtMs,
              }
            : item,
        ),
      );
      setEditingReviewId(null);
      showToast(fil ? 'Na-update na ang iyong review!' : 'Your review was updated!');
      if (isAdmin) {
        void refreshAdminRecords();
      }
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      const isPerm =
        rawMsg.includes('permission') || rawMsg.includes('PERMISSION_DENIED');
      setEditError(
        isPerm
          ? fil
            ? 'Hindi ma-edit hanggang ma-deploy ang bagong Firestore security rules.'
            : 'Editing requires deploying the updated Firestore security rules.'
          : fil
            ? 'Hindi ma-update ang review. Pakisubukan muli.'
            : 'Could not update your review. Please try again.',
      );
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteReview = async (entry: FeedbackEntry) => {
    if (deleteBusyId) return;
    const isOwner = Boolean(
      authUser &&
        authUser.emailVerified &&
        entry.authorUid &&
        authUser.uid === entry.authorUid,
    );
    if (!isOwner && !isAdmin) return;

    setDeleteBusyId(entry.id);
    try {
      const remote = await getFeedbackRemote();
      if (isOwner) {
        await remote.deleteOwnFeedbackById(entry.id);
      } else {
        await remote.deleteFeedbackById(entry.id);
      }
      setFeedbackEntries((prev) => prev.filter((item) => item.id !== entry.id));
      setAdminRecords((prev) => prev.filter((item) => item.id !== entry.id));
      setConfirmDeleteId(null);
      if (editingReviewId === entry.id) {
        setEditingReviewId(null);
      }
      showToast(fil ? 'Nabura na ang review.' : 'Review deleted.');
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      const isPerm =
        rawMsg.includes('permission') || rawMsg.includes('PERMISSION_DENIED');
      showToast(
        isPerm
          ? fil
            ? 'Hindi mabura hanggang ma-deploy ang bagong Firestore security rules.'
            : 'Deleting requires deploying the updated Firestore security rules.'
          : fil
            ? 'Hindi mabura ang review. Pakisubukan muli.'
            : 'Could not delete this review. Please try again.',
      );
    } finally {
      setDeleteBusyId(null);
    }
  };

  const handleAdminDeleteOne = async (id: string) => {
    if (!isAdmin || adminBusyAction) return;
    setAdminBusyAction(id);
    setAdminError(null);
    try {
      const remote = await getFeedbackRemote();
      await remote.deleteFeedbackById(id);
      setAdminRecords((prev) => prev.filter((item) => item.id !== id));
      setFeedbackEntries((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setAdminError('Could not delete that review. Check your moderator permissions.');
    } finally {
      setAdminBusyAction(null);
    }
  };

  const handleAdminDeleteAll = async () => {
    if (!isAdmin || adminBusyAction) return;
    setAdminBusyAction('__all__');
    setAdminError(null);
    try {
      const remote = await getFeedbackRemote();
      await remote.deleteAllFeedbackForAdmin();
      setAdminRecords([]);
      setFeedbackEntries([]);
      setConfirmDeleteAll(false);
    } catch {
      setAdminError('Could not clear all reviews. Check your moderator permissions.');
    } finally {
      setAdminBusyAction(null);
    }
  };

  const handleSubmitFeedback = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmittingFeedback) return;

    if (!authUser) {
      setFeedbackNotice({
        type: 'error',
        text: fil
          ? 'Mag-sign in muna gamit ang Google account bago mag-post ng review.'
          : 'Please sign in with Google first before posting a review.',
      });
      return;
    }

    if (!authUser.emailVerified) {
      setFeedbackNotice({
        type: 'error',
        text: fil
          ? 'Kailangan munang ma-verify ang iyong Google email bago mag-post.'
          : 'Your Google account email must be verified before posting.',
      });
      return;
    }

    const moderation = moderateFeedbackSubmission({
      author: authorInput,
      sectionOrRole: sectionInput,
      comment: commentInput,
    });

    if (!moderation.allowed) {
      if (moderation.reason === 'empty') {
        setFeedbackNotice({
          type: 'error',
          text: fil
            ? 'Pakilagay ang iyong maikling mensahe o feedback bago mag-post.'
            : 'Please write a short comment before posting your rating.',
        });
      } else if (moderation.reason === 'inappropriate') {
        setFeedbackNotice({
          type: 'error',
          text: fil
            ? 'May nakitang hindi angkop na salita sa iyong mensahe. Pakigawang magalang ang feedback para sa lahat ng estudyante.'
            : 'Your feedback contains inappropriate language or sound-alike profanity and cannot be posted.',
        });
      } else {
        setFeedbackNotice({
          type: 'error',
          text: fil
            ? 'Masyadong mahaba ang iyong mensahe. Paikliin ito nang hanggang 280 karakter.'
            : 'Your review exceeds the character limit. Please keep it within 280 characters.',
        });
      }
      return;
    }

    setIsSubmittingFeedback(true);
    setFeedbackNotice(null);

    try {
      const remote = await getFeedbackRemote();
      const savedEntry = await remote.submitPublicFeedback({
        author: authorInput,
        sectionOrRole: sectionInput,
        rating: ratingInput,
        comment: commentInput,
      });

      setFeedbackEntries((prev) => {
        const deduped = prev.filter((entry) => entry.id !== savedEntry.id);
        return [savedEntry, ...deduped];
      });
      setCommentInput('');
      setSectionInput('');
      setRatingInput(5);
      setFeedbackNotice({
        type: 'success',
        text: fil
          ? 'Salamat! Naka-publish na ang iyong star rating at feedback para makita ng lahat.'
          : 'Thank you! Your verified star rating and feedback are now live.',
      });
      if (isAdmin) {
        void refreshAdminRecords();
      }
    } catch {
      setFeedbackNotice({
        type: 'error',
        text: fil
          ? 'Hindi naipadala ang iyong feedback. Tiyaking naka-sign in at walang pinagbabawal na salita.'
          : 'Could not publish your feedback. Make sure you are signed in and keep wording respectful.',
      });
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleSharePortal = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'SHS Exit — College Pathways & University Directory | MMDBCSI',
          text: 'Explore Grade 12 SHS tracks, college courses, TESDA options, and Bataan/Pampanga schools.',
          url: shareUrl,
        });
        showToast(fil ? 'Naibahagi na ang SHS Exit link!' : 'Shared SHS Exit link!');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setLinkCopied(true);
      showToast(fil ? 'Nakopya ang link ng SHS Exit!' : 'SHS Exit link copied!');
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => {
        setLinkCopied(false);
        shareTimerRef.current = null;
      }, 2600);
    }
  };

  return (
    <div className="relative overflow-x-clip">
      {/* First Fold: Untouched Interactive Hero Wheel -> Layered Overlapping Title -> Vertical iOS 26 Liquid-Glass Cards */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100svh-58px)] sm:min-h-[calc(100svh-66px)] max-w-6xl flex-col justify-start lg:justify-center px-3.5 pt-0 pb-24 sm:px-6 sm:pt-1 sm:pb-12 lg:pt-0 lg:pb-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-start lg:justify-center text-center">
          <HeroInfographic
            courseProfileCount={courseProfileCount}
            tesdaQualificationCount={tesdaQualificationCount}
            careerPathCount={careerPathCount}
            onNavigateHash={onNavigateHash}
          >
            <div className="mx-auto flex w-full flex-col items-center text-center">
              {/* Layered 3 Hero Texts overlapping lower edge of the interactive hero wheel */}
              <div className="pointer-events-none mx-auto flex max-w-2xl flex-col items-center rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(54,32,16,0.72)_0%,rgba(54,32,16,0.4)_58%,transparent_86%)] px-3 py-1">
                <p className="font-sans text-[11px] sm:text-xs font-extrabold tracking-[0.2em] uppercase text-[#F4B400] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  {t.home.kicker}
                </p>

                <h1
                  className={`mt-1 font-display font-extrabold leading-[1.06] tracking-[-0.032em] text-[#FFFDF9] drop-shadow-[0_4px_18px_rgba(18,10,4,0.92)] ${
                    fil
                      ? 'max-w-[19ch] sm:max-w-[22ch] text-balance text-[clamp(1.5rem,5.9vw,3.15rem)]'
                      : 'whitespace-nowrap text-[clamp(1.62rem,6.8vw,3.35rem)]'
                  }`}
                >
                  {t.home.heroTitle}
                </h1>

                <p className="mt-1.5 max-w-lg sm:max-w-none text-[11.5px] sm:text-[13px] font-semibold leading-snug text-[#FDE68A] tabular-nums drop-shadow-[0_2px_6px_rgba(18,10,4,0.92)]">
                  {withCourseCount(t.home.heroProofLine)}
                </p>
              </div>

              {/* Hero Curriculum Selection */}
              <div className="pointer-events-auto mt-2.5 w-full max-w-[440px] sm:mt-3 sm:max-w-[480px]">
                <div className="mx-auto flex w-full items-center justify-center gap-3 px-2">
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F4B400]/45 to-[#F4B400]/80"
                  />
                  <h2 className="shrink-0 text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FDE68A] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                    {t.home.curriculumHeading}
                  </h2>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-l from-transparent via-[#F4B400]/45 to-[#F4B400]/80"
                  />
                </div>

                {/* Tactile Liquid Glass Showcase Box with sweeping amber-gold & obsidian curves */}
                <div className="ios-curriculum-tray mt-2 rounded-[26px] sm:rounded-[28px] p-2 sm:p-3">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 480 240"
                    preserveAspectRatio="xMidYMid slice"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <radialGradient id="tray-sun-bloom" cx="28%" cy="20%" r="70%">
                        <stop offset="0%" stopColor="#8F530A" stopOpacity="0.86" />
                        <stop offset="48%" stopColor="#4F2B07" stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#140B05" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="tray-amber-sweep" x1="0%" y1="0%" x2="92%" y2="100%">
                        <stop offset="0%" stopColor="#854B0B" stopOpacity="0.78" />
                        <stop offset="52%" stopColor="#4A2707" stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#140B05" stopOpacity="0.28" />
                      </linearGradient>
                      <linearGradient id="tray-dark-wave" x1="25%" y1="15%" x2="100%" y2="95%">
                        <stop offset="0%" stopColor="#140B05" stopOpacity="0.94" />
                        <stop offset="100%" stopColor="#2A170B" stopOpacity="0.76" />
                      </linearGradient>
                    </defs>

                    {/* Warm sunlit radial glow on top-left -> middle */}
                    <rect width="480" height="240" fill="url(#tray-sun-bloom)" />

                    {/* Sweeping geometric bronze-amber ribbon curve (refracts visibly behind translucent glass) */}
                    <path
                      d="M -20 -10 C 120 10, 265 48, 305 245 L -20 245 Z"
                      fill="url(#tray-amber-sweep)"
                    />

                    {/* Crisp contrasting dark obsidian arc cutting across bottom-right */}
                    <path
                      d="M 195 245 C 215 112, 315 36, 495 16 L 495 245 Z"
                      fill="url(#tray-dark-wave)"
                    />

                    {/* Luminous golden wave ribbons so glass refraction visibly bends lines underneath */}
                    <path
                      d="M -10 154 C 132 108, 250 132, 490 54"
                      fill="none"
                      stroke="#F4B400"
                      strokeOpacity="0.44"
                      strokeWidth="2.2"
                    />
                    <path
                      d="M 195 245 C 215 112, 315 36, 495 16"
                      fill="none"
                      stroke="#FDE68A"
                      strokeOpacity="0.4"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="388"
                      cy="62"
                      r="54"
                      fill="none"
                      stroke="#F4B400"
                      strokeOpacity="0.24"
                      strokeWidth="1.2"
                      strokeDasharray="3 5"
                    />
                    <circle
                      cx="108"
                      cy="182"
                      r="68"
                      fill="none"
                      stroke="#FDE68A"
                      strokeOpacity="0.16"
                      strokeWidth="1.1"
                    />
                  </svg>

                  <div className="relative z-10 flex flex-col gap-2 sm:gap-2.5">
                    {/* 1. Strengthened SHS — Calmer Muted Honey-Ochre Liquid Glass */}
                    <button
                      type="button"
                      onPointerEnter={() => preloadRouteView('tracks')}
                      onTouchStart={() => preloadRouteView('tracks')}
                      onFocus={() => preloadRouteView('tracks')}
                      onClick={onStartExplore}
                      className="ios-glass-btn-gold group relative flex w-full min-h-[60px] sm:min-h-[68px] items-center justify-between gap-2.5 sm:gap-3 overflow-hidden rounded-[22px] px-3 py-2 sm:px-4 sm:py-2.5 text-left text-[#FFFDF9] cursor-pointer"
                    >
                      <span className="relative z-10 flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-[13px] bg-[#F4B400]/22 border border-[#FDE68A]/45 text-[#FDE68A] shadow-[inset_0_1px_0_rgba(255,248,230,0.22)] transition-transform duration-200 group-hover:scale-105">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            aria-hidden="true"
                          >
                            <path
                              d="M5 17.5V7.5L10.5 4.5V14.5L5 17.5Z"
                              fill="currentColor"
                              fillOpacity="0.95"
                            />
                            <path
                              d="M13.5 19.5V9.5L19 6.5V16.5L13.5 19.5Z"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FDE68A]">
                            {fil ? 'Bagong 2 Track' : 'New 2 Tracks'}
                          </span>
                          <span className="mt-0.5 block font-display text-[14.5px] sm:text-[16.5px] font-extrabold leading-tight tracking-[-0.015em] text-[#FFFDF9]">
                            {t.home.btnExplore}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] sm:text-[11.5px] font-semibold text-[#FFF6E5]/90">
                            {t.home.strengthenedSummary}
                          </span>
                        </span>
                      </span>

                      <span className="relative z-10 flex h-8.5 w-8.5 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-white/16 border border-white/25 text-[#FFFDF9] transition-transform duration-200 group-hover:translate-x-0.5">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>

                    {/* 2. Previous Curriculum Pathways — Soft Smoked Obsidian-Pearl Liquid Glass */}
                    <button
                      type="button"
                      onPointerEnter={() => preloadRouteView('strands')}
                      onTouchStart={() => preloadRouteView('strands')}
                      onFocus={() => preloadRouteView('strands')}
                      onClick={onOpenPreviousPathways}
                      className="ios-glass-btn-clear group relative flex w-full min-h-[60px] sm:min-h-[68px] items-center justify-between gap-2.5 sm:gap-3 overflow-hidden rounded-[22px] px-3 py-2 sm:px-4 sm:py-2.5 text-left text-[#FFFDF9] cursor-pointer"
                    >
                      <span className="relative z-10 flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-[13px] bg-white/14 border border-white/28 text-[#FFFDF9] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-200 group-hover:scale-105">
                          <Compass className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FDE68A]">
                            {fil ? '10 Dating Strand' : '10 Classic Strands'}
                          </span>
                          <span className="mt-0.5 block truncate font-display text-[14.25px] sm:text-[16.5px] font-extrabold leading-tight tracking-[-0.02em] text-[#FFFDF9]">
                            {t.strands.breadcrumbCurrent}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] sm:text-[11.5px] font-semibold text-[#F5E6D3]/90">
                            ABM · HUMSS · STEM · TVL · Sports
                          </span>
                        </span>
                      </span>

                      <span className="relative z-10 flex h-8.5 w-8.5 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-white/14 border border-white/25 text-[#FFFDF9] transition-transform duration-200 group-hover:translate-x-0.5">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  </div>

                  {/* 3. Secondary Action Row: Unified Subpage Liquid-Glass Pill Buttons (Tutorial + Commute & Fares + Saved) */}
                  <div className="relative z-10 mt-2.5 sm:mt-3 flex items-center justify-center gap-2 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={onOpenTutorial}
                      className="ios26-btn-gold inline-flex min-h-[44px] sm:min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] sm:text-sm font-bold text-[#231710] whitespace-nowrap cursor-pointer"
                    >
                      <HelpCircle
                        className="h-4 w-4 text-[#382314] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.home.btnTutorial}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onOpenCommute}
                      className="ios26-btn-bronze inline-flex min-h-[44px] sm:min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] sm:text-sm font-bold text-white whitespace-nowrap cursor-pointer"
                    >
                      <Bus
                        className="h-4 w-4 text-[#FDE68A] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.home.btnCommute}</span>
                    </button>

                    {savedCount > 0 && (
                      <button
                        type="button"
                        onPointerEnter={() => preloadRouteView('shortlist-modal')}
                        onTouchStart={() => preloadRouteView('shortlist-modal')}
                        onFocus={() => preloadRouteView('shortlist-modal')}
                        onClick={onOpenShortlist}
                        aria-label={
                          fil
                            ? `Buksan ang ${savedCount} naka-save na kurso`
                            : `Open ${savedCount} saved courses`
                        }
                        title={fil ? `Naka-save (${savedCount})` : `Saved (${savedCount})`}
                        className="ios26-btn-clear-dark inline-flex h-[44px] w-[44px] sm:h-[46px] sm:w-[46px] shrink-0 items-center justify-center rounded-full text-[#FFFDF9] cursor-pointer"
                      >
                        <Bookmark
                          className="h-[18px] w-[18px] text-[#FFFDF9] fill-[#FFFDF9]/15"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </div>

                {/* Subtle Interactive Scroll-for-More Cue (sits cleanly in breathing gap above Exits) */}
                <div className="mt-2.5 flex justify-center sm:mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('home-exits-overview')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="ios26-btn-light group inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-[#382314] cursor-pointer"
                  >
                    <span>{fil ? 'Mag-scroll para sa iba' : 'Scroll for more'}</span>
                    <ChevronDown
                      className="scroll-cue h-3.5 w-3.5 text-[#9A6B00]"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </HeroInfographic>
        </div>
      </section>

      {/* REDESIGNED HOMEPAGE BELOW HERO: Refined Minimal-Editorial Layout Combining Warm Brown Reference Cards + Liquid Glass Cards */}
      <section
        id="home-exits-overview"
        aria-labelledby="home-showcase-heading"
        className="below-fold-section relative z-10 scroll-mt-16 pt-2 pb-12 sm:pt-4 sm:pb-16"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* 1. Editorial Header + Asymmetric 4 Post-SHS Exits Showcase */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#5C3A21]/12 pb-5">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#9A6B00]">
                  <CompassNorthStarIcon className="h-4.5 w-4.5" />
                  <span>
                    {fil
                      ? '4 Opisyal na DepEd SHS Exits'
                      : '4 Official DepEd SHS Exits'}
                  </span>
                </p>
                <h2
                  id="home-showcase-heading"
                  className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#231710] sm:text-3xl"
                >
                  {t.home.showcaseIntroTitle}
                </h2>
              </div>

              <p className="font-sans text-xs font-semibold text-[#5C4738] tabular-nums">
                {courseProfileCount} Courses · 20 Schools · 18 TESDA Certs · 2 Provinces
              </p>
            </div>

            {/* Featured Warm School-Brown Reference Card (Exit 01 · Higher Education) — Exact Visual Language from Reference Screenshot */}
            <motion.article
              {...cardScrollRevealProps(0)}
              className="ios-glass-dark relative mt-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2D1A0E] via-[#3A2312] to-[#4A2E1A] text-[#FFFDF9]"
            >
              {/* Warm sunlit bronze aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 86% 24%, rgba(253, 230, 138, 0.16) 0%, rgba(202, 138, 4, 0.08) 42%, transparent 74%)',
                }}
              />

              {/* Subtle orbital compass motif on right edge (matching TrackSelection reference card) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 340 220"
                fill="none"
                className="pointer-events-none absolute right-0 bottom-0 h-56 w-80 text-[#F4B400]/15"
              >
                <ellipse
                  cx="248"
                  cy="112"
                  rx="105"
                  ry="44"
                  transform="rotate(-24 248 112)"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <ellipse
                  cx="248"
                  cy="112"
                  rx="105"
                  ry="44"
                  transform="rotate(24 248 112)"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                />
                <path
                  d="M248 84 Q252 108 276 112 Q252 116 248 140 Q244 116 220 112 Q244 108 248 84 Z"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
              </svg>

              <div className="relative z-10 grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#FDE68A]">
                    <GradCapDiplomaIcon className="h-5 w-5 shrink-0" />
                    <span>
                      {fil
                        ? 'Exit 01 · Kolehiyo at Unibersidad'
                        : 'Exit 01 · Higher Education & Degrees'}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.025em] text-[#FFFDF9] sm:text-3xl">
                    {fil
                      ? 'Mag-compare ng Kolehiyo, Tuition, at Libreng RA 10931'
                      : 'Compare Colleges, Tuition Fees & Free RA 10931'}
                  </h3>

                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#F5E6D3]/90 sm:text-base">
                    {fil
                      ? `Tuklasin ang ${courseProfileCount} college courses mula Dentistry hanggang Engineering at Nursing, kasama ang tinatayang tuition, admissions email, Facebook pages, at public campuses sa Bataan at Pampanga.`
                      : `Explore ${courseProfileCount} degrees from Dentistry and Nursing to Engineering and IT across 20 Bataan and Pampanga schools, complete with estimated private tuition, RA 10931 public campuses, and official admissions contacts.`}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'universities' })}
                      className="ios26-btn-gold inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-[#231710] cursor-pointer"
                    >
                      <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {fil
                          ? 'Tingnan ang 20 Paaralan'
                          : 'Browse 20 Schools & Tuition'}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onStartExplore}
                      className="ios26-btn-clear-dark inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFDF9] cursor-pointer"
                    >
                      <Layers className="h-4 w-4 text-[#FDE68A] shrink-0" aria-hidden="true" />
                      <span>
                        {fil ? 'Gabay sa Tracks' : 'Pick SHS Track First'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Clean Unboxed Ledger Strip */}
                <dl className="grid grid-cols-3 gap-3 border-t border-[#FDE68A]/20 pt-5 lg:col-span-4 lg:grid-cols-1 lg:gap-3.5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
                  <div>
                    <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                      {fil ? 'Mga Kurso' : 'Degree Profiles'}
                    </dt>
                    <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-2">
                      <span className="font-display text-xl font-extrabold text-[#FDE68A] tabular-nums">
                        {courseProfileCount}
                      </span>
                      <span className="text-[11px] font-medium text-[#F5E6D3]/85">
                        PRC &amp; Non-Board
                      </span>
                    </dd>
                  </div>

                  <div className="lg:border-t lg:border-[#FDE68A]/15 lg:pt-3">
                    <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                      {fil ? 'Pampublikong Campus' : 'Free Tuition Campuses'}
                    </dt>
                    <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-2">
                      <span className="font-display text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                        07
                      </span>
                      <span className="text-[11px] font-medium text-[#F5E6D3]/85">
                        RA 10931 SUCs/LUCs
                      </span>
                    </dd>
                  </div>

                  <div className="lg:border-t lg:border-[#FDE68A]/15 lg:pt-3">
                    <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                      {fil ? 'Saklaw na Lalawigan' : 'Regional Coverage'}
                    </dt>
                    <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-2">
                      <span className="font-display text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                        20
                      </span>
                      <span className="text-[11px] font-medium text-[#F5E6D3]/85">
                        Bataan &amp; Pampanga
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </motion.article>

            {/* Exits 02, 03, 04: Liquid-Glass Architectural Cards Grid (.ios-card specular rim + top light-yellow sheen) */}
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {[
                {
                  id: 'exit-tesda',
                  step: 'EXIT 02',
                  title: fil ? 'TESDA NC II & Credit' : 'TESDA Skills & Ladderized',
                  desc: fil
                    ? 'Libreng pagsasanay (UAQTEA / TWSP), NC II–III, at mga credit bridge patungong college degree.'
                    : 'Short-term NC II/III training, free TVET scholarship guides, and PQF 5 diploma-to-degree credit bridges.',
                  meta: '18 Certs · Centers & Grants',
                  cta: fil ? 'Buksan ang TESDA' : 'Explore TESDA Hub',
                  Icon: TesdaWrenchGearIcon,
                  route: { view: 'tesda' } as AppRoute,
                  btnClass: 'ios26-btn-bronze text-white',
                  arrowClass: 'text-[#FDE68A]',
                },
                {
                  id: 'exit-employment',
                  step: 'EXIT 03',
                  title: fil ? 'Direktang Trabaho' : 'Immediate Employment',
                  desc: fil
                    ? 'Mga opisyal na portal ng hiring, PESO, DOLE JobStart, at mga trabaho sa AFAB Mariveles at Clark.'
                    : 'Entry-level job openings, DOLE JobStart, municipal PESO desks, and AFAB Mariveles / Clark Freeport hubs.',
                  meta: 'AFAB · Clark · DOLE PESO',
                  cta: fil ? 'Tingnan ang Trabaho' : 'View Job Pathways',
                  Icon: CareerBriefcaseIcon,
                  route: { view: 'work-business', exitType: 'employment' } as AppRoute,
                  btnClass: 'ios26-btn-dark text-white',
                  arrowClass: 'text-[#FDE68A]',
                },
                {
                  id: 'exit-business',
                  step: 'EXIT 04',
                  title: fil ? 'Pagnenegosyo at Grants' : 'Youth Business & Grants',
                  desc: fil
                    ? 'Tulong mula sa DTI Negosyo Center, DA Young Farmers Challenge, at DOST starter kits.'
                    : 'Micro-enterprise mentoring, DTI Negosyo Centers, DA youth agri-grants, and starter business guides.',
                  meta: 'DTI · DA · DOST Support',
                  cta: fil ? 'Buksan ang Negosyo' : 'Explore Business Grants',
                  Icon: MoraTriquetraIcon,
                  route: { view: 'work-business', exitType: 'entrepreneurship' } as AppRoute,
                  btnClass: 'ios26-btn-gold text-[#231710]',
                  arrowClass: 'text-[#3B2312]',
                },
              ].map((card, cardIdx) => {
                const Motif = card.Icon;
                return (
                  <motion.article
                    key={card.id}
                    {...cardScrollRevealProps(cardIdx + 1)}
                    className="ios-card flex flex-col justify-between overflow-hidden rounded-[24px] p-5 sm:p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#9A6B00]">
                            {card.step}
                          </span>
                          <p className="mt-0.5 text-[11px] font-semibold text-[#6B5342]">
                            {card.meta}
                          </p>
                        </div>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB] p-1.5">
                          <Motif className="h-8 w-8" />
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-extrabold tracking-[-0.02em] text-[#231710]">
                        {card.title}
                      </h3>

                      <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#433227]">
                        {card.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      onPointerEnter={() => preloadRouteView(card.route.view)}
                      onTouchStart={() => preloadRouteView(card.route.view)}
                      onFocus={() => preloadRouteView(card.route.view)}
                      onClick={() => onNavigate(card.route)}
                      className={`${card.btnClass} mt-5 inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-full px-4.5 py-2.5 text-xs font-bold cursor-pointer`}
                    >
                      <span>{card.cta}</span>
                      <ArrowRight className={`h-4 w-4 shrink-0 ${card.arrowClass}`} aria-hidden="true" />
                    </button>
                  </motion.article>
                );
              })}
            </div>
          </div>

          {/* 2. Liquid Glass Curriculum Split Panel + Utility Strip (No nested slop, clean hairlines) */}
          <motion.div
            {...cardScrollRevealProps(0)}
            className="ios-glass overflow-hidden rounded-[28px] shadow-[0_14px_34px_-18px_rgba(59,35,18,0.16)]"
          >
            <div className="grid divide-y divide-[#5C3A21]/12 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* Left: Strengthened SHS */}
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#9A6B00]">
                    {fil ? 'Curriculumn ng 2026+' : 'Curriculum Option A'}
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold tracking-[-0.02em] text-[#231710] sm:text-2xl">
                    {t.home.btnExplore}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#433227]">
                    {fil
                      ? 'Galugarin ang Academic Track (5 clusters) at TechPro Track (10 clusters) para sa mga incoming o pilot Grade 12 cohorts.'
                      : 'Navigate by the two core tracks—Academic (5 elective clusters) and Technical-Professional (10 elective clusters)—with direct college & TESDA alignment.'}
                  </p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={onStartExplore}
                    className="ios26-btn-gold inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-[#231710] cursor-pointer"
                  >
                    <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{fil ? 'Buksan ang Mga Track' : 'Explore 2 Tracks & 15 Clusters'}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Right: Previous Curriculum Strands */}
              <div className="flex flex-col justify-between bg-[#FFFDF9]/55 p-6 sm:p-8">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#5C3A21]">
                    {fil ? 'Lumang SHS Curriculum' : 'Curriculum Option B'}
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold tracking-[-0.02em] text-[#231710] sm:text-2xl">
                    {t.strands.breadcrumbCurrent}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#433227]">
                    {fil
                      ? 'Para sa kasalukuyang Grade 12 sa ABM, HUMSS, STEM, GAS, TVL (HE, ICT, AFA, IA), Sports, at Arts & Design.'
                      : 'Built for Grade 12 cohorts under ABM, HUMSS, STEM, GAS, TVL (HE, ICT, AFA, IA), Sports Track, and Arts & Design Track.'}
                  </p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={onOpenPreviousPathways}
                    className="ios26-btn-stone inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-[#331F12] cursor-pointer"
                  >
                    <Layers className="h-4 w-4 text-[#9A6B00] shrink-0" aria-hidden="true" />
                    <span>{fil ? 'Tingnan ang 10 Strands' : 'Browse All 10 Classic Strands'}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Clean 3-column Utility Footer Strip (Schools · TESDA · Compare & Print QR) */}
            <div className="grid divide-y divide-[#5C3A21]/10 border-t border-[#5C3A21]/12 bg-[#FAF4E8]/75 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'universities' })}
                className="group flex items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FFFBEB] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6B00]">
                    Bataan &amp; Pampanga
                  </p>
                  <p className="mt-0.5 font-display text-sm font-extrabold text-[#231710]">
                    {fil ? 'Tuition at Free Ed' : 'Tuition & Free RA 10931'}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#5C3A21] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ view: 'tesda' })}
                className="group flex items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FFFBEB] cursor-pointer"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <NcCertificateBadgeIcon className="h-8 w-8 shrink-0" />
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6B00]">
                      TESDA Centers
                    </p>
                    <p className="mt-0.5 font-display text-sm font-extrabold text-[#231710]">
                      {fil ? 'NC II / Diploma Bridge' : 'NC II & Free TVET Guide'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#5C3A21] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={savedCount > 0 ? onOpenShortlist : onOpenQrPoster}
                className="group flex items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#FFFBEB] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A6B00]">
                    {savedCount > 0 ? `${savedCount} Saved` : 'Tools & Print'}
                  </p>
                  <p className="mt-0.5 font-display text-sm font-extrabold text-[#231710]">
                    {savedCount > 0
                      ? fil
                        ? 'Ikumpara ang Saved'
                        : 'Compare Shortlist Costs'
                      : fil
                        ? 'I-print ang School QR'
                        : 'Print Hallway QR Poster'}
                  </p>
                </div>
                <QrCode className="h-4 w-4 shrink-0 text-[#5C3A21] transition-transform group-hover:scale-110" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          {/* 3. Closing Warm School-Brown Reference Banner */}
          <motion.div
            {...cardScrollRevealProps(1)}
            className="ios-glass-dark relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2D1A0E] via-[#3A2312] to-[#4A2E1A] px-6 py-9 text-center text-[#FFFDF9] shadow-[0_18px_40px_-16px_rgba(59,35,18,0.42)] sm:px-10"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 600 180"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle cx="54" cy="36" r="64" stroke="#F4B400" strokeWidth="1" strokeDasharray="3 6" />
              <circle cx="546" cy="144" r="78" stroke="#FDE68A" strokeWidth="1" strokeDasharray="4 7" />
              <path d="M 526 36 Q 529 44 537 46 Q 529 48 526 56 Q 523 48 515 46 Q 523 44 526 36 Z" fill="#FDE68A" />
            </svg>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-4 opacity-35"
            >
              <JoestarBirthmarkIcon className="h-5 w-5" />
            </span>

            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FDE68A]">
                MMDBCSI · Grade 12 Readiness
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl">
                {t.home.closingTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#F5E6D3]/90 sm:text-base">
                {t.home.closingSub}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onPointerEnter={() => preloadRouteView('tracks')}
                  onTouchStart={() => preloadRouteView('tracks')}
                  onFocus={() => preloadRouteView('tracks')}
                  onClick={onStartExplore}
                  className="ios26-btn-gold inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm sm:text-base font-bold text-[#231710] cursor-pointer"
                >
                  <span>{t.home.closingCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenQrPoster}
                  className="ios26-btn-clear-dark inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-[#FFFDF9] cursor-pointer"
                >
                  <QrCode className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
                  <span>{fil ? 'School QR Poster' : 'Print School QR Poster'}</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* 4. Community Feedback, Verified Google Reviews & Moderator Queue */}
          <section
            ref={feedbackSectionRef}
            id="student-feedback"
            aria-labelledby="home-feedback-heading"
            className="below-fold-section ios-glass-soft scroll-mt-20 sm:scroll-mt-24 rounded-[28px] p-6 shadow-[0_16px_38px_-18px_rgba(59,35,18,0.14)] sm:p-9"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#5C3A21]/10 pb-5">
              <div>
                <p className="font-sans text-xs font-bold uppercase tracking-wider text-[#9A6B00]">
                  {fil ? 'Suporta at Rating ng Komunidad' : 'Community Reviews & Ratings'}
                </p>
                <h2
                  id="home-feedback-heading"
                  className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] text-[#231710] sm:text-3xl"
                >
                  {fil
                    ? 'Mga Feedback at Star Rating'
                    : 'Student Feedback & Star Ratings'}
                </h2>
              </div>

              {!authUser && (
                <div className="flex flex-wrap items-center gap-2">
                  {!remoteSyncStarted && (
                    <button
                      type="button"
                      onClick={ensureRemoteSync}
                      className="ios26-btn-stone inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#433227] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                      <span>{fil ? 'I-sync ang Reviews' : 'Sync Live Reviews'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      ensureRemoteSync();
                      authPanelRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      });
                    }}
                    className="ios26-btn-light inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#5C3A21] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                    <span>{fil ? 'Magsulat ng Review' : 'Write a Review'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Play Store Rating Overview: Giant Score + Clickable 5-to-1 Star Breakdown */}
            <div className="mt-5 grid gap-5 rounded-2xl border border-[#5C3A21]/12 bg-[#FFFDF9]/80 p-4 sm:grid-cols-12 sm:items-center sm:p-5">
              <div className="flex items-center gap-4 sm:col-span-4 sm:flex-col sm:items-start sm:gap-1.5 sm:border-r sm:border-[#5C3A21]/10 sm:pr-5">
                <span className="font-display text-4xl font-extrabold leading-none tracking-[-0.03em] text-[#231710] tabular-nums sm:text-5xl">
                  {summary.total === 0 ? '0.0' : summary.average.toFixed(1)}
                </span>
                <div>
                  <StarRow rating={summary.total === 0 ? 0 : summary.average} size="md" />
                  <p className="mt-1 text-xs font-semibold text-[#5C4738] tabular-nums">
                    {summary.total}{' '}
                    {summary.total === 1
                      ? fil
                        ? 'na-verify na review'
                        : 'verified review'
                      : fil
                        ? 'mga na-verify na review'
                        : 'verified reviews'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-8">
                {summary.distribution.map((bucket) => {
                  const isActiveFilter = starFilter === bucket.star;
                  return (
                    <button
                      key={bucket.star}
                      type="button"
                      onClick={() => {
                        setStarFilter((prev) => (prev === bucket.star ? null : bucket.star));
                        setShowAllReviews(false);
                      }}
                      aria-pressed={isActiveFilter}
                      aria-label={`Filter by ${bucket.star} star reviews (${bucket.count})`}
                      className={`group flex w-full items-center gap-2.5 rounded-lg px-2 py-1 text-left transition-colors cursor-pointer ${
                        isActiveFilter
                          ? 'bg-[#FEF3C7]/85 ring-1 ring-[#D99B00]/60'
                          : 'hover:bg-[#FAF4E8]'
                      }`}
                    >
                      <span className="inline-flex w-8 shrink-0 items-center justify-end gap-0.5 text-xs font-bold text-[#231710] tabular-nums">
                        <span>{bucket.star}</span>
                        <Star className="h-3 w-3 fill-[#F4B400] text-[#D99B00]" aria-hidden="true" />
                      </span>
                      <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-[#5C3A21]/10">
                        <span
                          className="block h-full rounded-full bg-[#D99B00] transition-[width] duration-300"
                          style={{ width: `${bucket.percent}%` }}
                        />
                      </span>
                      <span className="w-10 shrink-0 text-right text-[11px] font-semibold text-[#5C4738] tabular-nums">
                        {bucket.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {isAdmin && (
              <div className="mt-5 rounded-2xl border-[1.5px] border-[#D99B00]/50 bg-[#FFFBEB]/95 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5C3A21]/15 pb-3">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-extrabold text-[#231710]">
                      Moderator Review Controls ({adminRecords.length} stored in database)
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void refreshAdminRecords()}
                      disabled={adminLoading || Boolean(adminBusyAction)}
                      className="ios26-btn-light inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${adminLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Refresh Queue</span>
                    </button>

                    {adminRecords.length > 0 && !confirmDeleteAll && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAll(true)}
                        disabled={Boolean(adminBusyAction)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#9A3412]/40 bg-[#FEE2E2] px-3 py-1.5 text-xs font-bold text-[#9A3412] hover:bg-[#FECACA] disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete All Feedback</span>
                      </button>
                    )}

                    {confirmDeleteAll && (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleAdminDeleteAll()}
                          disabled={adminBusyAction === '__all__'}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#9A3412] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#7C2D12] disabled:opacity-60"
                        >
                          <span>
                            {adminBusyAction === '__all__' ? 'Deleting...' : 'Confirm Delete All'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAll(false)}
                          className="ios26-btn-light inline-flex min-h-[38px] items-center rounded-full px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {adminError && (
                  <p className="mt-2 text-xs font-semibold text-[#9A3412]">{adminError}</p>
                )}

                {adminRecords.length === 0 ? (
                  <p className="mt-3 text-xs font-medium text-[#5C4738]">
                    No feedback documents remain in the database.
                  </p>
                ) : (
                  <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                    {adminRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#5C3A21]/15 bg-[#FFFDF9] p-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#231710]">{rec.author}</span>
                            <span className="text-[#9A6B00]">({rec.sectionOrRole})</span>
                            <span className="rounded bg-[#FAF4E8] px-1.5 py-0.5 text-[10px] font-bold text-[#5C3A21]">
                              {rec.schemaVersion >= 2 ? 'v2 Live' : 'v1 Hidden Legacy'}
                            </span>
                            {rec.flaggedByFilter && (
                              <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-[10px] font-bold text-[#9A3412]">
                                Flagged Profanity
                              </span>
                            )}
                          </div>
                          <p className="mt-1 break-words text-[#433227]">“{rec.comment}”</p>
                          <p className="mt-0.5 text-[10px] text-[#756153]">
                            {rec.rating}/5 · {rec.createdAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleAdminDeleteOne(rec.id)}
                          disabled={adminBusyAction === rec.id}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#9A3412]/35 bg-[#FEE2E2] px-3 py-1 text-xs font-bold text-[#9A3412] hover:bg-[#FECACA] disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{adminBusyAction === rec.id ? '...' : 'Delete'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Left Column: Play Store Filter/Sort Controls, Interactive Student Reviews + Share & Support */}
              <div className="space-y-4 lg:col-span-7">
                {feedbackEntries.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label={fil ? 'Ayusin ang mga review' : 'Sort reviews'}
                      className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
                    >
                      {(
                        [
                          { id: 'helpful', en: 'Most Helpful', enShort: 'Helpful', fil: 'Nakatulong' },
                          { id: 'newest', en: 'Newest', enShort: 'Newest', fil: 'Pinakabago' },
                          { id: 'highest', en: 'Highest', enShort: 'Highest', fil: 'Mataas' },
                          { id: 'lowest', en: 'Lowest', enShort: 'Lowest', fil: 'Mababa' },
                        ] as const
                      ).map((opt) => {
                        const active = sortBy === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSortBy(opt.id)}
                            aria-pressed={active}
                            className={`inline-flex min-h-[34px] sm:min-h-[36px] items-center justify-center rounded-full px-2 sm:px-3.5 py-1 text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'ios26-btn-gold text-[#231710]'
                                : 'ios26-btn-stone text-[#433227]'
                            }`}
                          >
                            {fil ? (
                              opt.fil
                            ) : opt.id === 'helpful' ? (
                              <>
                                <span className="sm:hidden">{opt.enShort}</span>
                                <span className="hidden sm:inline">{opt.en}</span>
                              </>
                            ) : (
                              opt.en
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {starFilter !== null && (
                      <button
                        type="button"
                        onClick={() => setStarFilter(null)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#D99B00]/50 bg-[#FFFBEB] px-3 py-1 text-xs font-bold text-[#9A6B00] hover:bg-[#FEF3C7] cursor-pointer"
                      >
                        <span>
                          {starFilter}★ · {fil ? 'I-clear' : 'Show all'}
                        </span>
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}

                {feedbackEntries.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#5C3A21]/25 bg-[#FFFDF9]/85 p-5 text-center">
                    <p className="font-display text-sm font-bold text-[#231710]">
                      {fil
                        ? 'Wala pang naka-publish na review sa ngayon.'
                        : 'No published reviews yet.'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                      {fil
                        ? 'Kailangan ang Google Sign-In para maging ligtas at magalang ang feedback.'
                        : 'Verified Google Sign-In is required to share a review, vote helpfulness, or edit your own post.'}
                    </p>
                  </div>
                ) : filteredReviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#5C3A21]/25 bg-[#FFFDF9]/85 p-5 text-center">
                    <p className="font-display text-sm font-bold text-[#231710]">
                      {fil
                        ? `Walang review na may ${starFilter} star sa ngayon.`
                        : `No ${starFilter}-star reviews yet.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStarFilter(null)}
                      className="ios26-btn-stone mt-3 inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-xs font-bold text-[#231710] cursor-pointer"
                    >
                      {fil ? 'Tingnan lahat ng review' : 'Show all ratings'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleReviews.map((entry) => {
                      const isOwner = Boolean(
                        authUser &&
                          authUser.emailVerified &&
                          entry.authorUid &&
                          authUser.uid === entry.authorUid,
                      );
                      const canDelete = isOwner || isAdmin;
                      const isEditing = editingReviewId === entry.id;
                      const isConfirmingDelete = confirmDeleteId === entry.id;
                      const currentVote = userVotes[entry.id] ?? null;
                      const likes = entry.likeCount ?? 0;
                      const dislikes = entry.dislikeCount ?? 0;
                      const busyVote = voteBusyId === entry.id;
                      const busyDelete = deleteBusyId === entry.id;

                      return (
                        <article
                          key={entry.id}
                          className="ios-card rounded-2xl p-4 sm:p-5"
                        >
                          {/* Top Author & Rating Header */}
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="font-display text-sm font-bold text-[#231710]">
                                  {entry.author}
                                </span>
                                {isOwner && (
                                  <span className="text-[11px] font-bold text-[#9A6B00]">
                                    · {fil ? 'Iyong review' : 'Your review'}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] font-medium text-[#5C4738]">
                                {entry.sectionOrRole}
                                <span aria-hidden="true"> · </span>
                                <span className="tabular-nums">{entry.createdAt}</span>
                                {entry.updatedAt && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span>
                                      {fil ? 'Na-edit' : 'Edited'} {entry.updatedAt}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {isOwner && !isEditing && (
                                <button
                                  type="button"
                                  onClick={() => startEditingReview(entry)}
                                  aria-label={fil ? 'I-edit ang review' : 'Edit your review'}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#5C3A21]/18 bg-[#FAF4E8] px-3 py-1 text-[11px] font-bold text-[#3E2716] hover:bg-[#FEF3C7] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3 text-[#9A6B00]" aria-hidden="true" />
                                  <span>{fil ? 'I-edit' : 'Edit'}</span>
                                </button>
                              )}

                              {canDelete && !isConfirmingDelete && !isEditing && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingReviewId(null);
                                    setConfirmDeleteId(entry.id);
                                  }}
                                  aria-label={fil ? 'Burahin ang review' : 'Delete review'}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#9A3412]/25 bg-[#FFFDF9] px-3 py-1 text-[11px] font-bold text-[#9A3412] hover:bg-[#FEE2E2] cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  <span>{fil ? 'Burahin' : 'Delete'}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Star Row + Inline Confirm Delete Banner */}
                          {!isEditing && (
                            <div className="mt-2 flex items-center gap-2">
                              <StarRow rating={entry.rating} />
                              <span className="text-[11px] font-bold text-[#5C4738] tabular-nums">
                                {entry.rating}.0
                              </span>
                            </div>
                          )}

                          {isConfirmingDelete && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#9A3412]/30 bg-[#FEF2F2] px-3.5 py-2.5">
                              <p className="text-xs font-bold text-[#9A3412]">
                                {fil
                                  ? 'Sigurado ka bang buburahin ang review na ito?'
                                  : 'Delete this review permanently?'}
                              </p>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyDelete}
                                  onClick={() => void handleDeleteReview(entry)}
                                  className="inline-flex min-h-[34px] items-center rounded-full bg-[#9A3412] px-3.5 py-1 text-xs font-bold text-white hover:bg-[#7C2D12] disabled:opacity-60 cursor-pointer"
                                >
                                  {busyDelete
                                    ? fil
                                      ? 'Binubura...'
                                      : 'Deleting...'
                                    : fil
                                      ? 'Oo, Burahin'
                                      : 'Confirm Delete'}
                                </button>
                                <button
                                  type="button"
                                  disabled={busyDelete}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex min-h-[34px] items-center rounded-full border border-[#5C3A21]/20 bg-white px-3 py-1 text-xs font-bold text-[#433227] hover:bg-[#FAF4E8] cursor-pointer"
                                >
                                  {fil ? 'Kanselahin' : 'Cancel'}
                                </button>
                              </div>
                            </div>
                          )}

                          {isEditing ? (
                            <form
                              onSubmit={(event) => void handleSaveReviewEdit(event, entry)}
                              className="mt-3 space-y-2.5 rounded-xl border border-[#D99B00]/45 bg-[#FFFBEB]/80 p-3.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wide text-[#5C3A21]">
                                  {fil ? 'I-edit ang iyong review' : 'Edit Your Review'}
                                </span>
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((value) => {
                                    const active = value <= (editHoverRating ?? editRating);
                                    return (
                                      <button
                                        key={value}
                                        type="button"
                                        onClick={() => setEditRating(value)}
                                        onMouseEnter={() => setEditHoverRating(value)}
                                        onMouseLeave={() => setEditHoverRating(null)}
                                        aria-label={`Set rating to ${value} stars`}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D99B00]/35 bg-white cursor-pointer"
                                      >
                                        <Star
                                          className={`h-4 w-4 ${
                                            active
                                              ? 'fill-[#F4B400] text-[#D99B00]'
                                              : 'fill-transparent text-[#8B7765]'
                                          }`}
                                          aria-hidden="true"
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="grid gap-2 sm:grid-cols-2">
                                <input
                                  type="text"
                                  maxLength={60}
                                  value={editAuthor}
                                  onChange={(e) => setEditAuthor(e.target.value)}
                                  placeholder="Your Name"
                                  aria-label="Edit display name"
                                  className="min-h-[38px] w-full rounded-xl border border-[#5C3A21]/20 bg-white px-3 py-1.5 text-xs text-[#231710] focus:border-[#D99B00] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  maxLength={60}
                                  value={editSection}
                                  onChange={(e) => setEditSection(e.target.value)}
                                  placeholder="Section / Role"
                                  aria-label="Edit section or role"
                                  className="min-h-[38px] w-full rounded-xl border border-[#5C3A21]/20 bg-white px-3 py-1.5 text-xs text-[#231710] focus:border-[#D99B00] focus:outline-none"
                                />
                              </div>

                              <div>
                                <textarea
                                  rows={3}
                                  maxLength={280}
                                  value={editComment}
                                  onChange={(e) => setEditComment(e.target.value)}
                                  aria-label="Edit review comment"
                                  className="w-full resize-none rounded-xl border border-[#5C3A21]/20 bg-white px-3 py-2 text-xs text-[#231710] focus:border-[#D99B00] focus:outline-none"
                                />
                                <div className="mt-1 flex items-center justify-between text-[11px] text-[#756153] tabular-nums">
                                  <span>{editError ? '' : 'Keep feedback respectful'}</span>
                                  <span>{editComment.length} / 280</span>
                                </div>
                              </div>

                              {editError && (
                                <p role="alert" className="text-xs font-semibold text-[#9A3412]">
                                  {editError}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="submit"
                                  disabled={editSubmitting}
                                  className="ios26-btn-gold inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-[#231710] cursor-pointer disabled:opacity-60"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {editSubmitting
                                      ? fil
                                        ? 'Sine-save...'
                                        : 'Saving...'
                                      : fil
                                        ? 'I-save'
                                        : 'Save Changes'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  disabled={editSubmitting}
                                  onClick={cancelEditingReview}
                                  className="ios26-btn-stone inline-flex min-h-[38px] items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold text-[#433227] cursor-pointer"
                                >
                                  <span>{fil ? 'Kanselahin' : 'Cancel'}</span>
                                </button>
                              </div>
                            </form>
                          ) : (
                            <p className="mt-2.5 text-[13px] leading-relaxed text-[#2F2117] break-words">
                              “{entry.comment}”
                            </p>
                          )}

                          {/* Play Store "Was this helpful?" Like / Dislike Row */}
                          {!isEditing && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#5C3A21]/10 pt-2.5">
                              <span className="text-[11px] font-medium text-[#5C4738]">
                                {likes > 0
                                  ? fil
                                    ? `${likes} ang nagsabing nakatulong`
                                    : `${likes} ${likes === 1 ? 'person found this helpful' : 'people found this helpful'}`
                                  : fil
                                    ? 'Nakatulong ba ang review na ito?'
                                    : 'Was this review helpful?'}
                              </span>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyVote}
                                  onClick={() => void handleToggleVote(entry, 'like')}
                                  aria-pressed={currentVote === 'like'}
                                  aria-label={
                                    fil
                                      ? `Nakatulong (${likes})`
                                      : `Like review (${likes})`
                                  }
                                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-60 ${
                                    currentVote === 'like'
                                      ? 'border-[#D99B00] bg-[#FEF3C7] text-[#78350F]'
                                      : 'border-[#5C3A21]/18 bg-[#FFFDF9] text-[#433227] hover:bg-[#FAF4E8]'
                                  }`}
                                >
                                  <ThumbsUp
                                    className={`h-3.5 w-3.5 ${
                                      currentVote === 'like' ? 'fill-[#F4B400] text-[#9A6B00]' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>{likes}</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={busyVote}
                                  onClick={() => void handleToggleVote(entry, 'dislike')}
                                  aria-pressed={currentVote === 'dislike'}
                                  aria-label={
                                    fil
                                      ? `Hindi nakatulong (${dislikes})`
                                      : `Dislike review (${dislikes})`
                                  }
                                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-60 ${
                                    currentVote === 'dislike'
                                      ? 'border-[#9A3412]/55 bg-[#FEE2E2] text-[#9A3412]'
                                      : 'border-[#5C3A21]/18 bg-[#FFFDF9] text-[#433227] hover:bg-[#FAF4E8]'
                                  }`}
                                >
                                  <ThumbsDown
                                    className={`h-3.5 w-3.5 ${
                                      currentVote === 'dislike' ? 'fill-[#FCA5A5] text-[#9A3412]' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>{dislikes}</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}

                {filteredReviews.length > 6 && (
                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() => setShowAllReviews((prev) => !prev)}
                      className="ios26-btn-stone inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#3E2716] cursor-pointer"
                    >
                      {showAllReviews
                        ? fil
                          ? 'Itago ang iba pang review'
                          : 'Show fewer reviews'
                        : fil
                          ? `Tingnan lahat ng review (${filteredReviews.length})`
                          : `Show all ${filteredReviews.length} reviews`}
                    </button>
                  </div>
                )}

                {/* Support Us Panel */}
                <div className="relative rounded-2xl border border-[#D99B00]/60 bg-[#FFFBEB] p-4 sm:p-5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 bottom-2 opacity-35"
                  >
                    <SaikiKCoffeeJellyIcon className="h-5.5 w-5.5" />
                  </span>
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] border border-[#D99B00]/70 text-[#231710]">
                      <Heart className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-[#231710]">
                        {fil ? 'Suportahan ang SHS Exit' : 'Share & Support SHS Exit'}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#433227]">
                        Built by <strong className="text-[#231710]">{DEVELOPER_CREDITS.section}</strong> of {DEVELOPER_CREDITS.schoolShort}. Help more seniors discover this free guide by sharing it or posting our printable school QR banner.
                      </p>
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleSharePortal}
                          className="ios26-btn-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#231710] cursor-pointer"
                        >
                          {linkCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Link Copied!</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Share SHS Exit</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onOpenQrPoster}
                          className="ios26-btn-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#FFFDF9] cursor-pointer"
                        >
                          <QrCode className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                          <span>Print School QR Poster</span>
                        </button>
                        <button
                          type="button"
                          onClick={onOpenAbout}
                          className="ios26-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#3E2716] cursor-pointer"
                        >
                          <span>Credits &amp; Team</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Authenticated Star Rating Form */}
              <form
                onSubmit={handleSubmitFeedback}
                className="rounded-2xl border border-[#5C3A21]/14 bg-[#FFFDF9]/90 p-4 sm:p-5 lg:col-span-5"
              >
                <h3 className="font-display text-base font-bold text-[#231710]">
                  {fil ? 'Magbigay ng Rating at Feedback' : 'Rate & Leave Feedback'}
                </h3>
                <p className="mt-0.5 text-xs text-[#5C4738]">
                  {fil
                    ? 'Kinakailangan ang Google Sign-In at awtomatikong sinasala ang mga hindi angkop na salita.'
                    : 'Verified Google Sign-In is required; profanity and phonetic sound-alikes are filtered automatically.'}
                </p>

                {/* Google Auth Verification Strip */}
                <div
                  ref={authPanelRef}
                  className="mt-3 rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] p-3"
                >
                  {remoteSyncStarted && !authReady ? (
                    <p className="text-[11px] font-medium text-[#756153]">
                      Checking sign-in status...
                    </p>
                  ) : authUser ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-bold text-[#231710]">
                          Signed in: {authUser.displayName || authUser.email}
                        </p>
                        <p className="text-[10px] font-medium text-[#9A6B00]">
                          {isAdmin ? 'Moderator Account Verified' : 'Verified Reviewer Account'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleGoogleSignOut()}
                        disabled={authBusy}
                        className="ios26-btn-light inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5C4738]">
                        Sign in to post a review
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleGoogleSignIn()}
                        disabled={authBusy}
                        className="ios26-btn-gold inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#231710] disabled:opacity-60 cursor-pointer"
                      >
                        <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-[#5C3A21]">
                    Star Rating
                  </span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = value <= (hoverRating ?? ratingInput);
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            ensureRemoteSync();
                            setRatingInput(value);
                          }}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(null)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          aria-pressed={ratingInput === value}
                          className={`flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer ${
                            active
                              ? 'ios26-btn-amber-soft'
                              : 'ios26-btn-stone'
                          }`}
                        >
                          <Star
                            className={`h-4.5 w-4.5 ${
                              active
                                ? 'fill-[#F4B400] text-[#D99B00]'
                                : 'fill-transparent text-[#8B7765]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                    <span className="ml-1.5 text-xs font-bold text-[#5C3A21] tabular-nums">
                      {ratingInput} / 5
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="home-fb-author"
                      className="block text-[11px] font-bold text-[#5C3A21]"
                    >
                      Name (optional)
                    </label>
                    <input
                      id="home-fb-author"
                      type="text"
                      maxLength={60}
                      value={authorInput}
                      onChange={(e) => setAuthorInput(e.target.value)}
                      placeholder="e.g., Juan D."
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8]/60 px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="home-fb-section"
                      className="block text-[11px] font-bold text-[#5C3A21]"
                    >
                      Section / Role
                    </label>
                    <input
                      id="home-fb-section"
                      type="text"
                      maxLength={60}
                      value={sectionInput}
                      onChange={(e) => setSectionInput(e.target.value)}
                      placeholder="e.g., Gr. 12 St. Stephen"
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8]/60 px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-2.5">
                  <label
                    htmlFor="home-fb-comment"
                    className="block text-[11px] font-bold text-[#5C3A21]"
                  >
                    Your Feedback
                  </label>
                  <textarea
                    id="home-fb-comment"
                    rows={3}
                    maxLength={280}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={
                      authUser
                        ? 'What helped you most, or what should we add next?'
                        : 'Sign in with Google above to share your review...'
                    }
                    className="mt-1 w-full resize-none rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8]/60 px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
                  />
                </div>

                {feedbackNotice && (
                  <p
                    role={feedbackNotice.type === 'error' ? 'alert' : 'status'}
                    className={`mt-2 text-xs font-semibold ${
                      feedbackNotice.type === 'error'
                        ? 'text-[#9A3412]'
                        : 'text-[#9A6B00]'
                    }`}
                  >
                    {feedbackNotice.text}
                  </p>
                )}

                <div className="mt-3.5 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback || !authUser}
                    className="ios26-btn-gold inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-[#231710] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isSubmittingFeedback
                        ? fil
                          ? 'Nagpo-post...'
                          : 'Posting...'
                        : authUser
                          ? 'Submit Feedback'
                          : 'Sign in Required'}
                    </span>
                  </button>
                  <a
                    href={buildDeveloperMailto({
                      rating: ratingInput,
                      author: authorInput,
                      sectionOrRole: sectionInput,
                      comment: commentInput,
                    })}
                    className="ios26-btn-stone inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-[#3E2716] cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                    <span>Email the Team</span>
                  </a>
                </div>
              </form>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
