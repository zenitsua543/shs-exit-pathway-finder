import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  REVEAL_VARIANTS,
  SPRING,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';
import {
  ArrowRight,
  Bookmark,
  Bus,
  Check,
  ChevronDown,
  Compass,
  Heart,
  HelpCircle,
  Mail,
  QrCode,
  Send,
  Share2,
  Star,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ShowcaseArtwork } from './StrandArtwork';
import { HeroInfographic } from './HeroInfographic';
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
  submitPublicFeedback,
  subscribePublicFeedback,
} from '../utils/feedbackRemote';

interface HomePageProps {
  onStartExplore: () => void;
  onOpenPreviousPathways: () => void;
  onOpenTutorial: () => void;
  onOpenCommute: () => void;
  onOpenShortlist: () => void;
  onOpenQrPoster: () => void;
  onOpenAbout: () => void;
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

  useEffect(() => {
    const unsubscribe = subscribePublicFeedback((remoteEntries) => {
      setFeedbackEntries(remoteEntries);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const summary = computeFeedbackSummary(feedbackEntries);
  const visibleReviews = showAllReviews
    ? summary.featured
    : summary.featured.slice(0, 4);

  const handleSubmitFeedback = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmittingFeedback) return;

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
              : 'Your feedback contains inappropriate language and cannot be posted. Please keep reviews respectful for fellow students.',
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
      setAuthorInput('');
      setSectionInput('');
      setRatingInput(5);
      setFeedbackNotice({
        type: 'success',
        text:
          lang === 'fil'
            ? 'Salamat! Naka-publish na ang iyong star rating at feedback para makita ng lahat.'
            : 'Thank you! Your star rating and feedback are now live for all visitors.',
      });
    } catch {
      setFeedbackNotice({
        type: 'error',
        text:
          lang === 'fil'
            ? 'Hindi naipadala ang iyong feedback ngayon. Pakitingnan ang koneksyon at subukan ulit.'
            : 'Could not publish your feedback right now. Please check your connection and try again.',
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
      {/* Full-Viewport Mobile-First Opening Screen: Unboxed Compass -> Pick Your Curriculum -> Compact Strip */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-64px)] max-w-5xl flex-col justify-between px-4 pt-3 pb-5 sm:px-6 sm:pt-5 sm:pb-7 lg:px-8">
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          animate="visible"
          className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center text-center"
        >
          <HeroInfographic>
            <div className="mx-auto flex w-full flex-col items-center text-center">
              <motion.p
                variants={STAGGER_ITEM}
                className="font-sans text-xs font-bold tracking-wider uppercase text-[#F4B400] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]"
              >
                {t.home.kicker}
              </motion.p>

              <motion.h1
                variants={STAGGER_ITEM}
                className="mt-1 max-w-2xl font-display text-[1.85rem] font-extrabold leading-[1.08] tracking-[-0.032em] text-[#FFFDF9] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-5xl"
              >
                {t.home.heroTitle}
              </motion.h1>

              <motion.p
                variants={STAGGER_ITEM}
                className="mt-1.5 text-[11px] font-semibold text-[#FDE68A]/90 tabular-nums"
              >
                {withCourseCount(t.home.heroProofLine)}
              </motion.p>

              {/* Main Primary CTA: Pick Your Curriculum (Front & Center on Startup) */}
              <motion.div variants={STAGGER_ITEM} className="mt-3.5 w-full max-w-md sm:max-w-2xl">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FCD34D]">
                  {t.home.curriculumHeading}
                </h2>
                <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    onClick={onStartExplore}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={IOS_SPRING}
                    className="group relative flex min-h-[68px] items-center justify-between gap-3 overflow-hidden rounded-[22px] border-[1.5px] border-[#FFF4D6]/85 bg-gradient-to-br from-[#FFE27A] via-[#F4B400] to-[#D99B00] px-4 py-3 text-left text-[#231710] shadow-[0_3px_0_#7D4E00,0_14px_26px_-10px_rgba(244,180,0,0.4)] transition-[border-color,box-shadow] duration-150 hover:border-[#FFFDF9] hover:shadow-[0_4px_0_#7D4E00,0_18px_32px_-10px_rgba(255,226,122,0.52)] active:translate-y-[2px] active:shadow-[0_0_0_3px_#FFF4D6,0_1px_0_#3A2312] cursor-pointer"
                  >
                    {/* Subtle celestial starburst & tilted orbit corner filigree */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 84 84"
                      fill="none"
                      className="pointer-events-none absolute -top-2 -right-2 h-16 w-16 text-[#3A2312]/16 transition-transform duration-300 group-hover:scale-110 group-hover:text-[#3A2312]/28"
                    >
                      <path
                        d="M58 6 Q61 21 76 24 Q61 27 58 42 Q55 27 40 24 Q55 21 58 6 Z"
                        fill="currentColor"
                      />
                      <ellipse
                        cx="58"
                        cy="24"
                        rx="22"
                        ry="8"
                        transform="rotate(-24 58 24)"
                        stroke="currentColor"
                        strokeWidth="1.1"
                      />
                    </svg>

                    <span className="relative z-10 flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2A190D] to-[#4A2F1A] text-[#FFE27A] ring-1 ring-[#FFF4D6]/45 shadow-inner transition-transform duration-200 group-hover:scale-105">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-5 w-5"
                          aria-hidden="true"
                        >
                          <path
                            d="M12 2.5 Q14 10 21.5 12 Q14 14 12 21.5 Q10 14 2.5 12 Q10 10 12 2.5 Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A2F1A]">
                          {lang === 'fil' ? 'Bagong 2 Track' : 'New 2 Tracks'}
                        </span>
                        <span className="mt-0.5 block font-display text-sm sm:text-base font-extrabold leading-tight text-[#1B1008]">
                          {t.home.btnExplore}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] font-semibold text-[#4A2F1A]">
                          {t.home.strengthenedSummary}
                        </span>
                      </span>
                    </span>

                    <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#231710] text-[#FFE27A] ring-1 ring-[#FFF4D6]/35 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-[#3A2312]">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={onOpenPreviousPathways}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={IOS_SPRING}
                    className="group relative flex min-h-[68px] items-center justify-between gap-3 overflow-hidden rounded-[22px] border-[1.5px] border-[#D99B00]/80 bg-gradient-to-br from-[#FFFDF9] via-[#FDF4DF] to-[#F6E2B8] px-4 py-3 text-left text-[#231710] shadow-[0_3px_0_#8A5300,0_12px_24px_-10px_rgba(0,0,0,0.45)] transition-[border-color,box-shadow] duration-150 hover:border-[#F4B400] hover:shadow-[0_4px_0_#B88200,0_16px_28px_-10px_rgba(244,180,0,0.3)] active:translate-y-[2px] active:shadow-[0_0_0_3px_#F4B400,0_1px_0_#3A2312] cursor-pointer"
                  >
                    {/* Subtle ornamental architectural corner linework */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 80 80"
                      fill="none"
                      className="pointer-events-none absolute -top-2 -right-2 h-16 w-16 text-[#D99B00]/25 transition-transform duration-300 group-hover:rotate-12 group-hover:text-[#D99B00]/40"
                    >
                      <circle cx="56" cy="24" r="26" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="56" cy="24" r="16" stroke="currentColor" strokeWidth="1" />
                    </svg>

                    <span className="relative z-10 flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5C3A21] to-[#3A2312] text-[#F4B400] ring-1 ring-[#D99B00]/50 shadow-inner transition-transform duration-200 group-hover:scale-105">
                        <Compass className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.11em] text-[#8A5300]">
                          {lang === 'fil' ? '6 Dating Strand' : '6 Classic Strands'}
                        </span>
                        <span className="mt-0.5 block font-display text-sm sm:text-base font-extrabold leading-tight text-[#231710]">
                          {t.strands.breadcrumbCurrent}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] font-semibold text-[#5C4738]">
                          ABM · HUMSS · STEM · TVL · Sports
                        </span>
                      </span>
                    </span>

                    <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3A2312] text-[#F4B400] ring-1 ring-[#D99B00]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-[#5C3A21]">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </motion.button>
                </div>
              </motion.div>

              <motion.div variants={STAGGER_ITEM} className="mt-2.5 w-full max-w-md sm:max-w-none">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={IOS_SPRING}
                    onClick={onOpenTutorial}
                    className="tap-card tap-card-yellow inline-flex min-h-[42px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold text-[#231710] whitespace-nowrap shrink-0"
                  >
                    <HelpCircle
                      className="h-4 w-4 text-[#231710] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t.home.btnTutorial}</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={IOS_SPRING}
                    onClick={onOpenCommute}
                    className="tap-card inline-flex min-h-[42px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
                  >
                    <Bus
                      className="h-4 w-4 text-[#8A5300] shrink-0"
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
                      className="tap-card inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
                    >
                      <Bookmark
                        className="h-4 w-4 text-[#8A5300]"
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
          className="pt-3 text-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING.gentle, delay: 0.8 }}
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF4E8]/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
            <span>{t.home.scrollHint}</span>
            <ChevronDown className="scroll-cue h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
          </div>
        </motion.div>
      </section>

      {/* One-Scroll Feature Showcase (Seamless over the continuous warm parchment backdrop) */}
      <section
        aria-labelledby="home-showcase-heading"
        className="relative z-10 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="relative mx-auto max-w-2xl overflow-hidden rounded-[26px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9]/94 px-6 py-6 text-center shadow-[0_3px_0_#D8C8B4,0_14px_30px_-16px_rgba(35,23,16,0.14)] sm:px-8"
            variants={REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D99B00]/80 via-[#F4B400] to-[#B8741A]/75"
            />
            <p className="font-sans text-xs font-semibold text-[#8A5300]">
              {t.home.showcaseIntroLabel}
            </p>
            <h2
              id="home-showcase-heading"
              className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#231710] sm:text-4xl"
            >
              {t.home.showcaseIntroTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5C4738]">
              {t.home.showcaseIntroSub}
            </p>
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

              <div className="flex items-center gap-3 rounded-2xl border border-[#D99B00]/35 bg-[#FEF7E0] px-4 py-2.5">
                <span className="font-display text-2xl font-extrabold text-[#231710] tabular-nums">
                  {summary.average.toFixed(1)}
                </span>
                <div>
                  <StarRow rating={summary.average} size="md" />
                  <p className="mt-0.5 text-[11px] font-semibold text-[#5C3A21] tabular-nums">
                    {summary.total} {summary.total === 1 ? 'rating' : 'ratings'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Left Column: Highlighted Star-Rated Feedback & Support Us Card */}
              <div className="space-y-4 lg:col-span-7">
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

              {/* Right Column: Interactive Star Rating & Feedback Submission Form */}
              <form
                onSubmit={handleSubmitFeedback}
                className="rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-4 sm:p-5 lg:col-span-5"
              >
                <h3 className="font-display text-base font-bold text-[#231710]">
                  {lang === 'fil' ? 'Magbigay ng Rating at Feedback' : 'Rate & Leave Feedback'}
                </h3>
                <p className="mt-0.5 text-xs text-[#5C4738]">
                  {lang === 'fil'
                    ? 'Ibahagi kung paano nakatulong ang SHS Exit sa pagpili ng track o kurso.'
                    : 'Share how SHS Exit helped you explore tracks, courses, or schools.'}
                </p>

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
                    placeholder="What helped you most, or what should we add next?"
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
                    disabled={isSubmittingFeedback}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432815] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    <Send className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                    <span>
                      {isSubmittingFeedback
                        ? lang === 'fil'
                          ? 'Nagpo-post...'
                          : 'Posting...'
                        : 'Submit Feedback'}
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

