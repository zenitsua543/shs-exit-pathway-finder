import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, HelpCircle, Layers, Search } from 'lucide-react';
import { TESDA_PROGRAMS } from '../data/tesda';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute, StrandId } from '../types/directory';
import {
  filterStrandsByFamily,
  getAllPrograms,
  getStrandFamily,
  getStrandSummaryStats,
  type StrandFamily,
} from '../utils/directory';
import { SPRING, STAGGER_CONTAINER, STAGGER_ITEM } from '../utils/motion';
import { Breadcrumbs } from './Breadcrumbs';
import { FrierenStaffIcon } from './FandomMotifs';
import { StrandArtwork } from './StrandArtwork';

interface StrandSelectionPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQuickSearch: () => void;
  onOpenTutorial: () => void;
}

type FilterOption = 'all' | StrandFamily;

const STRAND_ACCENT_STYLES: Record<
  StrandId,
  {
    topBar: string;
    stageWash: string;
    codeColor: string;
    taglineColor: string;
    hoverBorder: string;
  }
> = {
  abm: {
    topBar: 'bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#B88200]',
    stageWash: 'bg-[#FAF3E2]',
    codeColor: 'text-[#8A5300]',
    taglineColor: 'text-[#8A5300]',
    hoverBorder: 'hover:border-[#D99B00]',
  },
  humss: {
    topBar: 'bg-gradient-to-r from-[#9C4221] via-[#C05621] to-[#8C3B2B]',
    stageWash: 'bg-[#F8EFE7]',
    codeColor: 'text-[#8C3B2B]',
    taglineColor: 'text-[#8C3B2B]',
    hoverBorder: 'hover:border-[#C05621]',
  },
  stem: {
    topBar: 'bg-gradient-to-r from-[#166534] via-[#10B981] to-[#065F46]',
    stageWash: 'bg-[#F3F5EC]',
    codeColor: 'text-[#166534]',
    taglineColor: 'text-[#166534]',
    hoverBorder: 'hover:border-[#15803D]',
  },
  gas: {
    topBar: 'bg-gradient-to-r from-[#5C3A21] via-[#8A5300] to-[#D99B00]',
    stageWash: 'bg-[#F8F2E6]',
    codeColor: 'text-[#5C3A21]',
    taglineColor: 'text-[#8A5300]',
    hoverBorder: 'hover:border-[#8A5300]',
  },
  he: {
    topBar: 'bg-gradient-to-r from-[#B45309] via-[#F59E0B] to-[#9A4D08]',
    stageWash: 'bg-[#FAF1E3]',
    codeColor: 'text-[#9A4D08]',
    taglineColor: 'text-[#9A4D08]',
    hoverBorder: 'hover:border-[#D97706]',
  },
  ict: {
    topBar: 'bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#6D28D9]',
    stageWash: 'bg-[#F3EFEA]',
    codeColor: 'text-[#1E40AF]',
    taglineColor: 'text-[#1E40AF]',
    hoverBorder: 'hover:border-[#2563EB]',
  },
  afa: {
    topBar: 'bg-gradient-to-r from-[#15803D] via-[#65A30D] to-[#B45309]',
    stageWash: 'bg-[#F3F6EC]',
    codeColor: 'text-[#15803D]',
    taglineColor: 'text-[#3F6212]',
    hoverBorder: 'hover:border-[#4D7C0F]',
  },
  ia: {
    topBar: 'bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#5C3A21]',
    stageWash: 'bg-[#F9EFE8]',
    codeColor: 'text-[#9A3412]',
    taglineColor: 'text-[#9A3412]',
    hoverBorder: 'hover:border-[#C2410C]',
  },
  sports: {
    topBar: 'bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#1E3A8A]',
    stageWash: 'bg-[#F7F0EA]',
    codeColor: 'text-[#991B1B]',
    taglineColor: 'text-[#991B1B]',
    hoverBorder: 'hover:border-[#B91C1C]',
  },
  'arts-design': {
    topBar: 'bg-gradient-to-r from-[#6D28D9] via-[#DB2777] to-[#D97706]',
    stageWash: 'bg-[#F7EFF8]',
    codeColor: 'text-[#6D28D9]',
    taglineColor: 'text-[#86198F]',
    hoverBorder: 'hover:border-[#7C3AED]',
  },
};

export function StrandSelectionPage({
  onNavigate,
  onOpenQuickSearch,
  onOpenTutorial,
}: StrandSelectionPageProps) {
  const [familyFilter, setFamilyFilter] = useState<FilterOption>('all');
  const { t, lang } = useLanguage();
  const fil = lang === 'fil';

  const visibleStrands = filterStrandsByFamily(familyFilter);
  const totalStrands = filterStrandsByFamily('all').length;
  const academicCount = filterStrandsByFamily('academic').length;
  const tvlCount = filterStrandsByFamily('tvl').length;
  const specializedCount = filterStrandsByFamily('specialized').length;
  const totalCourses = getAllPrograms().length;
  const totalTesda = TESDA_PROGRAMS.length;

  const filterTabs: ReadonlyArray<{
    id: FilterOption;
    label: string;
    count: number;
  }> = [
    { id: 'all', label: fil ? 'Lahat' : 'All Strands', count: totalStrands },
    { id: 'academic', label: 'Academic', count: academicCount },
    { id: 'tvl', label: 'TVL Track', count: tvlCount },
    { id: 'specialized', label: fil ? 'Sports at Arts' : 'Sports & Arts', count: specializedCount },
  ];

  const getFamilyDisplayLabel = (strandId: StrandId) => {
    const family = getStrandFamily(strandId);
    if (family === 'academic') {
      return 'Academic Strand';
    }
    if (family === 'tvl') {
      return 'TVL Specialization';
    }
    return strandId === 'arts-design' ? 'Arts & Design Track' : 'Sports Track';
  };

  return (
    <section className="mx-auto flex min-h-[calc(100svh-112px)] w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
      <Breadcrumbs
        items={[
          { label: t.nav.home, route: { view: 'home' } },
          { label: t.strands.breadcrumbCurrent },
        ]}
        backLabel={t.strands.backHome}
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Architectural Espresso & Gold Editorial Masthead */}
      <motion.header
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="relative mt-5 overflow-hidden rounded-[28px] border border-[#5C3A21] bg-[#3A2312] text-[#FFFDF9] shadow-[0_18px_40px_-18px_rgba(35,23,16,0.42)]"
      >
        {/* Ambient golden-brown luminescence */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 88% 18%, rgba(244, 180, 0, 0.22) 0%, rgba(138, 83, 0, 0.08) 42%, transparent 72%)',
          }}
        />

        {/* Delicate geometric compass arcs on right edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 220"
          fill="none"
          className="pointer-events-none absolute right-0 bottom-0 h-56 w-80 text-[#F4B400]/15"
        >
          <circle cx="250" cy="110" r="95" stroke="currentColor" strokeWidth="1" strokeDasharray="5 6" />
          <circle cx="250" cy="110" r="64" stroke="currentColor" strokeWidth="1" />
          <line x1="120" y1="110" x2="320" y2="110" stroke="currentColor" strokeWidth="0.9" />
          <line x1="250" y1="10" x2="250" y2="210" stroke="currentColor" strokeWidth="0.9" />
        </svg>

        <div className="relative z-10 grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <motion.p
              variants={STAGGER_ITEM}
              className="text-xs font-semibold tracking-wide text-[#F4B400]"
            >
              {t.strands.cohort}
            </motion.p>

            <motion.h1
              variants={STAGGER_ITEM}
              className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#FFFDF9] sm:text-4xl"
            >
              {t.strands.title}
            </motion.h1>

            <motion.p
              variants={STAGGER_ITEM}
              className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F5E6D3]/90 sm:text-base"
            >
              {t.strands.subtitle}
            </motion.p>

            <motion.div variants={STAGGER_ITEM} className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenQuickSearch}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#231710] shadow-[0_2px_0_#C9B396] transition hover:bg-[#FEF7E0] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
                <span>{t.strands.searchBtn}</span>
              </button>

              <button
                type="button"
                onClick={onOpenTutorial}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-sm font-bold text-[#231710] shadow-[0_2px_0_#966A00] transition hover:bg-[#FFC21A] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <HelpCircle className="h-4 w-4 text-[#231710]" aria-hidden="true" />
                <span>{t.strands.tutorialBtn}</span>
              </button>
            </motion.div>
          </div>

          {/* Unboxed Editorial Directory Ledger */}
          <motion.dl
            variants={STAGGER_ITEM}
            className="grid grid-cols-3 gap-3 border-t border-[#F4B400]/20 pt-5 lg:col-span-4 lg:grid-cols-1 lg:gap-3.5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7"
          >
            <div>
              <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                {fil ? 'Mga Strand' : 'Previous Strands'}
              </dt>
              <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#F4B400] tabular-nums">
                  {String(totalStrands).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium leading-tight text-[#F5E6D3]/85">
                  ABM – Arts &amp; TVL
                </span>
              </dd>
            </div>

            <div className="lg:border-t lg:border-[#F4B400]/15 lg:pt-3">
              <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                {fil ? 'Kurso sa Kolehiyo' : 'College Courses'}
              </dt>
              <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                  {totalCourses}
                </span>
                <span className="text-[11px] font-medium leading-tight text-[#F5E6D3]/85">
                  Bataan &amp; Pampanga
                </span>
              </dd>
            </div>

            <div className="lg:border-t lg:border-[#F4B400]/15 lg:pt-3">
              <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                {fil ? 'TESDA Options' : 'TESDA Certs'}
              </dt>
              <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                  {totalTesda}
                </span>
                <span className="text-[11px] font-medium leading-tight text-[#F5E6D3]/85">
                  NC I – Diploma
                </span>
              </dd>
            </div>
          </motion.dl>
        </div>
      </motion.header>

      {/* Segmented Strand Family Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label={
            fil
              ? 'Salain ang mga dating strand'
              : 'Filter previous curriculum strands'
          }
          className="inline-flex w-full items-center gap-1 overflow-x-auto rounded-2xl border border-[#5C3A21]/12 bg-[#EAE0D0] p-1 sm:w-auto"
        >
          {filterTabs.map((tab) => {
            const active = familyFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFamilyFilter(tab.id)}
                className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 sm:flex-initial cursor-pointer ${
                  active
                    ? 'border border-[#B88200] bg-[#F4B400] text-[#231710] shadow-[0_2px_6px_-1px_rgba(184,130,0,0.3)]'
                    : 'text-[#5C4738] hover:text-[#231710]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums ${
                    active ? 'text-[#8A5300]' : 'text-[#756153]'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium text-[#5C4738] tabular-nums">
          {fil
            ? `Ipinapakita ang ${visibleStrands.length} sa ${totalStrands} strand · Piliin ang iyong Grade 12 strand`
            : `Showing ${visibleStrands.length} of ${totalStrands} pathways · Tap your Grade 12 strand`}
        </p>
      </div>

      {/* 10 Previous-Curriculum Strand Folio Cards Grid */}
      <div className="mt-5 grid flex-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleStrands.map((strand, index) => {
          const stats = getStrandSummaryStats(strand.id);
          const localized = t.strands.trackCopy[strand.id];
          const accent = STRAND_ACCENT_STYLES[strand.id];
          const courseLabel =
            stats.courseCount === 1
              ? t.strands.coursesSingular
              : t.strands.coursesPlural;

          return (
            <motion.button
              key={strand.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                ...SPRING.smooth,
                delay: index * 0.04,
              }}
              whileHover={{ y: -3, transition: SPRING.snappy }}
              whileTap={{ scale: 0.975, transition: SPRING.snappy }}
              onClick={() =>
                onNavigate({ view: 'strand-programs', strandId: strand.id })
              }
              className={`group flex h-full flex-col overflow-hidden rounded-[24px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] text-left shadow-[0_3px_0_#D8C8B4,0_12px_28px_-16px_rgba(35,23,16,0.18)] transition-[border-color,box-shadow] duration-150 ${accent.hoverBorder} hover:shadow-[0_4px_0_#D99B00,0_18px_34px_-16px_rgba(92,58,33,0.22)] active:border-[#231710] active:shadow-[0_0_0_3px_#F4B400,0_1px_0_#231710] cursor-pointer`}
            >
              {/* Signature top color hairline bar */}
              <span aria-hidden="true" className={`h-1.5 w-full shrink-0 ${accent.topBar}`} />

              {/* Upper Illustrated Crest Band */}
              <div
                className={`w-full border-b border-[#5C3A21]/[0.08] px-5 pt-3.5 pb-4 ${accent.stageWash}`}
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#5C4738]">
                    {getFamilyDisplayLabel(strand.id)}
                  </span>
                  <span
                    className={`font-display text-sm font-extrabold tracking-wide tabular-nums ${accent.codeColor}`}
                  >
                    {strand.code}
                  </span>
                </div>

                <div className="flex justify-center py-0.5">
                  <StrandArtwork strandId={strand.id} />
                </div>
              </div>

              {/* Lower Editorial Copy & Preview Fields */}
              <div className="flex w-full flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <h2 className="font-display text-lg font-extrabold leading-snug tracking-[-0.02em] text-[#231710] transition-colors group-hover:text-[#5C3A21]">
                    {localized.name}
                  </h2>

                  <p className={`mt-1 text-xs font-semibold ${accent.taglineColor}`}>
                    {localized.tagline}
                  </p>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C4738]">
                    {localized.summary}
                  </p>

                  {stats.topCategories.length > 0 && (
                    <p className="mt-3.5 text-xs leading-relaxed text-[#6B5546]">
                      <span className="font-semibold text-[#231710]">
                        {fil ? 'Mga larangan:' : 'Focus fields:'}
                      </span>{' '}
                      {stats.topCategories.join(' · ')}
                    </p>
                  )}
                </div>

                {/* Tactile Card Footer */}
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#5C3A21]/[0.08] pt-3.5">
                  <span className="text-xs font-bold text-[#5C3A21] tabular-nums">
                    {stats.courseCount} {courseLabel} · {stats.tesdaCount} TESDA
                  </span>

                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#231710]">
                    <span>
                      {t.strands.explorePrefix} {strand.code}
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5C3A21] text-[#F4B400] transition-all duration-150 group-hover:translate-x-0.5 group-hover:bg-[#F4B400] group-hover:text-[#231710]">
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Reference Note & Strengthened Curriculum Cross-Link */}
      <footer className="relative mt-8 flex flex-col gap-4 overflow-hidden rounded-[22px] border border-[#D99B00]/35 bg-[#FAF4E8] p-5 sm:flex-row sm:items-center sm:justify-between">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-1 opacity-30"
        >
          <FrierenStaffIcon className="h-6 w-6" />
        </span>
        <p className="max-w-3xl text-xs leading-relaxed text-[#5C4738]">
          {fil
            ? 'Kasama rito ang lahat ng sampung dating SHS pathway: Academic (ABM, HUMSS, STEM, GAS), TVL (HE, ICT, AFA, IA), Sports Track, at Arts & Design Track para sa mga Grade 12 sa lumang curriculum.'
            : 'All ten previous-curriculum pathways are available for Grade 12 cohorts: Academic strands (ABM, HUMSS, STEM, GAS), TVL specializations (HE, ICT, AFA, IA), Sports Track, and Arts & Design Track.'}
        </p>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'tracks' })}
          className="relative z-10 inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#B88200] bg-[#FEF7E0] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#D99B00] transition hover:bg-[#F4B400] whitespace-nowrap cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
          <span>
            {fil ? 'Tingnan ang Strengthened SHS' : 'Switch to Strengthened SHS'}
          </span>
        </button>
      </footer>
    </section>
  );
}
