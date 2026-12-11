import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, RotateCcw, Search } from 'lucide-react';
import { motion } from 'motion/react';
import type { AppRoute, CollegeProgram, StrandId } from '../types/directory';
import { directoryUtilLoader, useAsyncLoader } from '../utils/asyncData';
import { Breadcrumbs } from './Breadcrumbs';
import { InteractiveCard } from './InteractiveCard';
import { RouteLoadingSkeleton } from './RouteLoadingSkeleton';
import { preloadRouteView } from '../utils/routePreload';

interface ProgramDirectoryPageProps {
  strandId: StrandId;
  savedProgramIds: string[];
  onToggleSaved: (programId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

type DirectoryModule = NonNullable<
  ReturnType<typeof directoryUtilLoader.getSync>
>;

const PROGRAMS_PAGE_SIZE = 15;

interface ProgramDirectoryCardProps {
  program: CollegeProgram;
  index: number;
  strandId: StrandId;
  strandCode: string;
  isSaved: boolean;
  getProgramOfferingCounts: DirectoryModule['getProgramOfferingCounts'];
  getProgramAvailabilitySummary: DirectoryModule['getProgramAvailabilitySummary'];
  onOpenProgram: (programId: string) => void;
  onToggleSaved: (programId: string) => void;
}

const ProgramDirectoryCard = memo(function ProgramDirectoryCard({
  program,
  index,
  strandId,
  strandCode,
  isSaved,
  getProgramOfferingCounts,
  getProgramAvailabilitySummary,
  onOpenProgram,
  onToggleSaved,
}: ProgramDirectoryCardProps) {
  const counts = useMemo(
    () => getProgramOfferingCounts(program),
    [getProgramOfferingCounts, program],
  );
  const totalPublic = counts.bataanPublic + counts.pampangaPublic;

  return (
    <InteractiveCard
      index={index}
      onClick={() => onOpenProgram(program.id)}
      topRightAction={
        <button
          type="button"
          onClick={() => onToggleSaved(program.id)}
          aria-label={
            isSaved
              ? `Remove ${program.name} from saved`
              : `Save ${program.name} to shortlist`
          }
          aria-pressed={isSaved}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full cursor-pointer ${
            isSaved
              ? 'ios26-btn-gold text-[#231710]'
              : 'ios26-btn-stone text-[#5C4738] hover:text-[#231710]'
          }`}
        >
          <Bookmark
            className={`h-4 w-4 ${isSaved ? 'fill-[#231710]' : ''}`}
            aria-hidden="true"
          />
        </button>
      }
    >
      <div className="w-full pr-11">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#9A6B00]">
          <span className="tabular-nums">
            {strandCode} ·{' '}
            {String(program.strandId === strandId ? program.order : index + 1).padStart(
              2,
              '0',
            )}
          </span>
          <span className="text-[#C7B39B]" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold normal-case tracking-normal text-[#5C4738]">
            {program.category}
          </span>
        </div>

        <h2 className="mt-2 font-display text-lg sm:text-xl font-extrabold leading-snug tracking-[-0.02em] text-[#231710] group-hover:text-[#5C3A21] transition-colors">
          {program.name}
        </h2>

        <p
          className={`mt-2 text-sm text-[#433227] leading-relaxed ${
            program.isDescriptionPending ? 'italic' : ''
          }`}
        >
          {program.shortDescription}
        </p>
      </div>

      <div className="mt-5 w-full">
        <div className="rounded-xl border border-[#5C3A21]/10 bg-[#FAF4E8] px-3.5 py-2 text-xs text-[#5C4738]">
          {counts.total > 0 ? (
            <span className="font-sans font-semibold tabular-nums text-[#231710]">
              Bataan: {counts.bataan} · Pampanga: {counts.pampanga}
              {totalPublic > 0 ? ` · ${totalPublic} Public` : ''}
            </span>
          ) : (
            <span>{getProgramAvailabilitySummary(program)}</span>
          )}
        </div>

        <div className="mt-3.5 flex items-center justify-between pt-1 text-xs font-bold text-[#5C3A21]">
          <span>View Course &amp; Schools</span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#4A2E1A] text-[#FDE68A] transition-[transform,background-color,color] duration-150 group-hover:translate-x-0.5 group-hover:bg-[#F4B400] group-hover:text-[#231710]">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </InteractiveCard>
  );
});

export function ProgramDirectoryPage(props: ProgramDirectoryPageProps) {
  const mods = useAsyncLoader(directoryUtilLoader);
  if (!mods) {
    return <RouteLoadingSkeleton />;
  }
  return <ProgramDirectoryContent {...props} directory={mods} />;
}

function ProgramDirectoryContent({
  strandId,
  savedProgramIds,
  onToggleSaved,
  onNavigate,
  directory,
}: ProgramDirectoryPageProps & { directory: DirectoryModule }) {
  const {
    getAllStrands,
    getCategoriesByStrand,
    getProgramOfferingCounts,
    getProgramAvailabilitySummary,
    getProgramsByStrand,
    getProgramsByStrandAndCategory,
    getStrandById,
  } = directory;
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(PROGRAMS_PAGE_SIZE);

  useEffect(() => {
    setSelectedCategory('');
    setSearchQuery('');
    setVisibleCount(PROGRAMS_PAGE_SIZE);
  }, [strandId]);

  useEffect(() => {
    setVisibleCount(PROGRAMS_PAGE_SIZE);
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    preloadRouteView('program-detail');
  }, [strandId]);

  const handleOpenProgram = useCallback(
    (programId: string) => {
      onNavigate({ view: 'program-detail', programId });
    },
    [onNavigate],
  );

  const strand = useMemo(() => getStrandById(strandId), [getStrandById, strandId]);
  const allStrandPrograms = useMemo(
    () => getProgramsByStrand(strandId),
    [getProgramsByStrand, strandId],
  );
  const categories = useMemo(
    () => getCategoriesByStrand(strandId),
    [getCategoriesByStrand, strandId],
  );
  const categoryCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of allStrandPrograms) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    return map;
  }, [allStrandPrograms]);
  const filteredPrograms = useMemo(
    () =>
      getProgramsByStrandAndCategory(strandId, selectedCategory, searchQuery),
    [getProgramsByStrandAndCategory, strandId, selectedCategory, searchQuery],
  );
  const visiblePrograms = useMemo(
    () => filteredPrograms.slice(0, visibleCount),
    [filteredPrograms, visibleCount],
  );
  const allStrands = useMemo(() => getAllStrands(), [getAllStrands]);

  if (!strand) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-base text-[#231710]">We couldn’t find that pathway.</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'strands' })}
          className="ios26-btn-dark mt-4 inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-sm font-medium text-white cursor-pointer"
        >
          Return to Previous Pathways
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'Previous Curriculum Pathways', route: { view: 'strands' } },
          { label: `${strand.code} — ${strand.name}` },
        ]}
        backLabel="Back to Previous Pathways"
        backRoute={{ view: 'strands' }}
        onNavigate={onNavigate}
      />

      {/* Centered Track Header */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-[#9A6B00]">
          Previous curriculum pathway · {strand.code}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#231710] sm:text-4xl">
          {strand.name} ({strand.code}) Course Directory
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5C4738]">
          {strand.summary} Tap any course to see what you will study and which schools offer it.
        </p>
      </div>

      {/* Centered Segmented Track Switcher */}
      <div className="mt-7 flex flex-col items-center gap-2">
        <p className="text-xs font-medium text-[#756153]">
          Switch previous-curriculum pathway
        </p>
        <div className="inline-flex max-w-full items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center rounded-[24px] sm:rounded-full ios-tablist-track p-1.5">
          {allStrands.map((item) => {
            const isCurrent = item.id === strand.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onNavigate({ view: 'strand-programs', strandId: item.id })
                }
                aria-pressed={isCurrent}
                className={`relative min-h-[42px] rounded-full px-4 py-2 font-sans text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'ios26-btn-gold font-bold text-[#231710]'
                    : 'ios26-btn-light font-semibold text-[#433227]'
                }`}
              >
                {item.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centered Search and Category Filter Controls */}
      <div className="ios-card mt-6 rounded-[22px] p-4 sm:p-5">
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <div className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#756153]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${strand.code} courses or focus areas...`}
              aria-label={`Search ${strand.code} courses`}
              className="block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] py-2 pr-3 pl-10 text-sm text-[#231710] placeholder:text-[#756153]"
            />
          </div>

          {(selectedCategory || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setSearchQuery('');
              }}
              className="ios26-btn-stone inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-semibold text-[#231710] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {categories.length > 1 && (
          <div className="mt-4 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar border-t border-[#5C3A21]/[0.08] pt-3.5 pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              aria-pressed={selectedCategory === ''}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs cursor-pointer ${
                selectedCategory === ''
                  ? 'ios26-btn-gold font-bold text-[#231710]'
                  : 'ios26-btn-stone font-semibold text-[#433227]'
              }`}
            >
              All ({allStrandPrograms.length})
            </button>
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              const categoryCount = categoryCountMap.get(category) ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? '' : category)
                  }
                  aria-pressed={isSelected}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs cursor-pointer ${
                    isSelected
                      ? 'ios26-btn-gold font-bold text-[#231710]'
                      : 'ios26-btn-stone font-semibold text-[#433227]'
                  }`}
                >
                  {category} ({categoryCount})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Course List */}
      <div className="mt-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
          <span>
            Aligned courses for <strong className="text-[#231710]">{strand.code}</strong>
            {selectedCategory ? ` · ${selectedCategory}` : ''}
          </span>
          <span className="font-sans font-medium tabular-nums">
            {filteredPrograms.length} of {allStrandPrograms.length}{' '}
            {allStrandPrograms.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        {filteredPrograms.length === 0 ? (
          <div className="rounded-[26px] ios-glass p-10 text-center">
            <p className="font-sans text-lg font-semibold text-[#231710]">
              No matching {strand.code} courses found
            </p>
            <p className="mt-2 text-sm text-[#5C4738]">
              Try clearing the search keyword or switching back to all {strand.code} focus areas.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setSearchQuery('');
              }}
              className="ios26-btn-gold mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer"
            >
              Show All {strand.code} Courses
            </button>
          </div>
        ) : (
          <>
            <div className="below-fold-section grid gap-5 md:grid-cols-2">
              {visiblePrograms.map((program, idx) => (
                <ProgramDirectoryCard
                  key={program.id}
                  program={program}
                  index={idx}
                  strandId={strand.id}
                  strandCode={strand.code}
                  isSaved={savedProgramIds.includes(program.id)}
                  getProgramOfferingCounts={getProgramOfferingCounts}
                  getProgramAvailabilitySummary={getProgramAvailabilitySummary}
                  onOpenProgram={handleOpenProgram}
                  onToggleSaved={onToggleSaved}
                />
              ))}
            </div>

            {visiblePrograms.length < filteredPrograms.length && (
              <div className="mt-8 flex justify-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    setVisibleCount((prev) => prev + PROGRAMS_PAGE_SIZE)
                  }
                  className="ios26-btn-amber-soft inline-flex min-h-[46px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-bold text-[#3B2312] cursor-pointer"
                >
                  Load More Courses (
                  {filteredPrograms.length - visiblePrograms.length} remaining)
                </motion.button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Aligned TESDA Cross-Link */}
      <div className="ios-glass-soft mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[22px] p-5">
        <div className="text-center sm:text-left">
          <p className="font-display text-base font-bold text-[#231710]">
            Also considering a shorter TESDA certification for {strand.code}?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#433227]">
            See NC II, NC III, and TESDA training centers and possible scholarship-supported slots in Bataan &amp; Pampanga. Confirm current fees, eligibility, and availability directly with each center.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'tesda', strandId: strand.id })}
          className="ios26-btn-gold inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
        >
          <span>View {strand.code} TESDA Courses</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
