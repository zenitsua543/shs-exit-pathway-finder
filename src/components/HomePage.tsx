import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  REVEAL_VARIANTS,
  SPRING,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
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
  QrCode,
  RefreshCw,
  Send,
  Share2,
  Shield,
  Star,
  Store,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { AppRoute } from '../types/directory';
import { useLanguage } from '../i18n/LanguageContext';
import { ShowcaseArtwork } from './StrandArtwork';
import { HeroInfographic } from './HeroInfographic';
import {
  JoestarBirthmarkIcon,
  MoraTriquetraIcon,
  SaikiKCoffeeJellyIcon,
  SaikiKLimitersIcon,
  StandArrowIcon,
} from './FandomMotifs';
import { getAllPrograms } from '../utils/directory';
import { copyTextSafely } from '../utils/features';
import {
  DEVELOPER_CREDITS,
  buildDeveloperMailto,
  computeFeedbackSummary,
  loadFeedbackEntries,
  type FeedbackEntry,
} from '../utils/feedback';
import { moderateFeedbackSubmission } from '../utils/feedbackModeration';
import {
  deleteAllFeedbackForAdmin,
  deleteFeedbackById,
  fetchAllFeedbackForAdmin,
  isBootstrapAdminUser,
  signInWithGoogleForFeedback,
  signOutFeedbackUser,
  submitPublicFeedback,
  subscribeFeedbackAuth,
  subscribePublicFeedback,
  type AdminFeedbackRecord,
} from '../utils/feedbackRemote';

interface HomePageProps {
  onStartExplore: () => void;
  onOpenPreviousPathways: () => void;
  onOpenTutorial: () => void;
  onOpenCommute: () => void;
  onOpenShortlist: () => void;
  onOpenQrPoster: () => void;
  onOpenAbout: () => void;
  onNavigate: (route: AppRoute) => void;
  savedCount: number;
}

const IOS_SPRING = SPRING.snappy;

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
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
}

export function HomePage({
  onStartExplore,
  onOpenPreviousPathways,
  onOpenTutorial,
  onOpenCommute,
  onOpenShortlist,
  onOpenQrPoster,
  onOpenAbout,
  onNavigate,
  savedCount,
}: HomePageProps) {
  const { t, lang } = useLanguage();
  const courseProfileCount = getAllPrograms().length;
  const withCourseCount = (value: string) => value.replace(/\b(?:90|96|98|99|106|114)\b/g, String(courseProfileCount));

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

  const [adminRecords, setAdminRecords] = useState<AdminFeedbackRecord[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [adminBusyAction, setAdminBusyAction] = useState<string | null>(null);

  const isAdmin = isBootstrapAdminUser(authUser);

  const refreshAdminRecords = useCallback(async () => {
    if (!isBootstrapAdminUser(authUser)) {
      setAdminRecords([]);
      return;
    }
    setAdminLoading(true);
    setAdminError(null);
    try {
      const rows = await fetchAllFeedbackForAdmin();
      setAdminRecords(rows);
    } catch {
      setAdminError('Could not load moderator queue. Please retry.');
    } finally {
      setAdminLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    const unsubscribeAuth = subscribeFeedbackAuth(({ user, ready }) => {
      setAuthUser(user);
      setAuthReady(ready);
      if (user?.displayName) {
        setAuthorInput((prev) => prev || user.displayName || '');
      }
    });
    const unsubscribeFeedback = subscribePublicFeedback((remoteEntries) => {
      setFeedbackEntries(remoteEntries);
    });
    return () => {
      unsubscribeAuth();
      unsubscribeFeedback();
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

  const summary = computeFeedbackSummary(feedbackEntries);
  const visibleReviews = showAllReviews
    ? summary.featured
    : summary.featured.slice(0, 4);

  const handleGoogleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setFeedbackNotice(null);
    try {
      const signedIn = await signInWithGoogleForFeedback();
      if (signedIn.displayName) {
        setAuthorInput((prev) => prev || signedIn.displayName || '');
      }
    } catch {
      setFeedbackNotice({
        type: 'error',
        text:
          lang === 'fil'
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
      await signOutFeedbackUser();
      setFeedbackNotice(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminDeleteOne = async (id: string) => {
    if (!isAdmin || adminBusyAction) return;
    setAdminBusyAction(id);
    setAdminError(null);
    try {
      await deleteFeedbackById(id);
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
      await deleteAllFeedbackForAdmin();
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
        text:
          lang === 'fil'
            ? 'Mag-sign in muna gamit ang Google account bago mag-post ng review.'
            : 'Please sign in with Google first before posting a review.',
      });
      return;
    }

    if (!authUser.emailVerified) {
      setFeedbackNotice({
        type: 'error',
        text:
          lang === 'fil'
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
          text:
            lang === 'fil'
              ? 'Pakilagay ang iyong maikling mensahe o feedback bago mag-post.'
              : 'Please write a short comment before posting your rating.',
        });
      } else if (moderation.reason === 'inappropriate') {
        setFeedbackNotice({
          type: 'error',
          text:
            lang === 'fil'
              ? 'May nakitang hindi angkop na salita sa iyong mensahe. Pakigawang magalang ang feedback para sa lahat ng estudyante.'
              : 'Your feedback contains inappropriate language or sound-alike profanity and cannot be posted.',
        });
      } else {
        setFeedbackNotice({
          type: 'error',
          text:
            lang === 'fil'
              ? 'Masyadong mahaba ang iyong mensahe. Paikliin ito nang hanggang 280 karakter.'
              : 'Your review exceeds the character limit. Please keep it within 280 characters.',
        });
      }
      return;
    }

    setIsSubmittingFeedback(true);
    setFeedbackNotice(null);

    try {
      const savedEntry = await submitPublicFeedback({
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
        text:
          lang === 'fil'
            ? 'Salamat! Naka-publish na ang iyong star rating at feedback para makita ng lahat.'
            : 'Thank you! Your verified star rating and feedback are now live.',
      });
      if (isAdmin) {
        void refreshAdminRecords();
      }
    } catch {
      setFeedbackNotice({
        type: 'error',
        text:
          lang === 'fil'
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
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    }
  };

  return (
    <div className="relative overflow-x-clip">
      {/* Full-Viewport First Fold: Interactive Constellation Wheel -> 3 Hero Texts -> Curriculum CTAs -> Full Work & Biz Card */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-64px)] max-w-5xl flex-col justify-between px-3.5 pt-1 pb-2 sm:px-6 sm:pt-2 sm:pb-3.5 lg:px-8">
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          animate="visible"
          className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center text-center"
        >
          <HeroInfographic>
            <div className="mx-auto flex w-full flex-col items-center text-center">
              {/* 3 Hero Texts Restored Below Constellation Emblem */}
              <motion.p
                variants={STAGGER_ITEM}
                className="font-sans text-[10px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#F4B400] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
              >
                {t.home.kicker}
              </motion.p>

              <motion.h1
                variants={STAGGER_ITEM}
                className="mt-0.5 max-w-2xl font-display text-[1.7rem] sm:text-[2.45rem] lg:text-[2.85rem] font-extrabold leading-[1.04] tracking-[-0.032em] text-[#FFFDF9] drop-shadow-[0_3px_14px_rgba(14,8,4,0.88)]"
              >
                {t.home.heroTitle}
              </motion.h1>

              <motion.p
                variants={STAGGER_ITEM}
                className="mt-1 max-w-sm sm:max-w-none text-[10px] sm:text-xs font-semibold text-[#FDE68A]/95 tabular-nums drop-shadow-[0_1px_4px_rgba(14,8,4,0.92)]"
              >
                {withCourseCount(t.home.heroProofLine)}
              </motion.p>

              {/* Primary Curriculum CTAs */}
              <motion.div variants={STAGGER_ITEM} className="mt-2.5 w-full max-w-md sm:mt-3 sm:max-w-2xl">
                <h2 className="inline-block rounded-md bg-[#180E07]/80 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#FCD34D] shadow-xs">
                  {t.home.curriculumHeading}
                </h2>
                <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2 sm:gap-2.5">
                  <motion.button
                    type="button"
                    onClick={onStartExplore}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={IOS_SPRING}
                    className="group relative flex min-h-[50px] sm:min-h-[58px] items-center justify-between gap-2.5 overflow-hidden rounded-[16px] sm:rounded-[18px] border-[1.5px] border-[#3A2312] bg-[#F4B400] px-3 py-1.5 sm:px-4 sm:py-2 text-left text-[#231710] shadow-[inset_0_1px_0_rgba(255,253,249,0.55),0_3px_0_#7D4E00,0_14px_26px_-10px_rgba(35,23,16,0.48)] transition-[background-color,border-color,box-shadow] duration-150 hover:bg-[#FFC21A] hover:border-[#231710] hover:shadow-[inset_0_1px_0_rgba(255,253,249,0.7),0_4px_0_#7D4E00,0_18px_30px_-12px_rgba(244,180,0,0.45)] active:translate-y-[2px] active:bg-[#E0A300] active:shadow-[0_0_0_3px_#FFF4D6,0_1px_0_#3A2312] cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-4 top-1.5 h-px bg-[#FFFDF9]/50"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-2 -top-2 h-5 w-5 rotate-45 bg-[#231710]/12"
                    />

                    <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFF4D6]/35 bg-[#2A190D] text-[#FFE27A] shadow-xs transition-transform duration-200 group-hover:scale-105">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-4 w-4 sm:h-5 sm:w-5"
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
                        <span className="block text-[9.5px] sm:text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4A2F1A]">
                          {lang === 'fil' ? 'Bagong 2 Track' : 'New 2 Tracks'}
                        </span>
                        <span className="block font-display text-[13px] sm:text-base font-extrabold leading-tight text-[#1B1008]">
                          {t.home.btnExplore}
                        </span>
                        <span className="block truncate text-[10.5px] sm:text-[11px] font-semibold text-[#4A2F1A]">
                          {t.home.strengthenedSummary}
                        </span>
                      </span>
                    </span>

                    <span className="relative z-10 flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#231710] text-[#FFE27A] ring-1 ring-[#FFF4D6]/25 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-[#3A2312]">
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={onOpenPreviousPathways}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={IOS_SPRING}
                    className="group relative flex min-h-[50px] sm:min-h-[58px] items-center justify-between gap-2.5 overflow-hidden rounded-[16px] sm:rounded-[18px] border-[1.5px] border-[#D99B00]/80 bg-gradient-to-br from-[#FFFDF9] via-[#FDF4DF] to-[#F6E2B8] px-3 py-1.5 sm:px-4 sm:py-2 text-left text-[#231710] shadow-[0_3px_0_#8A5300,0_12px_24px_-10px_rgba(0,0,0,0.48)] transition-[border-color,box-shadow] duration-150 hover:border-[#F4B400] hover:shadow-[0_4px_0_#B88200,0_16px_28px_-10px_rgba(244,180,0,0.3)] active:translate-y-[2px] active:shadow-[0_0_0_3px_#F4B400,0_1px_0_#3A2312] cursor-pointer"
                  >
                    <MoraTriquetraIcon className="pointer-events-none absolute -top-2 -right-2 h-14 w-14 opacity-[0.16] transition-transform duration-300 group-hover:rotate-12 group-hover:opacity-[0.24]" />

                    <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5C3A21] to-[#3A2312] text-[#F4B400] ring-1 ring-[#D99B00]/50 shadow-inner transition-transform duration-200 group-hover:scale-105">
                        <Compass className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.11em] text-[#8A5300]">
                          {lang === 'fil' ? '10 Dating Strand' : '10 Classic Strands'}
                        </span>
                        <span className="block font-display text-[13px] sm:text-base font-extrabold leading-tight text-[#231710]">
                          {t.strands.breadcrumbCurrent}
                        </span>
                        <span className="block truncate text-[10.5px] sm:text-[11px] font-semibold text-[#5C4738]">
                          ABM · HUMSS · STEM · GAS · TVL · Arts &amp; Sports
                        </span>
                      </span>
                    </span>

                    <span className="relative z-10 flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#3A2312] text-[#F4B400] ring-1 ring-[#D99B00]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-[#5C3A21]">
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                  </motion.button>
                </div>
              </motion.div>

              <motion.div variants={STAGGER_ITEM} className="mt-1.5 w-full max-w-md sm:mt-2 sm:max-w-none">
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={IOS_SPRING}
                    onClick={onOpenTutorial}
                    className="tap-card tap-card-yellow inline-flex min-h-[34px] sm:min-h-[38px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs sm:text-sm font-bold text-[#231710] whitespace-nowrap shrink-0"
                  >
                    <HelpCircle
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#231710] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t.home.btnTutorial}</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={IOS_SPRING}
                    onClick={onOpenCommute}
                    className="tap-card inline-flex min-h-[34px] sm:min-h-[38px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs sm:text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
                  >
                    <Bus
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#8A5300] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t.home.btnCommute}</span>
                  </motion.button>

                  {savedCount > 0 && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      transition={IOS_SPRING}
                      onClick={onOpenShortlist}
                      aria-label={`Open ${savedCount} saved courses`}
                      className="tap-card inline-flex min-h-[34px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-full px-3 py-1 text-xs sm:text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
                    >
                      <Bookmark
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#8A5300]"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">{savedCount}</span>
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </div>
          </HeroInfographic>
        </motion.div>

        {/* Gentle Scroll Cue at the Bottom of First Fold */}
        <motion.div
          className="pt-1.5 text-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING.gentle, delay: 0.8 }}
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FAF4E8]/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
            <span>{t.home.scrollHint}</span>
            <ChevronDown className="scroll-cue h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
          </div>
        </motion.div>
      </section>

      {/* One-Scroll Website Features Summary & 4 DepEd Exits Hub */}
      <section
        aria-labelledby="home-showcase-heading"
        className="relative z-10 py-10 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="relative mx-auto overflow-hidden rounded-[28px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9]/96 p-5 shadow-[0_3px_0_#D8C8B4,0_14px_30px_-16px_rgba(35,23,16,0.14)] sm:p-8"
            variants={REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D99B00]/80 via-[#F4B400] to-[#B8741A]/75"
            />

            <div className="mx-auto max-w-2xl text-center">
              <p className="inline-flex items-center justify-center gap-1.5 font-sans text-xs font-bold uppercase tracking-wider text-[#8A5300]">
                <JoestarBirthmarkIcon className="h-3.5 w-3.5" />
                <span>
                  {lang === 'fil'
                    ? 'Buod ng mga Feature · 4 na DepEd SHS Exits'
                    : 'Website Features Summary · 4 DepEd SHS Exits'}
                </span>
              </p>
              <h2
                id="home-showcase-heading"
                className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#231710] sm:text-4xl"
              >
                {t.home.showcaseIntroTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C4738] sm:text-base">
                {t.home.showcaseIntroSub}
              </p>
            </div>

            {/* Row 1: All 4 Official DepEd SHS Exits Quick Access Grid */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                {
                  id: 'exit-college',
                  num: 'Exit 1',
                  title: lang === 'fil' ? 'Kolehiyo' : 'Higher Ed',
                  sub: lang === 'fil' ? `${courseProfileCount} Kurso` : `${courseProfileCount} Courses`,
                  Icon: GraduationCap,
                  motif: null as 'mora' | 'stand' | null,
                  route: { view: 'universities' } as AppRoute,
                },
                {
                  id: 'exit-tesda',
                  num: 'Exit 2',
                  title: 'TESDA Skills',
                  sub: 'NC II / NC III · PQF 5',
                  Icon: Wrench,
                  motif: 'stand' as const,
                  route: { view: 'tesda' } as AppRoute,
                },
                {
                  id: 'exit-employment',
                  num: 'Exit 3',
                  title: lang === 'fil' ? 'Trabaho' : 'Employment',
                  sub: 'AFAB · Clark · DOLE',
                  Icon: Briefcase,
                  motif: null,
                  route: { view: 'work-business', exitType: 'employment' } as AppRoute,
                },
                {
                  id: 'exit-business',
                  num: 'Exit 4',
                  title: lang === 'fil' ? 'Negosyo' : 'Business',
                  sub: 'DTI · DA · DOST Grants',
                  Icon: Store,
                  motif: 'mora' as const,
                  route: { view: 'work-business', exitType: 'entrepreneurship' } as AppRoute,
                },
              ].map((exitItem) => {
                const ExitIcon = exitItem.Icon;
                return (
                  <button
                    key={exitItem.id}
                    type="button"
                    onClick={() => onNavigate(exitItem.route)}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DFD2BE] bg-[#FAF4E8] p-3.5 text-left transition-all hover:border-[#D99B00] hover:bg-[#FEF7E0] active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8A5300]">
                        {exitItem.num}
                      </span>
                      {exitItem.motif === 'mora' ? (
                        <MoraTriquetraIcon className="h-4 w-4 shrink-0" />
                      ) : exitItem.motif === 'stand' ? (
                        <StandArrowIcon className="h-4 w-4 shrink-0" />
                      ) : (
                        <ExitIcon
                          className="h-4 w-4 text-[#5C3A21] transition-transform group-hover:scale-110"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-2 font-display text-sm font-bold leading-tight text-[#231710] sm:text-base">
                      {exitItem.title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#5C4738]">
                      {exitItem.sub}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Row 2: Organized Summary of All Features Offered to Users */}
            <div className="mt-6 border-t border-[#5C3A21]/10 pt-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-[#5C3A21]">
                  {lang === 'fil'
                    ? 'Lahat ng Magagawa Mo Dito'
                    : 'What This Website Offers Grade 12 Students'}
                </p>
                <span className="text-[11px] font-semibold text-[#8A5300]">
                  {lang === 'fil'
                    ? 'Lahat ng tools ay libre at madaling i-tap'
                    : 'Free · Mobile-ready · Bataan & Pampanga'}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-left">
                {[
                  {
                    id: 'feat-tracks',
                    eyebrow: lang === 'fil' ? 'Curriculum & Strands' : 'Curriculum Explorer',
                    title: lang === 'fil'
                      ? 'Strengthened SHS at 10 Dating Strand'
                      : 'Strengthened SHS & 10 Classic Strands',
                    desc: lang === 'fil'
                      ? 'Academic (5) at TechPro (10) elective clusters, kasama ang lahat ng 10 lumang strand (ABM, HUMSS, STEM, GAS, HE, ICT, AFA, IA, Sports, Arts & Design).'
                      : 'Compare Academic (5) & TechPro (10) elective clusters—or browse all 10 previous-curriculum strands from GAS & AFA/IA to Arts & Design.',
                    cta: lang === 'fil' ? 'Buksan ang Strands' : 'Browse All 10 Strands',
                    Icon: Layers,
                    accent: <SaikiKLimitersIcon className="h-4 w-4 shrink-0" />,
                    onClick: onOpenPreviousPathways,
                  },
                  {
                    id: 'feat-courses',
                    eyebrow: lang === 'fil' ? 'Kolehiyo at Tuition' : 'Courses & Schools',
                    title: lang === 'fil'
                      ? `${courseProfileCount} Kurso at Bataan/Pampanga Schools`
                      : `${courseProfileCount} Courses & Local Schools`,
                    desc: lang === 'fil'
                      ? 'Gabay sa PRC board exam, paksa, at listahan ng SUCs, city colleges, at pribadong kolehiyo na may RA 10931 & PEAC notes.'
                      : 'Detailed course outlines, PRC board exam readiness, and CHED-listed public & private schools with RA 10931 free-tuition notes.',
                    cta: lang === 'fil' ? 'Tingnan ang Paaralan' : 'Explore Schools',
                    Icon: Building2,
                    accent: null,
                    onClick: () => onNavigate({ view: 'universities' }),
                  },
                  {
                    id: 'feat-tesda',
                    eyebrow: 'TESDA & PQF Level 5',
                    title: lang === 'fil'
                      ? 'NC II / NC III at Ladderized Bridges'
                      : 'TESDA NC II–III & Ladderized Credit',
                    desc: lang === 'fil'
                      ? 'Mga akreditadong center sa Bataan at Pampanga, UAQTEA/TWSP/STEP scholarship info, at mga diploma papuntang kolehiyo.'
                      : 'Find Bataan & Pampanga training centers, scholarship programs (UAQTEA, TWSP, STEP), and PQF Level 5 college credit bridges.',
                    cta: lang === 'fil' ? 'Tingnan ang TESDA' : 'Open TESDA Hub',
                    Icon: Wrench,
                    accent: <StandArrowIcon className="h-4 w-4 shrink-0" />,
                    onClick: () => onNavigate({ view: 'tesda' }),
                  },
                  {
                    id: 'feat-work',
                    eyebrow: lang === 'fil' ? 'Trabaho at Negosyo' : 'Work & Business Hub',
                    title: lang === 'fil'
                      ? 'Direct Hiring at Youth Startup Grants'
                      : 'Local Jobs & Youth Business Grants',
                    desc: lang === 'fil'
                      ? 'AFAB Mariveles, Clark Freeport, DOLE JobStart, PESO, at DICT Digital Jobs—plus DTI Negosyo Center, DA YFC, at DOST SETUP.'
                      : 'Connect with AFAB Mariveles, Clark Freeport, DOLE JobStart, PESO & DICT Digital Jobs—or launch micro-ventures via DTI, DA YFC & DOST.',
                    cta: lang === 'fil' ? 'Buksan Work & Biz' : 'Open Work & Biz',
                    Icon: Briefcase,
                    accent: <MoraTriquetraIcon className="h-4 w-4 shrink-0" />,
                    onClick: () => onNavigate({ view: 'work-business' }),
                  },
                  {
                    id: 'feat-commute',
                    eyebrow: lang === 'fil' ? 'Pamasahe at Ruta' : 'Commute & Fares',
                    title: lang === 'fil'
                      ? '20% Student Fare & GPS Planner'
                      : 'GPS Commute & 20% Student Fares',
                    desc: lang === 'fil'
                      ? 'Tantiyahin ang isang biyahe, balikan, at buwanang pamasahe mula sa iyong barangay na may direksyon sa Google Maps.'
                      : 'Detect GPS or pick your town to estimate one-way, round-trip, and monthly transit costs plus Google Maps directions.',
                    cta: lang === 'fil' ? 'Kwentahin ang Biyahe' : 'Plan Commute',
                    Icon: Bus,
                    accent: <JoestarBirthmarkIcon className="h-3.5 w-3.5 shrink-0" />,
                    onClick: onOpenCommute,
                  },
                  {
                    id: 'feat-tools',
                    eyebrow: lang === 'fil' ? 'Compare & Printout' : 'Shortlist & QR Poster',
                    title: lang === 'fil'
                      ? 'I-compare ang Kurso at School QR Poster'
                      : 'Shortlist Compare & A4 QR Poster',
                    desc: lang === 'fil'
                      ? 'I-save ang paboritong kurso para ikumpara ang gastusin ng pamilya at i-download o i-print ang opisyal na QR poster ng MMDBCSI.'
                      : 'Save favorite programs to compare monthly budgets side-by-side and print or download the official MMDBCSI school QR poster.',
                    cta: savedCount > 0 ? `Compare (${savedCount})` : (lang === 'fil' ? 'Kunin ang QR Poster' : 'Open A4 QR Poster'),
                    Icon: QrCode,
                    accent: <SaikiKCoffeeJellyIcon className="h-4 w-4 shrink-0" />,
                    onClick: savedCount > 0 ? onOpenShortlist : onOpenQrPoster,
                  },
                ].map((feat) => {
                  const FeatIcon = feat.Icon;
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={feat.onClick}
                      className="group flex flex-col justify-between rounded-2xl border border-[#DFD2BE] bg-[#FAF4E8]/75 p-4 text-left transition-all hover:border-[#D99B00] hover:bg-[#FFFDF9] cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8A5300]">
                            <FeatIcon className="h-3.5 w-3.5 text-[#5C3A21]" aria-hidden="true" />
                            <span>{feat.eyebrow}</span>
                          </span>
                          {feat.accent}
                        </div>
                        <h3 className="mt-2 font-display text-sm font-extrabold text-[#231710] group-hover:text-[#5C3A21] sm:text-base">
                          {feat.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5C4738]">
                          {feat.desc}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#8A5300] group-hover:text-[#231710]">
                        <span>{feat.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          <div className="mt-12 space-y-8 sm:space-y-10">
            {t.home.showcaseItems.map((item, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <motion.article
                  key={item.eyebrow}
                  variants={REVEAL_VARIANTS}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                  className={`group relative grid items-center gap-6 overflow-hidden rounded-[30px] border-[1.5px] border-[#DFD2BE] p-6 sm:grid-cols-12 sm:p-9 shadow-[0_3px_0_#D8C8B4,0_12px_28px_-16px_rgba(35,23,16,0.13)] ${
                    reversed
                      ? 'bg-gradient-to-br from-[#FFFDF9]/95 via-[#FCF6EA]/95 to-[#F7ECDA]/95'
                      : 'bg-gradient-to-br from-[#FFFDF9]/96 to-[#FBF3E4]/95'
                  }`}
                >
                  {/* Unique subtle decorative corner ornament per showcase item */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    fill="none"
                    className={`pointer-events-none absolute ${
                      reversed ? '-bottom-3 -left-3' : '-top-3 -right-3'
                    } h-28 w-28 text-[#B8741A]/15`}
                  >
                    {idx === 0 && (
                      <>
                        <circle cx="82" cy="38" r="30" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
                        <path d="M 82 22 Q 85 35 98 38 Q 85 41 82 54 Q 79 41 66 38 Q 79 35 82 22 Z" fill="currentColor" fillOpacity="0.45" />
                      </>
                    )}
                    {idx === 1 && (
                      <>
                        <circle cx="38" cy="82" r="28" stroke="currentColor" strokeWidth="1.1" />
                        <path d="M 38 62 L 43 79 L 58 82 L 43 85 L 38 102 L 33 85 L 18 82 L 33 79 Z" stroke="currentColor" strokeWidth="1" />
                      </>
                    )}
                    {idx === 2 && (
                      <>
                        <path d="M 22 44 Q 58 14 96 42" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
                        <circle cx="22" cy="44" r="4" fill="currentColor" />
                        <circle cx="96" cy="42" r="4" fill="currentColor" />
                      </>
                    )}
                    {idx >= 3 && (
                      <>
                        <path d="M 24 94 Q 44 68 56 42" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M 34 80 Q 20 74 22 64 Q 32 68 34 80 Z" fill="currentColor" fillOpacity="0.4" />
                        <path d="M 45 64 Q 58 60 60 50 Q 49 54 45 64 Z" fill="currentColor" fillOpacity="0.4" />
                      </>
                    )}
                  </svg>

                  <div
                    className={`relative z-10 sm:col-span-5 ${
                      reversed ? 'sm:order-2' : 'sm:order-1'
                    }`}
                  >
                    <div className="rounded-[22px] border border-[#DFD2BE] bg-[#FAF4E8]/90 p-5 text-center">
                      <ShowcaseArtwork index={idx} />
                      <div className="mt-3 border-t border-[#5C3A21]/[0.08] pt-3">
                        <p className="text-[11px] font-medium text-[#756153]">
                          {item.statLabel}
                        </p>
                        <p className="font-display text-lg font-bold text-[#5C3A21] tabular-nums">
                          {withCourseCount(item.statValue)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`relative z-10 sm:col-span-7 text-center sm:text-left ${
                      reversed ? 'sm:order-1' : 'sm:order-2'
                    }`}
                  >
                    <p className="font-sans text-xs font-semibold text-[#8A5300]">
                      {item.eyebrow}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-[#231710] sm:text-3xl">
                      {withCourseCount(item.title)}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#433227] sm:text-base">
                      {item.subtitle}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Clean Closing Action */}
          <motion.div
            variants={REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            className="relative mt-12 overflow-hidden rounded-[30px] border border-[#D99B00]/30 bg-gradient-to-br from-[#4D301A] via-[#5C3A21] to-[#3A2312] px-6 py-10 text-center text-white shadow-[0_18px_40px_-16px_rgba(92,58,33,0.45)] sm:px-10"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 600 180"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle cx="54" cy="36" r="64" stroke="#F4B400" strokeWidth="1" strokeDasharray="3 6" />
              <circle cx="546" cy="144" r="78" stroke="#FFE27A" strokeWidth="1" strokeDasharray="4 7" />
              <path d="M 526 36 Q 529 44 537 46 Q 529 48 526 56 Q 523 48 515 46 Q 523 44 526 36 Z" fill="#FFE27A" />
            </svg>
            <div className="relative z-10">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                {t.home.closingTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#FDF6EC]/85 sm:text-base">
                {t.home.closingSub}
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                transition={IOS_SPRING}
                onClick={onStartExplore}
                className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#F4B400] px-7 py-3 text-base font-bold text-[#231710] shadow-[0_8px_22px_rgba(244,180,0,0.3)] hover:bg-[#E0A300]"
              >
                <span>{t.home.closingCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </motion.div>

          {/* Student Feedback, Star Ratings & Support Us (Bottom of Homepage) */}
          <section
            id="student-feedback"
            aria-labelledby="home-feedback-heading"
            className="mt-10 rounded-[30px] border border-[#5C3A21]/14 bg-[#FFFDF9] p-6 shadow-[0_16px_38px_-18px_rgba(35,23,16,0.16)] sm:p-9"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#5C3A21]/10 pb-5">
              <div>
                <p className="font-sans text-xs font-bold uppercase tracking-wider text-[#8A5300]">
                  {lang === 'fil' ? 'Suporta at Rating ng Komunidad' : 'Community Feedback & Support'}
                </p>
                <h2
                  id="home-feedback-heading"
                  className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] text-[#231710] sm:text-3xl"
                >
                  {lang === 'fil'
                    ? 'Mga Feedback at Star Rating'
                    : 'Student Feedback & Star Ratings'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 rounded-2xl border border-[#D99B00]/35 bg-[#FEF7E0] px-4 py-2.5">
                  <span className="font-display text-2xl font-extrabold text-[#231710] tabular-nums">
                    {summary.total === 0 ? '—' : summary.average.toFixed(1)}
                  </span>
                  <div>
                    <StarRow rating={summary.total === 0 ? 0 : summary.average} size="md" />
                    <p className="mt-0.5 text-[11px] font-semibold text-[#5C3A21] tabular-nums">
                      {summary.total} {summary.total === 1 ? 'verified rating' : 'verified ratings'}
                    </p>
                  </div>
                </div>

                {!authUser && authReady && (
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    disabled={authBusy}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-3 py-1.5 text-[11px] font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-[#FEF7E0] disabled:opacity-60"
                  >
                    <Shield className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
                    <span>Moderator Sign-In</span>
                  </button>
                )}
              </div>
            </div>

            {isAdmin && (
              <div className="mt-5 rounded-2xl border-[1.5px] border-[#B45309]/45 bg-[#FEF7E0]/90 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5C3A21]/15 pb-3">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-extrabold text-[#231710]">
                      Moderator Review Controls ({adminRecords.length} stored in database)
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void refreshAdminRecords()}
                      disabled={adminLoading || Boolean(adminBusyAction)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#5C3A21]/25 bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-bold text-[#5C3A21] hover:border-[#D99B00] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3 w-3 ${adminLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Refresh Queue</span>
                    </button>

                    {adminRecords.length > 0 && !confirmDeleteAll && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAll(true)}
                        disabled={Boolean(adminBusyAction)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#9A3412]/40 bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-bold text-[#9A3412] hover:bg-[#FECACA] disabled:opacity-60"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Delete All Feedback</span>
                      </button>
                    )}

                    {confirmDeleteAll && (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleAdminDeleteAll()}
                          disabled={adminBusyAction === '__all__'}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#9A3412] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#7C2D12] disabled:opacity-60"
                        >
                          <span>
                            {adminBusyAction === '__all__' ? 'Deleting...' : 'Confirm Delete All'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAll(false)}
                          className="inline-flex min-h-[32px] items-center rounded-lg border border-[#5C3A21]/25 bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-bold text-[#5C3A21]"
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
                            <span className="text-[#8A5300]">({rec.sectionOrRole})</span>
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
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#9A3412]/35 bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-bold text-[#9A3412] hover:bg-[#FECACA] disabled:opacity-60"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>{adminBusyAction === rec.id ? '...' : 'Delete'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Left Column: Verified Student Reviews or Clean Empty State + Support Us */}
              <div className="space-y-4 lg:col-span-7">
                {visibleReviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#5C3A21]/25 bg-[#FAF4E8] p-5 text-center">
                    <p className="font-display text-sm font-bold text-[#231710]">
                      {lang === 'fil'
                        ? 'Wala pang naka-publish na review sa ngayon.'
                        : 'No published reviews yet.'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                      {lang === 'fil'
                        ? 'Nilinis ang mga dating mensahe at kailangan na ngayon ng Google Sign-In para maging ligtas at magalang ang feedback.'
                        : 'All previous unauthenticated entries have been cleared. Verified Google Sign-In is now required to leave a review.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {visibleReviews.map((entry) => (
                      <article
                        key={entry.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <StarRow rating={entry.rating} />
                            <span className="text-[11px] font-semibold text-[#756153] tabular-nums">
                              {entry.rating}.0 / 5
                            </span>
                          </div>
                          <p className="mt-2.5 text-xs leading-relaxed text-[#433227]">
                            “{entry.comment}”
                          </p>
                        </div>
                        <div className="mt-3 border-t border-[#5C3A21]/10 pt-2.5">
                          <p className="font-display text-xs font-bold text-[#231710]">
                            {entry.author}
                          </p>
                          <p className="text-[11px] font-medium text-[#8A5300]">
                            {entry.sectionOrRole} · {entry.createdAt}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {summary.featured.length > 4 && (
                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() => setShowAllReviews((prev) => !prev)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DFD2BE] bg-[#FAF4E8] px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00]"
                    >
                      {showAllReviews
                        ? lang === 'fil'
                          ? 'Itago ang iba pang review'
                          : 'Show fewer reviews'
                        : lang === 'fil'
                          ? `Tingnan lahat ng review (${summary.featured.length})`
                          : `Show all ${summary.featured.length} reviews`}
                    </button>
                  </div>
                )}

                {/* Support Us Panel */}
                <div className="rounded-2xl border border-[#D99B00]/35 bg-[#FEF7E0] p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] text-[#231710]">
                      <Heart className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-[#231710]">
                        {lang === 'fil' ? 'Suportahan ang SHS Exit' : 'Share & Support SHS Exit'}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#433227]">
                        Built by <strong className="text-[#231710]">{DEVELOPER_CREDITS.section}</strong> of {DEVELOPER_CREDITS.schoolShort}. Help more seniors discover this free guide by sharing it or posting our printable school QR banner.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleSharePortal}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-1.5 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC21A]"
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
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#432815]"
                        >
                          <QrCode className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                          <span>Print School QR Poster</span>
                        </button>
                        <button
                          type="button"
                          onClick={onOpenAbout}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00]"
                        >
                          <span>Credits &amp; Team</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Authenticated Star Rating & Strict Moderated Feedback Form */}
              <form
                onSubmit={handleSubmitFeedback}
                className="rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-4 sm:p-5 lg:col-span-5"
              >
                <h3 className="font-display text-base font-bold text-[#231710]">
                  {lang === 'fil' ? 'Magbigay ng Rating at Feedback' : 'Rate & Leave Feedback'}
                </h3>
                <p className="mt-0.5 text-xs text-[#5C4738]">
                  {lang === 'fil'
                    ? 'Kinakailangan ang Google Sign-In at awtomatikong sinasala ang mga hindi angkop na salita.'
                    : 'Verified Google Sign-In is required; profanity and phonetic sound-alikes are filtered automatically.'}
                </p>

                {/* Google Auth Verification Strip */}
                <div className="mt-3 rounded-xl border border-[#5C3A21]/15 bg-[#FFFDF9] p-2.5">
                  {!authReady ? (
                    <p className="text-[11px] font-medium text-[#756153]">
                      Checking sign-in status...
                    </p>
                  ) : authUser ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-bold text-[#231710]">
                          Signed in: {authUser.displayName || authUser.email}
                        </p>
                        <p className="text-[10px] font-medium text-[#8A5300]">
                          {isAdmin ? 'Moderator Account Verified' : 'Verified Reviewer Account'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleGoogleSignOut()}
                        disabled={authBusy}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#5C3A21]/20 bg-[#FAF4E8] px-2.5 py-1 text-[11px] font-bold text-[#5C3A21] hover:border-[#D99B00]"
                      >
                        <LogOut className="h-3 w-3" aria-hidden="true" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#5C4738]">
                        Sign in to post a review
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleGoogleSignIn()}
                        disabled={authBusy}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#B88200] bg-[#F4B400] px-3 py-1 text-[11px] font-bold text-[#231710] hover:bg-[#FFC21A] disabled:opacity-60"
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
                          onClick={() => setRatingInput(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(null)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          aria-pressed={ratingInput === value}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                            active
                              ? 'border-[#B88200] bg-[#FEF7E0]'
                              : 'border-[#5C3A21]/15 bg-[#FFFDF9] hover:border-[#D99B00]'
                          }`}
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
                      className="mt-1 w-full rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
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
                      className="mt-1 w-full rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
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
                    className="mt-1 w-full resize-none rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
                  />
                </div>

                {feedbackNotice && (
                  <p
                    role={feedbackNotice.type === 'error' ? 'alert' : 'status'}
                    className={`mt-2 text-xs font-semibold ${
                      feedbackNotice.type === 'error'
                        ? 'text-[#9A3412]'
                        : 'text-[#8A5300]'
                    }`}
                  >
                    {feedbackNotice.text}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback || !authUser}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432815] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <Send className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                    <span>
                      {isSubmittingFeedback
                        ? lang === 'fil'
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
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-2 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC21A]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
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

