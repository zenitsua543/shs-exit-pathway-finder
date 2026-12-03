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
  ChevronDown,
  HelpCircle,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ShowcaseArtwork } from './StrandArtwork';
import { HeroInfographic } from './HeroInfographic';
import { getAllPrograms } from '../utils/directory';

interface HomePageProps {
  onStartExplore: () => void;
  onOpenPreviousPathways: () => void;
  onOpenTutorial: () => void;
  onOpenCommute: () => void;
  onOpenShortlist: () => void;
  savedCount: number;
}

const IOS_SPRING = SPRING.snappy;

export function HomePage({
  onStartExplore,
  onOpenPreviousPathways,
  onOpenTutorial,
  onOpenCommute,
  onOpenShortlist,
  savedCount,
}: HomePageProps) {
  const { t } = useLanguage();
  const courseProfileCount = getAllPrograms().length;
  const withCourseCount = (value: string) => value.replace(/\b(?:90|96|98|99|106|114)\b/g, String(courseProfileCount));

  return (
    <div>
      {/* Full-Viewport Mobile-First Opening Screen with Infographic on Top */}
      <section className="mx-auto flex min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-64px)] max-w-5xl flex-col justify-between px-4 pt-5 pb-6 sm:px-6 sm:pt-8 sm:pb-8 lg:px-8">
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          animate="visible"
          className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center text-center"
        >
          {/* Top Infographic Banner */}
          <motion.div
            variants={STAGGER_ITEM}
            className="ios-card w-full overflow-hidden rounded-[28px]"
          >
            <HeroInfographic />

            <div className="border-t border-[#5C3A21]/[0.08] px-4 py-2.5 text-xs font-semibold text-[#5C3A21] tabular-nums">
              {withCourseCount(t.home.heroProofLine)}
            </div>
          </motion.div>

          <motion.p variants={STAGGER_ITEM} className="mt-5 font-sans text-xs font-semibold tracking-wide text-[#8A5300]">
            {t.home.kicker}
          </motion.p>

          <motion.h1 variants={STAGGER_ITEM} className="mt-2 max-w-2xl font-display text-[1.95rem] font-bold leading-[1.1] tracking-[-0.032em] text-[#231710] sm:text-5xl">
            {t.home.heroTitle}
          </motion.h1>

          <motion.div variants={STAGGER_ITEM} className="mt-6 w-full max-w-md sm:max-w-2xl">
            <h2 className="text-xs font-bold uppercase tracking-[0.13em] text-[#8A5300]">{t.home.curriculumHeading}</h2>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              <motion.button
                type="button"
                onClick={onStartExplore}
                whileTap={{ scale: 0.97 }}
                transition={IOS_SPRING}
                className="tap-card tap-card-primary group flex min-h-[64px] items-center justify-between gap-3 rounded-[22px] px-4 py-3 text-left"
              >
                <span>
                  <span className="block font-display text-base font-bold">{t.home.btnExplore}</span>
                  <span className="mt-0.5 block text-xs text-[#FDF6EC]/90">{t.home.strengthenedSummary}</span>
                </span>
                <span className="tap-chip flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4B400] text-[#231710]">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </motion.button>
              <motion.button
                type="button"
                onClick={onOpenPreviousPathways}
                whileTap={{ scale: 0.97 }}
                transition={IOS_SPRING}
                className="tap-card group flex min-h-[64px] items-center justify-between gap-3 rounded-[22px] px-4 py-3 text-left text-[#231710]"
              >
                <span>
                  <span className="block font-display text-base font-bold">{t.strands.breadcrumbCurrent}</span>
                  <span className="mt-0.5 block text-xs text-[#5C4738]">{t.home.previousSummary}</span>
                </span>
                <span className="tap-chip flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5C3A21] text-[#FDF6EC]">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </motion.button>
            </div>
          </motion.div>

          <motion.div variants={STAGGER_ITEM} className="mt-3 w-full max-w-md sm:max-w-none">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={IOS_SPRING}
                onClick={onOpenTutorial}
                className="tap-card inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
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
                className="tap-card inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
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
                  className="tap-card inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-[#231710] whitespace-nowrap shrink-0"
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
        </motion.div>

        {/* Gentle Scroll Cue at the Bottom of First Fold */}
        <motion.div
          className="pt-4 text-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING.gentle, delay: 0.9 }}
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#756153]">
            <span>{t.home.scrollHint}</span>
            <ChevronDown className="scroll-cue h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
          </div>
        </motion.div>
      </section>

      {/* One-Scroll Apple-Style Look-Only Feature Showcase */}
      <section
        aria-labelledby="home-showcase-heading"
        className="border-t border-[#5C3A21]/[0.08] bg-[#FFFDF9]/80 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="mx-auto max-w-2xl text-center"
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
                  className="grid items-center gap-6 rounded-[30px] border border-[#5C3A21]/10 bg-[#FAF7F2]/80 p-6 sm:grid-cols-12 sm:p-9 shadow-[0_10px_28px_-16px_rgba(35,23,16,0.12)]"
                >
                  <div
                    className={`sm:col-span-5 ${
                      reversed ? 'sm:order-2' : 'sm:order-1'
                    }`}
                  >
                    <div className="rounded-[22px] border border-[#5C3A21]/10 bg-[#FFFDF9] p-5 text-center">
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
        </div>
      </section>
    </div>
  );
}
