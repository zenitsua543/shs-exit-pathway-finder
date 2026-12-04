import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, HelpCircle, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { getAllStrands, getProgramsByStrand } from '../utils/directory';
import { STAGGER_CONTAINER, STAGGER_ITEM } from '../utils/motion';
import { Breadcrumbs } from './Breadcrumbs';
import { InteractiveCard } from './InteractiveCard';
import { StrandArtwork } from './StrandArtwork';
import { StrandMatcherModal } from './StrandMatcherModal';

interface StrandSelectionPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQuickSearch: () => void;
  onOpenTutorial: () => void;
}

export function StrandSelectionPage({
  onNavigate,
  onOpenQuickSearch,
  onOpenTutorial,
}: StrandSelectionPageProps) {
  const [matcherOpen, setMatcherOpen] = useState(false);
  const { t, lang } = useLanguage();
  const strands = getAllStrands();

  return (
    <section className="mx-auto flex min-h-[calc(100svh-112px)] w-full max-w-6xl flex-col px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <Breadcrumbs
        items={[
          { label: t.nav.home, route: { view: 'home' } },
          { label: t.strands.breadcrumbCurrent },
        ]}
        backLabel={t.strands.backHome}
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Top Header matching TrackSelectionPage layout */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="mt-5"
      >
        <motion.p
          variants={STAGGER_ITEM}
          className="text-xs font-semibold uppercase tracking-[0.13em] text-[#8A5300]"
        >
          {t.strands.cohort}
        </motion.p>
        <motion.h1
          variants={STAGGER_ITEM}
          className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#231710] sm:text-4xl"
        >
          {t.strands.title}
        </motion.h1>
        <motion.p
          variants={STAGGER_ITEM}
          className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5C4738] sm:text-base"
        >
          {t.strands.subtitle}
        </motion.p>

        <motion.div variants={STAGGER_ITEM} className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenQuickSearch}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-4 text-sm font-semibold text-[#5C3A21] shadow-[0_2px_0_#D8C8B4] transition hover:border-[#D99B00] hover:bg-white"
          >
            <Search className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
            <span>{t.strands.searchBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTutorial}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 text-sm font-bold text-[#231710] shadow-[0_2px_0_#B88200] transition hover:bg-[#FFC21A]"
          >
            <HelpCircle className="h-4 w-4 text-[#231710]" aria-hidden="true" />
            <span>{t.strands.tutorialBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setMatcherOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-4 text-sm font-semibold text-white shadow-[0_2px_0_#3A2312] transition hover:bg-[#432815]"
          >
            <Compass className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
            <span>{t.strands.matcherBtn}</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Previous-curriculum pathways retained for affected Grade 12 cohorts */}
      <div className="mt-8 grid flex-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {strands.map((strand, index) => {
          const programs = getProgramsByStrand(strand.id);
          const localized = t.strands.trackCopy[strand.id];

          return (
            <InteractiveCard
              key={strand.id}
              index={index}
              onClick={() =>
                onNavigate({ view: 'strand-programs', strandId: strand.id })
              }
            >
              <div className="text-center">
                <StrandArtwork strandId={strand.id} />

                <p className="mt-3 font-sans text-xs font-semibold text-[#8A5300] tabular-nums">
                  {strand.code} · {programs.length}{' '}
                  {programs.length === 1
                    ? t.strands.coursesSingular
                    : t.strands.coursesPlural}
                </p>

                <h2 className="mt-1.5 font-display text-lg font-bold tracking-[-0.02em] text-[#231710] sm:text-xl group-hover:text-[#5C3A21] transition-colors">
                  {localized.name}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#756153]">
                  {localized.tagline}
                </p>

                <p className="mt-2.5 text-sm leading-relaxed text-[#5C4738]">
                  {localized.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[#5C3A21]/[0.08] pt-3.5 text-sm font-semibold text-[#5C3A21]">
                <span>
                  {t.strands.explorePrefix} {strand.code}{' '}
                  {t.strands.coursesPlural === 'kurso' ? 'na Kurso' : 'Courses'}
                </span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </InteractiveCard>
          );
        })}
      </div>

      <p className="mt-8 border-t border-[#5C3A21]/12 pt-4 text-[11px] leading-relaxed text-[#756153]">
        {lang === 'fil'
          ? 'Ito ang anim na piniling dating label: ang ABM, HUMSS, at STEM ay Academic strands; ang HE at ICT ay TVL specializations; at ang Sports ay hiwalay na track. Hindi kasama rito ang GAS at Arts & Design. Para sa Strengthened SHS, gamitin ang dalawang track at elective clusters sa pangunahing pahina.'
          : 'These six selected legacy filters are retained for learners covered by the previous SHS curriculum: ABM, HUMSS, and STEM were Academic strands; HE and ICT were TVL specializations; Sports was a separate track. GAS and Arts & Design are not represented in this directory. The Strengthened SHS curriculum uses two tracks and elective clusters.'}
      </p>

      <StrandMatcherModal
        isOpen={matcherOpen}
        onClose={() => setMatcherOpen(false)}
        onNavigate={onNavigate}
      />
    </section>
  );
}
