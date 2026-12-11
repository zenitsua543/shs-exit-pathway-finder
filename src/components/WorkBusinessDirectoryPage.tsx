import { memo, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Bus,
  CheckCircle2,
  ExternalLink,
  Layers,
  MapPin,
  RotateCcw,
  Search,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  AppRoute,
  Province,
  StrandId,
  WorkBusinessExitType,
  WorkBusinessOpportunity,
} from '../types/directory';
import {
  useAsyncLoader,
  workBusinessBundleLoader,
} from '../utils/asyncData';
import { BACKDROP_VARIANTS, SHEET_VARIANTS, SPRING } from '../utils/motion';
import { acquireBodyScrollLock } from '../utils/scrollLock';
import { Breadcrumbs } from './Breadcrumbs';
import { NoFaceIcon } from './FandomMotifs';
import { InteractiveCard } from './InteractiveCard';
import { RouteLoadingSkeleton } from './RouteLoadingSkeleton';

interface WorkBusinessDirectoryPageProps {
  initialExitType?: WorkBusinessExitType;
  initialStrandId?: StrandId;
  savedProgramIds: readonly string[];
  onToggleSaved: (entryId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: (targetId: string) => void;
}

type WorkBundle = NonNullable<
  ReturnType<typeof workBusinessBundleLoader.getSync>
>;

const WORK_PAGE_SIZE = 15;

interface WorkOpportunityCardProps {
  item: WorkBusinessOpportunity;
  index: number;
  isSaved: boolean;
  onSelectDetail: (item: WorkBusinessOpportunity) => void;
  onToggleSaved: (entryId: string) => void;
}

const WorkOpportunityCard = memo(function WorkOpportunityCard({
  item,
  index,
  isSaved,
  onSelectDetail,
  onToggleSaved,
}: WorkOpportunityCardProps) {
  const savedKey = `work:${item.id}`;
  const isEmployment = item.exitType === 'employment';

  return (
    <InteractiveCard
      index={index}
      onClick={() => onSelectDetail(item)}
      ariaLabel={`View details for ${item.title}`}
      topRightAction={
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSaved(savedKey);
          }}
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remove ${item.title} from Shortlist`
              : `Add ${item.title} to Shortlist`
          }
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
            isSaved
              ? 'ios26-btn-gold text-[#231710]'
              : 'ios26-btn-amber-soft text-[#5C3A21]'
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${
              isSaved ? 'fill-[#231710] text-[#231710]' : 'text-[#9A6B00]'
            }`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Saved' : '+ Save'}</span>
        </button>
      }
    >
      <div className="w-full">
        <div className="flex flex-wrap items-center gap-2 pr-20 text-[11px] font-bold">
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 ${
              isEmployment
                ? 'border-[#166534]/25 bg-[#ECFDF5] text-[#166534]'
                : 'border-[#D99B00]/40 bg-[#FFFBEB] text-[#9A6B00]'
            }`}
          >
            {isEmployment ? (
              <Briefcase className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Store className="h-3 w-3" aria-hidden="true" />
            )}
            <span>
              {isEmployment ? 'Exit 3 · Employment' : 'Exit 4 · Entrepreneurship'}
            </span>
          </span>

          <span className="rounded-lg border border-[#5C3A21]/12 bg-[#FAF4E8] px-2 py-0.5 text-[#5C4738]">
            {item.province} · {item.municipality}
          </span>
        </div>

        <h2 className="mt-2.5 font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#231710]">
          {item.title}
        </h2>

        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#9A6B00]">
          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{item.organization}</span>
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[#433227]">
          {item.summary}
        </p>

        <div className="mt-3 rounded-xl bg-[#FAF7F2] p-3 text-xs text-[#433227]">
          <p className="flex items-center gap-1.5 font-semibold text-[#5C3A21]">
            <Wallet className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
            <span>Starting Pay / Allowance / Grant:</span>
          </p>
          <p className="mt-0.5 leading-relaxed">{item.benefitsOrPayRange}</p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {item.recommendedStrands.map((st) => (
            <span
              key={st}
              className="rounded-md border border-[#5C3A21]/12 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#5C4738]"
            >
              {st}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex w-full items-center justify-between border-t border-[#5C3A21]/[0.08] pt-3 text-xs font-bold text-[#9A6B00]">
        <span>View Requirements &amp; Details</span>
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </InteractiveCard>
  );
});

export function WorkBusinessDirectoryPage(
  props: WorkBusinessDirectoryPageProps,
) {
  const mods = useAsyncLoader(workBusinessBundleLoader);
  if (!mods) {
    return <RouteLoadingSkeleton />;
  }
  return <WorkBusinessDirectoryContent {...props} mods={mods} />;
}

function WorkBusinessDirectoryContent({
  initialExitType,
  initialStrandId,
  savedProgramIds,
  onToggleSaved,
  onNavigate,
  onOpenCommute,
  mods,
}: WorkBusinessDirectoryPageProps & { mods: WorkBundle }) {
  const { WORK_AND_BUSINESS_OPPORTUNITIES, filterWorkBusinessOpportunities } =
    mods.workBusiness;
  const { getAllStrands, getStrandById } = mods.directory;
  const { lang } = useLanguage();
  const fil = lang === 'fil';

  const [exitType, setExitType] = useState<WorkBusinessExitType | ''>(
    initialExitType ?? '',
  );
  const [selectedProvince, setSelectedProvince] = useState<Province | ''>('');
  const [selectedMunicipality, setSelectedMunicipality] = useState<string>('');
  const [selectedStrand, setSelectedStrand] = useState<StrandId | ''>(
    initialStrandId ?? '',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(WORK_PAGE_SIZE);
  const [activeDetail, setActiveDetail] =
    useState<WorkBusinessOpportunity | null>(null);

  useEffect(() => {
    setExitType(initialExitType ?? '');
  }, [initialExitType]);

  useEffect(() => {
    setSelectedStrand(initialStrandId ?? '');
  }, [initialStrandId]);

  useEffect(() => {
    setVisibleCount(WORK_PAGE_SIZE);
  }, [
    exitType,
    selectedProvince,
    selectedMunicipality,
    selectedStrand,
    searchQuery,
  ]);

  useEffect(() => {
    if (!activeDetail) return;
    const releaseScrollLock = acquireBodyScrollLock();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveDetail(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      releaseScrollLock();
      window.removeEventListener('keydown', onKey);
    };
  }, [activeDetail]);

  const strands = useMemo(() => getAllStrands(), [getAllStrands]);

  const municipalities = useMemo(() => {
    const set = new Set<string>();
    for (const item of WORK_AND_BUSINESS_OPPORTUNITIES) {
      if (!selectedProvince || item.province === selectedProvince) {
        set.add(item.municipality);
      }
    }
    return Array.from(set).sort();
  }, [WORK_AND_BUSINESS_OPPORTUNITIES, selectedProvince]);

  const filteredItems = useMemo(() => {
    return filterWorkBusinessOpportunities({
      exitType,
      province: selectedProvince,
      strandId: selectedStrand,
      query: searchQuery,
    }).filter((item) =>
      selectedMunicipality ? item.municipality === selectedMunicipality : true,
    );
  }, [
    filterWorkBusinessOpportunities,
    exitType,
    selectedProvince,
    selectedMunicipality,
    selectedStrand,
    searchQuery,
  ]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  const employmentCount = useMemo(
    () =>
      WORK_AND_BUSINESS_OPPORTUNITIES.filter(
        (item) => item.exitType === 'employment',
      ).length,
    [WORK_AND_BUSINESS_OPPORTUNITIES],
  );
  const entrepreneurshipCount = useMemo(
    () =>
      WORK_AND_BUSINESS_OPPORTUNITIES.filter(
        (item) => item.exitType === 'entrepreneurship',
      ).length,
    [WORK_AND_BUSINESS_OPPORTUNITIES],
  );

  const handleReset = () => {
    setExitType('');
    setSelectedProvince('');
    setSelectedMunicipality('');
    setSelectedStrand('');
    setSearchQuery('');
    setVisibleCount(WORK_PAGE_SIZE);
    onNavigate({ view: 'work-business' });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          {
            label: fil
              ? 'Trabaho at Negosyo (Exits 3 & 4)'
              : 'Work & Business (Exits 3 & 4)',
          },
        ]}
        backLabel="Back to Home"
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Dark Espresso Hero Masthead */}
      <div className="ios-glass-dark relative mt-4 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2D1A0E] via-[#3A2312] to-[#4A2E1A] p-6 sm:p-8 text-center text-[#FFFDF9] shadow-[0_18px_40px_-18px_rgba(35,23,16,0.48)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(253, 230, 138, 0.16) 0%, rgba(202, 138, 4, 0.08) 44%, transparent 74%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-[#FDE68A]">
            {fil
              ? 'DepEd SHS Exits 3 & 4 · Bataan at Pampanga'
              : 'DepEd SHS Exits 3 & 4 · Bataan & Pampanga'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#FFFDF9] sm:text-4xl">
            {fil
              ? 'Direktoryo ng Trabaho at Negosyo'
              : 'Employment & Entrepreneurship Hub'}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#F5E6D3]/90">
            {fil
              ? 'Para sa mga Grade 12 na nais nang magtrabaho (FAB Mariveles, Clark, DOLE JobStart, PESO, DICT Digital Jobs) o magsimula ng negosyo gamit ang suporta ng DTI Negosyo Center, DA, at DOST.'
              : 'For Grade 12 graduates entering immediate employment (AFAB Mariveles, Clark Freeport, DOLE JobStart, PESO, DICT Digital Jobs) or starting a micro-enterprise via DTI Negosyo Centers, DA, and DOST grants.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenCommute('work-afab-mariveles')}
              className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#3B2312] cursor-pointer"
            >
              <Bus className="h-4 w-4" aria-hidden="true" />
              <span>
                {fil
                  ? 'Biyahe Papuntang FAB / Clark / Capitol'
                  : 'Commute to FAB / Clark / Capitol'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'tesda' })}
              className="ios26-btn-clear-dark inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#FFFDF9] cursor-pointer"
            >
              <Layers className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
              <span>
                {fil
                  ? 'Tingnan din: TESDA Skills (Exit 2)'
                  : 'Pair with TESDA NC II (Exit 2)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Segmented Exit Type Switcher */}
      <div className="mt-7 flex justify-center">
        <LayoutGroup id="work-dir-tabs">
          <div
            role="tablist"
            aria-label="Work and Business exit categories"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[24px] sm:rounded-full ios-tablist-track p-1.5"
          >
            {(
              [
                { id: '' as const, label: `All Exits (${WORK_AND_BUSINESS_OPPORTUNITIES.length})` },
                { id: 'employment' as const, label: `Exit 3 · Employment (${employmentCount})` },
                { id: 'entrepreneurship' as const, label: `Exit 4 · Entrepreneurship (${entrepreneurshipCount})` },
              ]
            ).map((tab) => {
              const selected = exitType === tab.id;
              return (
                <button
                  key={tab.id || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setExitType(tab.id)}
                  className={`relative min-h-[44px] rounded-full px-4.5 py-2 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'font-bold text-[#231710]'
                      : 'text-[#433227] font-semibold hover:text-[#231710]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="work-dir-tab-pill"
                      transition={SPRING.tab}
                      className="ios26-btn-gold absolute inset-0 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Filters Card (Matches TesdaDirectoryPage exact tokens) */}
      <div className="ios-card mt-6 rounded-[22px] p-5">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-3">
            <label
              htmlFor="work-strand-filter"
              className="block text-xs font-medium text-[#5C4738]"
            >
              Recommended SHS Strand
            </label>
            <select
              id="work-strand-filter"
              value={selectedStrand}
              onChange={(e) =>
                setSelectedStrand((e.target.value as StrandId) || '')
              }
              className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
            >
              <option value="">All SHS Strands / Tracks</option>
              {strands.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="work-province-filter"
              className="block text-xs font-medium text-[#5C4738]"
            >
              Province
            </label>
            <select
              id="work-province-filter"
              value={selectedProvince}
              onChange={(e) => {
                setSelectedProvince((e.target.value as Province) || '');
                setSelectedMunicipality('');
              }}
              className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
            >
              <option value="">Bataan &amp; Pampanga</option>
              <option value="Bataan">Bataan Only</option>
              <option value="Pampanga">Pampanga Only</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="work-city-filter"
              className="block text-xs font-medium text-[#5C4738]"
            >
              City / Hub
            </label>
            <select
              id="work-city-filter"
              value={selectedMunicipality}
              onChange={(e) => setSelectedMunicipality(e.target.value)}
              className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
            >
              <option value="">All Hubs</option>
              {municipalities.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="work-search-input"
              className="block text-xs font-medium text-[#5C4738]"
            >
              Search Jobs, Hubs or Grants
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#756153]"
                aria-hidden="true"
              />
              <input
                id="work-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. AFAB, Clark, JobStart, DTI, Young Farmers..."
                className="block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white py-2 pr-3 pl-10 text-sm text-[#231710] placeholder:text-[#756153]"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleReset}
              className="ios26-btn-light inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-[#231710] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
        <span className="inline-flex items-center gap-2">
          <span>
            {selectedStrand
              ? `Matched for ${getStrandById(selectedStrand)?.code ?? selectedStrand.toUpperCase()} graduates`
              : 'Verified government & regional hiring, internship, and youth business portals'}
          </span>
          <span
            aria-hidden="true"
            className="inline-flex opacity-35 transition-[transform,opacity] duration-200 hover:scale-125 hover:opacity-100"
          >
            <NoFaceIcon className="h-4.5 w-4.5" />
          </span>
        </span>
        <span
          className="font-sans font-semibold tabular-nums text-[#231710]"
          data-testid="work-business-count"
        >
          {filteredItems.length}{' '}
          {filteredItems.length === 1 ? 'pathway' : 'pathways'}
        </span>
      </div>

      {/* Cards Grid using InteractiveCard */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[26px] ios-glass p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#231710]">
            No matching Work or Business programs found
          </p>
          <p className="mt-2 text-sm text-[#5C4738]">
            Try clearing your search or switching back to all provinces and strands.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="ios26-btn-gold mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer"
          >
            Show All Work &amp; Business Pathways
          </button>
        </div>
      ) : (
        <>
          <div className="below-fold-section grid gap-6 md:grid-cols-2">
            {visibleItems.map((item, idx) => (
              <WorkOpportunityCard
                key={item.id}
                item={item}
                index={idx}
                isSaved={savedProgramIds.includes(`work:${item.id}`)}
                onSelectDetail={setActiveDetail}
                onToggleSaved={onToggleSaved}
              />
            ))}
          </div>

          {visibleItems.length < filteredItems.length && (
            <div className="mt-8 flex justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setVisibleCount((prev) => prev + WORK_PAGE_SIZE)}
                className="ios26-btn-amber-soft inline-flex min-h-[46px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-bold text-[#3B2312] cursor-pointer"
              >
                Load More Pathways (
                {filteredItems.length - visibleItems.length} remaining)
              </motion.button>
            </div>
          )}
        </>
      )}

      {/* Detail Modal for Selected Work & Business Entry (portaled to body so transformed route wrappers never clip fixed positioning) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeDetail && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={activeDetail.title}
                variants={BACKDROP_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={() => setActiveDetail(null)}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-[#231710]/45 p-4 will-change-[opacity]"
              >
                <motion.div
                  variants={SHEET_VARIANTS}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-[88svh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px] ios-glass-strong will-change-[transform,opacity]"
                >
                  <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#5C3A21]/[0.08] px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="rounded-lg border border-[#D99B00]/40 bg-[#FFFBEB] px-2 py-0.5 text-[#9A6B00]">
                          {activeDetail.exitType === 'employment'
                            ? 'DepEd Exit 3 · Employment'
                            : 'DepEd Exit 4 · Entrepreneurship'}
                        </span>
                        <span className="text-[#5C4738]">
                          {activeDetail.province} · {activeDetail.municipality}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-lg sm:text-xl font-bold leading-snug text-[#231710]">
                        {activeDetail.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveDetail(null)}
                      aria-label="Close details"
                      className="ios26-btn-light inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#231710] cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                    <p className="text-sm leading-relaxed text-[#433227]">
                      {activeDetail.summary}
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF7F2] p-3.5 text-xs">
                        <p className="flex items-center gap-1.5 font-bold text-[#5C3A21]">
                          <MapPin className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                          <span>Office / Zone Location</span>
                        </p>
                        <p className="mt-1 font-semibold text-[#231710]">
                          {activeDetail.organization}
                        </p>
                        <p className="mt-0.5 text-[#5C4738]">
                          {activeDetail.location}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#756153]">
                          {activeDetail.contactInfo}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#D99B00]/40 bg-[#FFFBEB] p-3.5 text-xs">
                        <p className="flex items-center gap-1.5 font-bold text-[#5C3A21]">
                          <Wallet className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                          <span>Pay / Allowance / Startup Support</span>
                        </p>
                        <p className="mt-1 leading-relaxed text-[#231710]">
                          {activeDetail.benefitsOrPayRange}
                        </p>
                        <p className="mt-1.5 font-semibold text-[#9A6B00]">
                          {activeDetail.monthlyEstimateLabel}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#5C3A21]/12 bg-white p-4">
                      <h3 className="font-display text-sm font-bold text-[#231710]">
                        Grade 12 Requirements &amp; Preparation
                      </h3>
                      <ul className="mt-2.5 space-y-2 text-xs text-[#433227]">
                        {activeDetail.requirements.map((req) => (
                          <li key={req} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                              aria-hidden="true"
                            />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {activeDetail.ladderizedOrSkillNote && (
                      <div className="rounded-2xl border border-[#166534]/20 bg-[#ECFDF5]/80 p-3.5 text-xs text-[#14532D]">
                        <p className="font-bold">TESDA / College Bridge Tip:</p>
                        <p className="mt-0.5 leading-relaxed">
                          {activeDetail.ladderizedOrSkillNote}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#5C3A21]/[0.08] bg-[#FAF7F2] px-5 py-3.5 sm:px-6">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleSaved(`work:${activeDetail.id}`)}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold cursor-pointer ${
                          savedProgramIds.includes(`work:${activeDetail.id}`)
                            ? 'ios26-btn-gold text-[#231710]'
                            : 'ios26-btn-light text-[#231710]'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {savedProgramIds.includes(`work:${activeDetail.id}`)
                            ? 'Saved in Shortlist'
                            : '+ Add to Shortlist'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const targetId = activeDetail.commuteTargetId;
                          setActiveDetail(null);
                          onOpenCommute(targetId);
                        }}
                        className="ios26-btn-amber-soft inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold text-[#4A2E1A] cursor-pointer"
                      >
                        <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Plan Commute &amp; Fare</span>
                      </button>
                    </div>

                    <a
                      href={activeDetail.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ios26-btn-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-[#231710]"
                    >
                      <span>{activeDetail.officialLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
