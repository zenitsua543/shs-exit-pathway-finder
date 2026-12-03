import { useState, type FormEvent } from 'react';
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
import {
  DEVELOPER_CREDITS,
  buildDeveloperMailto,
  computeFeedbackSummary,
  loadFeedbackEntries,
  saveUserFeedbackEntry,
  type FeedbackEntry,
} from '../utils/feedback';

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
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const summary = computeFeedbackSummary(feedbackEntries);

  const handleSubmitFeedback = (event: FormEvent) => {
    event.preventDefault();
    if (!commentInput.trim()) {
      setFeedbackNotice(
        lang === 'fil'
          ? 'Pakilagay ang iyong maikling mensahe o feedback bago mag-post.'
          : 'Please write a short comment before posting your rating.',
      );
      return;
    }
    const updated = saveUserFeedbackEntry({
      author: authorInput,
      sectionOrRole: sectionInput,
      rating: ratingInput,
      comment: commentInput,
    });
    setFeedbackEntries(updated);
    setCommentInput('');
    setAuthorInput('');
    setSectionInput('');
    setRatingInput(5);
    setFeedbackNotice(
      lang === 'fil'
        ? 'Salamat! Naidagdag na ang iyong star rating at feedback sa ibaba.'
        : 'Thank you! Your star rating and feedback are now displayed below.',
    );
  };

  const handleSharePortal = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
    try {
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    } catch {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    }
  };

  return (
    <div className="relative overflow-x-clip">
      {/* Continuous top-to-bottom Brown -> Warm Parchment gradient + Square Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: [
            'linear-gradient(to right, rgba(244, 180, 0, 0.085) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(244, 180, 0, 0.085) 1px, transparent 1px)',
            'linear-gradient(to right, rgba(92, 58, 33, 0.095) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(92, 58, 33, 0.095) 1px, transparent 1px)',
            'radial-gradient(960px 480px at 50% 80px, rgba(244, 180, 0, 0.18), transparent 68%)',
            'linear-gradient(180deg, #25170E 0px, #3B2314 320px, #583720 600px, #7B4E2D 760px, #DFCBB0 940px, #F5EDE0 1120px, #F5EDE0 100%)',
          ].join(', '),
          backgroundSize:
            '32px 32px, 32px 32px, 160px 160px, 160px 160px, 100% 100%, 100% 100%',
        }}
      />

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
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    onClick={onStartExplore}
                    whileTap={{ scale: 0.97 }}
                    transition={IOS_SPRING}
                    className="tap-card tap-card-yellow group flex min-h-[56px] items-center justify-between gap-3 rounded-[20px] px-4 py-2.5 text-left text-[#231710]"
                  >
                    <span>
                      <span className="block font-display text-sm sm:text-base font-extrabold">
                        {t.home.btnExplore}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-semibold text-[#5C3A21]">
                        {t.home.strengthenedSummary}
                      </span>
                    </span>
                    <span className="tap-chip flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3A2312] text-[#F4B400]">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={onOpenPreviousPathways}
                    whileTap={{ scale: 0.97 }}
                    transition={IOS_SPRING}
                    className="tap-card group flex min-h-[56px] items-center justify-between gap-3 rounded-[20px] px-4 py-2.5 text-left text-[#231710]"
                  >
                    <span>
                      <span className="block font-display text-sm sm:text-base font-extrabold">
                        {t.strands.breadcrumbCurrent}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-medium text-[#5C4738]">
                        {t.home.previousSummary}
                      </span>
                    </span>
                    <span className="tap-chip flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5C3A21] text-[#FDF6EC]">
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

      {/* One-Scroll Feature Showcase (Seamless over the continuous grid gradient) */}
      <section
        aria-labelledby="home-showcase-heading"
        className="relative z-10 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="mx-auto max-w-2xl rounded-[26px] border border-[#5C3A21]/12 bg-[#FFFDF9]/90 px-6 py-6 text-center shadow-[0_12px_28px_-16px_rgba(35,23,16,0.14)] sm:px-8"
            variants={REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
          >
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
                  className="grid items-center gap-6 rounded-[30px] border border-[#5C3A21]/12 bg-[#FFFDF9]/92 p-6 sm:grid-cols-12 sm:p-9 shadow-[0_10px_28px_-16px_rgba(35,23,16,0.12)]"
                >
                  <div
                    className={`sm:col-span-5 ${
                      reversed ? 'sm:order-2' : 'sm:order-1'
                    }`}
                  >
                    <div className="rounded-[22px] border border-[#5C3A21]/10 bg-[#FAF4E8] p-5 text-center">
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
                    className={`sm:col-span-7 text-center sm:text-left ${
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
            className="mt-12 rounded-[30px] bg-[#5C3A21] px-6 py-10 text-center text-white shadow-[0_18px_40px_-16px_rgba(92,58,33,0.45)] sm:px-10"
          >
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
                  {lang === 'fil' ? 'Suporta at Rating ng Komunidad' : 'Community Feedback & Support Us'}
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
                  {summary.featured.map((entry) => (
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

                {/* Support Us Panel */}
                <div className="rounded-2xl border border-[#D99B00]/35 bg-[#FEF7E0] p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] text-[#231710]">
                      <Heart className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-[#231710]">
                        {lang === 'fil' ? 'Suportahan ang SHS Exit' : 'Support Us & Share SHS Exit'}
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
                              <span>Portal Link Copied!</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Share Portal Link</span>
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
                          <span>Credits &amp; About Team</span>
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
                  <p className="mt-2 text-xs font-semibold text-[#8A5300]">
                    {feedbackNotice}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432815]"
                  >
                    <Send className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                    <span>Post Feedback</span>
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
                    <span>Email Dev</span>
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

