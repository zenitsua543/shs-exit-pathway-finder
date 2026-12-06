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
  Trash2,
  Wrench,
} from 'lucide-react';
import type { AppRoute } from '../types/directory';
import { useLanguage } from '../i18n/LanguageContext';
import { ShowcaseArtwork } from './StrandArtwork';
import { HeroInfographic } from './HeroInfographic';
import {
  CampusHallIcon,
  CareerBriefcaseIcon,
  CompareChecklistQrIcon,
  CompassNorthStarIcon,
  GojoGlassesIcon,
  GradCapDiplomaIcon,
  JeepneyRoutePinIcon,
  JoestarBirthmarkIcon,
  MoraTriquetraIcon,
  NcCertificateBadgeIcon,
  SaikiKCoffeeJellyIcon,
  SaikiKLimitersIcon,
  SanjiChefIcon,
  StandArrowIcon,
  StartupSproutCoinIcon,
  TesdaWrenchGearIcon,
  TrackForkCompassIcon,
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
      {/* Full-Viewport First Fold: Huge Interactive Wheel -> Overlapping Bigger 3 Texts -> Wide Curriculum Choices -> Bottom Quick Links & Scroll Cue */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-64px)] max-w-6xl flex-col justify-between px-3.5 pt-1 pb-24 sm:px-6 sm:pt-2 lg:pb-4 lg:px-8">
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          animate="visible"
          className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center"
        >
          <HeroInfographic>
            <div className="mx-auto flex w-full flex-col items-center text-center">
              {/* Layered 3 Hero Texts ("White Box" sitting cleanly over lower edge of larger hero wheel) */}
              <div className="pointer-events-none mx-auto flex max-w-2xl flex-col items-center rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(22,12,5,0.72)_0%,rgba(22,12,5,0.42)_58%,transparent_86%)] px-3 py-1.5">
                <motion.p
                  variants={STAGGER_ITEM}
                  className="font-sans text-[11px] sm:text-xs font-extrabold tracking-[0.2em] uppercase text-[#F4B400] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
                >
                  {t.home.kicker}
                </motion.p>

                <motion.h1
                  variants={STAGGER_ITEM}
                  className="mt-1 max-w-2xl font-display text-[2.1rem] sm:text-[3rem] lg:text-[3.35rem] font-extrabold leading-[1.02] tracking-[-0.032em] text-[#FFFDF9] drop-shadow-[0_4px_18px_rgba(10,5,2,0.96)]"
                >
                  {t.home.heroTitle}
                </motion.h1>

                <motion.p
                  variants={STAGGER_ITEM}
                  className="mt-2 max-w-lg sm:max-w-none text-[11.5px] sm:text-[13px] font-semibold leading-snug text-[#FDE68A] tabular-nums drop-shadow-[0_2px_6px_rgba(10,5,2,0.96)]"
                >
                  {withCourseCount(t.home.heroProofLine)}
                </motion.p>
              </div>

              {/* Wide Minimalist Curriculum Choice Cards ("Green Box") */}
              <motion.div variants={STAGGER_ITEM} className="pointer-events-auto mt-3.5 w-full max-w-xl sm:mt-4 sm:max-w-4xl">
                <div className="mx-auto flex max-w-xs items-center justify-center gap-3">
                  <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-transparent to-[#FDE68A]/45" />
                  <h2 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDE68A] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                    {t.home.curriculumHeading}
                  </h2>
                  <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-l from-transparent to-[#FDE68A]/45" />
                </div>

                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 sm:gap-4">
                  <motion.button
                    type="button"
                    onClick={onStartExplore}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={IOS_SPRING}
                    className="group relative flex min-h-[54px] sm:min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[#3A2312] bg-[#F4B400] px-4 py-2 sm:px-5 sm:py-2.5 text-left text-[#231710] shadow-[inset_0_1px_0_rgba(255,253,249,0.55),0_3px_0_#7D4E00,0_12px_22px_-10px_rgba(35,23,16,0.48)] transition-[background-color,border-color,box-shadow] duration-150 hover:bg-[#FFC21A] hover:border-[#231710] cursor-pointer"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[#FFF4D6]/30 bg-[#2A190D] text-[#FFE27A] shadow-xs transition-transform duration-200 group-hover:scale-105">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-4.5 w-4.5 sm:h-5 sm:w-5"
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
                        <span className="block font-display text-[14px] sm:text-base font-extrabold leading-tight text-[#1B1008]">
                          {t.home.btnExplore}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] sm:text-xs font-semibold text-[#4A2F1A]">
                          {t.home.strengthenedSummary}
                        </span>
                      </span>
                    </span>

                    <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#231710] text-[#FFE27A] transition-transform duration-200 group-hover:translate-x-0.5">
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={onOpenPreviousPathways}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={IOS_SPRING}
                    className="group relative flex min-h-[54px] sm:min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[#F4B400] bg-gradient-to-r from-[#FFF7D6] via-[#FEF0A8] to-[#FDE68A] px-4 py-2 sm:px-5 sm:py-2.5 text-left text-[#231710] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_#9A6008,0_12px_22px_-10px_rgba(0,0,0,0.45)] transition-[border-color,background,box-shadow] duration-150 hover:to-[#FDE047] cursor-pointer"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[#F4B400]/55 bg-[#2A190D] p-1 shadow-xs transition-transform duration-200 group-hover:scale-105">
                        <MoraTriquetraIcon className="h-6 w-6 sm:h-7 sm:w-7" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-[14px] sm:text-base font-extrabold leading-tight text-[#231710]">
                          {t.strands.breadcrumbCurrent}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] sm:text-xs font-semibold text-[#5C3A21]">
                          {lang === 'fil' ? '10 Dating Strand' : '10 Classic Strands'}
                        </span>
                      </span>
                    </span>

                    <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#3A2312] text-[#F4B400] transition-transform duration-200 group-hover:translate-x-0.5">
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                  </motion.button>
                </div>
              </motion.div>

              <motion.div variants={STAGGER_ITEM} className="pointer-events-auto mt-2.5 w-full max-w-xl sm:mt-3 sm:max-w-none">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={IOS_SPRING}
                    onClick={onOpenTutorial}
                    className="tap-card tap-card-yellow inline-flex min-h-[36px] sm:min-h-[38px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl px-4 py-1 text-xs sm:text-sm font-bold text-[#231710] whitespace-nowrap shrink-0"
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
                    className="tap-card inline-flex min-h-[36px] sm:min-h-[38px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl px-4 py-1 text-xs sm:text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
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
                      className="tap-card inline-flex min-h-[36px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-1 text-xs sm:text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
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

        {/* Bottom Zone ("Blue Box"): Compact Quick Pathway Bar + Subtle Scroll Cue */}
        <motion.div
          className="pt-2.5 text-center"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING.gentle, delay: 0.45 }}
        >
          <div className="mx-auto mb-2.5 flex max-w-xl flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#F4B400]/35 bg-[#23140A]/62 px-2.5 py-1.5 backdrop-blur-xs">
            {[
              {
                label: lang === 'fil' ? 'Kolehiyo' : 'Colleges',
                Icon: Building2,
                onClick: () => onNavigate({ view: 'universities' }),
              },
              {
                label: 'TESDA',
                Icon: Wrench,
                onClick: () => onNavigate({ view: 'tesda' }),
              },
              {
                label: lang === 'fil' ? 'Trabaho at Grants' : 'Jobs & Grants',
                Icon: Briefcase,
                onClick: () => onNavigate({ view: 'work-business' }),
              },
              {
                label: lang === 'fil' ? 'QR Poster' : 'QR Poster',
                Icon: QrCode,
                onClick: onOpenQrPoster,
              },
            ].map((quick) => {
              const QuickIcon = quick.Icon;
              return (
                <button
                  key={quick.label}
                  type="button"
                  onClick={quick.onClick}
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-[#FFFDF9]/92 transition-colors hover:bg-[#F4B400]/20 hover:text-[#FFE27A] cursor-pointer"
                >
                  <QuickIcon className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                  <span>{quick.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFFDF9]/95 drop-shadow-[0_1px_6px_rgba(14,8,4,0.92)]">
            <span>{t.home.scrollHint}</span>
            <ChevronDown className="scroll-cue h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
          </div>
        </motion.div>
      </section>

      {/* Instant-Reveal Minimal Website Summary & 4 DepEd Exits Hub */}
      <section
        aria-labelledby="home-showcase-heading"
        className="relative z-10 pt-2 pb-10 sm:pt-4 sm:pb-14"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto overflow-hidden rounded-[26px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9]/97 p-5 shadow-[0_3px_0_#D8C8B4,0_14px_30px_-16px_rgba(35,23,16,0.14)] sm:p-7">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D99B00]/80 via-[#F4B400] to-[#B8741A]/75"
            />

            <div className="mx-auto max-w-xl text-center">
              <p className="inline-flex items-center justify-center gap-2 font-sans text-xs font-bold uppercase tracking-wider text-[#8A5300]">
                <CompassNorthStarIcon className="h-5 w-5" />
                <span>
                  {lang === 'fil'
                    ? '4 DepEd SHS Exits · Libreng Gabay'
                    : '4 DepEd SHS Exits · At a Glance'}
                </span>
              </p>
              <h2
                id="home-showcase-heading"
                className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-[#231710] sm:text-3xl"
              >
                {t.home.showcaseIntroTitle}
              </h2>
            </div>

            {/* Row 1: All 4 Official DepEd SHS Exits Quick Access Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              {[
                {
                  id: 'exit-college',
                  num: 'Exit 1',
                  title: lang === 'fil' ? 'Kolehiyo' : 'Higher Ed',
                  sub: lang === 'fil' ? `${courseProfileCount} Kurso` : `${courseProfileCount} Courses`,
                  motif: <GradCapDiplomaIcon className="h-10 w-10 shrink-0" />,
                  route: { view: 'universities' } as AppRoute,
                },
                {
                  id: 'exit-tesda',
                  num: 'Exit 2',
                  title: 'TESDA Skills',
                  sub: 'NC II / NC III · PQF 5',
                  motif: <TesdaWrenchGearIcon className="h-10 w-10 shrink-0" />,
                  route: { view: 'tesda' } as AppRoute,
                },
                {
                  id: 'exit-employment',
                  num: 'Exit 3',
                  title: lang === 'fil' ? 'Trabaho' : 'Employment',
                  sub: 'AFAB · Clark · DOLE',
                  motif: <CareerBriefcaseIcon className="h-10 w-10 shrink-0" />,
                  route: { view: 'work-business', exitType: 'employment' } as AppRoute,
                },
                {
                  id: 'exit-business',
                  num: 'Exit 4',
                  title: lang === 'fil' ? 'Negosyo' : 'Business',
                  sub: 'DTI · DA · DOST Grants',
                  motif: <MoraTriquetraIcon className="h-10 w-10 shrink-0" />,
                  route: { view: 'work-business', exitType: 'entrepreneurship' } as AppRoute,
                },
              ].map((exitItem) => (
                <button
                  key={exitItem.id}
                  type="button"
                  onClick={() => onNavigate(exitItem.route)}
                  className="group relative flex items-center justify-between gap-2 overflow-hidden rounded-2xl border border-[#DFD2BE] bg-[#FAF4E8] p-3.5 text-left transition-all hover:border-[#D99B00] hover:bg-[#FEF7E0] active:scale-[0.98] cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#8A5300]">
                      {exitItem.num}
                    </span>
                    <p className="mt-1 font-display text-sm font-bold leading-tight text-[#231710] sm:text-base">
                      {exitItem.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#5C4738]">
                      {exitItem.sub}
                    </p>
                  </div>
                  <span className="transition-transform duration-200 group-hover:scale-110">
                    {exitItem.motif}
                  </span>
                </button>
              ))}
            </div>

            {/* Row 2: Ultra-Simple Self-Explanatory Summary of What the Site Offers */}
            <div className="mt-5 border-t border-[#5C3A21]/10 pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-[#5C3A21]">
                  {lang === 'fil'
                    ? 'Ano ang Nasa Website'
                    : 'What You Can Do Here'}
                </p>
                <span className="text-[11px] font-semibold text-[#8A5300]">
                  Bataan &amp; Pampanga
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-left">
                {[
                  {
                    id: 'feat-tracks',
                    eyebrow: lang === 'fil' ? 'Tracks at Strands' : 'Curriculum',
                    title: lang === 'fil'
                      ? '2 Tracks · 10 Strands'
                      : 'Tracks & 10 Strands',
                    keywords: lang === 'fil'
                      ? 'Academic · TechPro · Classic'
                      : 'Academic · TechPro · Classic',
                    Icon: Layers,
                    accent: <TrackForkCompassIcon className="h-11 w-11 shrink-0" />,
                    onClick: onOpenPreviousPathways,
                  },
                  {
                    id: 'feat-courses',
                    eyebrow: lang === 'fil' ? 'Mga Paaralan' : 'Higher Education',
                    title: lang === 'fil'
                      ? `${courseProfileCount} Kurso at Kolehiyo`
                      : `${courseProfileCount} Courses & Schools`,
                    keywords: lang === 'fil'
                      ? 'SUC · Private · Free Tuition'
                      : 'Degrees · PRC · Free Tuition',
                    Icon: Building2,
                    accent: <CampusHallIcon className="h-11 w-11 shrink-0" />,
                    onClick: () => onNavigate({ view: 'universities' }),
                  },
                  {
                    id: 'feat-tesda',
                    eyebrow: 'TESDA · PQF 5',
                    title: lang === 'fil'
                      ? 'TESDA Skills at Credit'
                      : 'TESDA NC II–III & Credit',
                    keywords: lang === 'fil'
                      ? 'Centers · Scholarships · Bridge'
                      : 'Centers · Scholarships · Bridge',
                    Icon: Wrench,
                    accent: <NcCertificateBadgeIcon className="h-11 w-11 shrink-0" />,
                    onClick: () => onNavigate({ view: 'tesda' }),
                  },
                  {
                    id: 'feat-work',
                    eyebrow: lang === 'fil' ? 'Work & Biz' : 'Work & Business',
                    title: lang === 'fil'
                      ? 'Trabaho at Youth Grants'
                      : 'Jobs & Business Grants',
                    keywords: 'AFAB · Clark · DTI · DOST',
                    Icon: Briefcase,
                    accent: <StartupSproutCoinIcon className="h-11 w-11 shrink-0" />,
                    onClick: () => onNavigate({ view: 'work-business' }),
                  },
                  {
                    id: 'feat-commute',
                    eyebrow: lang === 'fil' ? 'Pamasahe' : 'Commute',
                    title: lang === 'fil'
                      ? 'GPS Commute at 20% Off'
                      : 'GPS Commute & Fares',
                    keywords: lang === 'fil'
                      ? 'Est. Pamasahe · Google Maps'
                      : '20% Student Fare · Routes',
                    Icon: Bus,
                    accent: <JeepneyRoutePinIcon className="h-11 w-11 shrink-0" />,
                    onClick: onOpenCommute,
                  },
                  {
                    id: 'feat-tools',
                    eyebrow: lang === 'fil' ? 'Compare & QR' : 'Compare & Print',
                    title: lang === 'fil'
                      ? 'Shortlist at A4 QR Poster'
                      : 'Shortlist & QR Poster',
                    keywords: savedCount > 0
                      ? `${savedCount} Saved · Side-by-Side`
                      : (lang === 'fil' ? 'Ikumpara · Print A4 Poster' : 'Compare Costs · A4 Print'),
                    Icon: QrCode,
                    accent: <CompareChecklistQrIcon className="h-11 w-11 shrink-0" />,
                    onClick: savedCount > 0 ? onOpenShortlist : onOpenQrPoster,
                  },
                ].map((feat) => {
                  const FeatIcon = feat.Icon;
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={feat.onClick}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-[#DFD2BE] bg-[#FAF4E8]/80 px-4 py-3.5 text-left transition-all hover:border-[#D99B00] hover:bg-[#FFFDF9] active:scale-[0.99] cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8A5300]">
                          <FeatIcon className="h-3.5 w-3.5 text-[#5C3A21]" aria-hidden="true" />
                          <span>{feat.eyebrow}</span>
                        </span>
                        <h3 className="mt-1 font-display text-[15px] font-extrabold leading-snug text-[#231710] group-hover:text-[#5C3A21] sm:text-base">
                          {feat.title}
                        </h3>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C4738]">
                          <span>{feat.keywords}</span>
                          <ArrowRight className="h-3 w-3 text-[#8A5300] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </p>
                      </div>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-110">
                        {feat.accent}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-5 sm:space-y-6">
            {t.home.showcaseItems.map((item, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <motion.article
                  key={item.eyebrow}
                  variants={REVEAL_VARIANTS}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.04 }}
                  className={`group relative grid items-center gap-5 overflow-hidden rounded-[26px] border-[1.5px] border-[#DFD2BE] p-5 sm:grid-cols-12 sm:p-7 shadow-[0_3px_0_#D8C8B4,0_12px_28px_-16px_rgba(35,23,16,0.13)] ${
                    reversed
                      ? 'bg-gradient-to-br from-[#FFFDF9]/95 via-[#FCF6EA]/95 to-[#F7ECDA]/95'
                      : 'bg-gradient-to-br from-[#FFFDF9]/96 to-[#FBF3E4]/95'
                  }`}
                >
                  {/* Subtle hidden Easter egg motif opposite the corner ornament */}
                  {(() => {
                    const ShowcaseEgg = [
                      StandArrowIcon,
                      GojoGlassesIcon,
                      SaikiKLimitersIcon,
                      SanjiChefIcon,
                    ][idx % 4];
                    return (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute ${
                          reversed ? 'top-2.5 right-3' : 'bottom-2.5 right-3'
                        } opacity-30 transition-all duration-200 group-hover:scale-125 group-hover:opacity-85`}
                      >
                        <ShowcaseEgg className="h-5.5 w-5.5" />
                      </span>
                    );
                  })()}

                  {/* Unique subtle decorative corner ornament per showcase item */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    fill="none"
                    className={`pointer-events-none absolute ${
                      reversed ? '-bottom-3 -left-3' : '-top-3 -right-3'
                    } h-24 w-24 text-[#B8741A]/15`}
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
                    <div className="rounded-[20px] border border-[#DFD2BE] bg-[#FAF4E8]/90 p-4 text-center">
                      <ShowcaseArtwork index={idx} />
                      <div className="mt-2.5 border-t border-[#5C3A21]/[0.08] pt-2.5">
                        <p className="text-[11px] font-medium text-[#756153]">
                          {item.statLabel}
                        </p>
                        <p className="font-display text-base font-bold text-[#5C3A21] tabular-nums">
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
                    <h3 className="mt-1.5 font-display text-xl font-bold tracking-[-0.025em] text-[#231710] sm:text-2xl">
                      {withCourseCount(item.title)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#433227]">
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
            viewport={{ once: true, amount: 0.04 }}
            className="relative mt-10 overflow-hidden rounded-[28px] border border-[#D99B00]/30 bg-gradient-to-br from-[#4D301A] via-[#5C3A21] to-[#3A2312] px-6 py-9 text-center text-white shadow-[0_18px_40px_-16px_rgba(92,58,33,0.45)] sm:px-10"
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
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-4 opacity-35"
            >
              <JoestarBirthmarkIcon className="h-5 w-5" />
            </span>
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
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#D99B00]/65 bg-[#FEF7E0] px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#B88200] hover:bg-[#FDE68A]"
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
                <div className="relative overflow-hidden rounded-2xl border border-[#D99B00]/45 bg-[#FEF7E0] p-4 sm:p-5">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 bottom-2 opacity-35"
                  >
                    <SaikiKCoffeeJellyIcon className="h-5.5 w-5.5" />
                  </span>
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
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-1.5 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] transition-colors hover:bg-[#FFC21A]"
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
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#F4B400] bg-[#4A2E1A] px-3.5 py-1.5 text-xs font-bold text-[#FFE27A] shadow-[0_2px_0_#2A190D] transition-colors hover:bg-[#3A2312]"
                        >
                          <QrCode className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                          <span>Print School QR Poster</span>
                        </button>
                        <button
                          type="button"
                          onClick={onOpenAbout}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D99B00]/65 bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#B88200] hover:bg-[#FDE68A]"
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
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] transition-colors hover:bg-[#FFC21A] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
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
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#D99B00]/65 bg-[#FEF7E0] px-3.5 py-2 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#B88200] hover:bg-[#FDE68A]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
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

