import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Bookmark, RotateCcw, Search } from 'lucide-react';
import type { AppRoute, StrandId } from '../types/directory';
import {
  getAllStrands,
  getCategoriesByStrand,
  getProgramOfferingCounts,
  getProgramAvailabilitySummary,
  getProgramsByStrand,
  getProgramsByStrandAndCategory,
  getStrandById,
} from '../utils/directory';
import { Breadcrumbs } from './Breadcrumbs';
import { InteractiveCard } from './InteractiveCard';

interface ProgramDirectoryPageProps {
  strandId: StrandId;
  savedProgramIds: string[];
  onToggleSaved: (programId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ProgramDirectoryPage({
  strandId,
  savedProgramIds,
  onToggleSaved,
  onNavigate,
}: ProgramDirectoryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setSelectedCategory('');
    setSearchQuery('');
  }, [strandId]);

  const strand = getStrandById(strandId);
  const allStrandPrograms = getProgramsByStrand(strandId);
  const categories = getCategoriesByStrand(strandId);
  const filteredPrograms = getProgramsByStrandAndCategory(
    strandId,
    selectedCategory,
    searchQuery,
  );
  const allStrands = getAllStrands();

  if (!strand) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-base text-[#231710]">We couldn’t find that pathway.</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'strands' })}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-2xl bg-[#5C3A21] px-4 py-2 text-sm font-medium text-white"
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
        <p className="font-sans text-xs font-semibold text-[#8A5300]">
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
        <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl ios-glass-soft p-1.5">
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
                className={`relative min-h-[38px] rounded-xl px-3.5 py-1.5 font-sans text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isCurrent
                    ? 'bg-[#F4B400] border border-[#B88200] text-[#231710] shadow-sm font-bold'
                    : 'text-[#5C4738] hover:text-[#231710] border border-transparent'
                }`}
              >
                {item.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centered Search and Category Filter Controls */}
      <div className="mt-6 rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-4 sm:p-5 shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)]">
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
              className="block min-h-[42px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] py-2 pr-3 pl-10 text-sm text-[#231710] placeholder:text-[#756153]"
            />
          </div>

          {(selectedCategory || searchQuery) && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                setSelectedCategory('');
                setSearchQuery('');
              }}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] px-4 py-2 text-xs font-semibold text-[#231710] hover:bg-[#EFE4D2] shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Filters</span>
            </motion.button>
          )}
        </div>

        {categories.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 border-t border-[#5C3A21]/[0.08] pt-3.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              aria-pressed={selectedCategory === ''}
              className={`min-h-[34px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === ''
                  ? 'border border-[#B88200] bg-[#F4B400] text-[#231710]'
                  : 'bg-[#FAF4E8] text-[#433227] border border-[#5C3A21]/14 hover:border-[#D99B00]'
              }`}
            >
              All ({allStrandPrograms.length})
            </button>
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              const categoryCount = allStrandPrograms.filter(
                (p) => p.category === category,
              ).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? '' : category)
                  }
                  aria-pressed={isSelected}
                  className={`min-h-[34px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border border-[#B88200] bg-[#F4B400] text-[#231710]'
                      : 'bg-[#FAF4E8] text-[#433227] border border-[#5C3A21]/14 hover:border-[#D99B00]'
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
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-sm font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
            >
              Show All {strand.code} Courses
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredPrograms.map((program, idx) => {
              const counts = getProgramOfferingCounts(program);
              const isSaved = savedProgramIds.includes(program.id);
              const totalPublic = counts.bataanPublic + counts.pampangaPublic;
              return (
                <InteractiveCard
                  key={program.id}
                  index={idx}
                  onClick={() =>
                    onNavigate({ view: 'program-detail', programId: program.id })
                  }
                  topRightAction={
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => onToggleSaved(program.id)}
                      aria-label={
                        isSaved
                          ? `Remove ${program.name} from saved`
                          : `Save ${program.name} to shortlist`
                      }
                      aria-pressed={isSaved}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                        isSaved
                          ? 'border-[#B88200] bg-[#F4B400] text-[#231710]'
                          : 'border-[#5C3A21]/15 bg-[#FAF4E8] text-[#5C4738] hover:border-[#D99B00] hover:text-[#231710]'
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved ? 'fill-[#231710]' : ''}`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  }
                >
                  <div className="w-full pr-10">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A5300]">
                      <span className="tabular-nums">
                        {strand.code} · {String(program.strandId === strand.id ? program.order : idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[#C7B39B]" aria-hidden="true">·</span>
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
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#5C3A21] text-[#F4B400] transition-all duration-150 group-hover:translate-x-0.5 group-hover:bg-[#F4B400] group-hover:text-[#231710]">
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </InteractiveCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Aligned TESDA Cross-Link */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FAF4E8] p-5 shadow-[0_3px_0_#D8C8B4]">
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
          className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A] cursor-pointer"
        >
          <span>View {strand.code} TESDA Courses</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
