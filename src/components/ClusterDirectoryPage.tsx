import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Bus,
  Compass,
  RotateCcw,
  Search,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SHS_CLUSTERS, SHS_TRACKS, getClusterById } from '../data/curriculum';
import type { TesdaCenter, TesdaQualification } from '../data/tesda';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute, ClusterId, CollegeProgram } from '../types/directory';
import {
  clusterDirectoryBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';
import { Breadcrumbs } from './Breadcrumbs';
import { InteractiveCard } from './InteractiveCard';
import { RouteLoadingSkeleton } from './RouteLoadingSkeleton';
import { preloadRouteView } from '../utils/routePreload';

interface ClusterDirectoryPageProps {
  clusterId: ClusterId;
  savedProgramIds: string[];
  onToggleSaved: (programId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: (targetId: string) => void;
}

type ClusterBundle = NonNullable<
  ReturnType<typeof clusterDirectoryBundleLoader.getSync>
>;

const CLUSTER_PROGRAMS_PAGE_SIZE = 15;
const CLUSTER_TESDA_PAGE_SIZE = 15;

interface ClusterProgramCardProps {
  program: CollegeProgram;
  index: number;
  isSaved: boolean;
  getProgramOfferingCounts: ClusterBundle['directory']['getProgramOfferingCounts'];
  getProgramAvailabilitySummary: ClusterBundle['directory']['getProgramAvailabilitySummary'];
  onOpenProgram: (programId: string) => void;
  onToggleSaved: (programId: string) => void;
}

const ClusterProgramCard = memo(function ClusterProgramCard({
  program,
  index,
  isSaved,
  getProgramOfferingCounts,
  getProgramAvailabilitySummary,
  onOpenProgram,
  onToggleSaved,
}: ClusterProgramCardProps) {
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
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#9A6B00]">
          <span>{program.category}</span>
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

interface ClusterTesdaCardProps {
  tesda: TesdaQualification;
  getTesdaCenterById: ClusterBundle['tesda']['getTesdaCenterById'];
  onOpenCommute: (targetId: string) => void;
}

const ClusterTesdaCard = memo(function ClusterTesdaCard({
  tesda,
  getTesdaCenterById,
  onOpenCommute,
}: ClusterTesdaCardProps) {
  const centers = useMemo(
    () =>
      tesda.centerIds
        .map((cid) => getTesdaCenterById(cid))
        .filter((c): c is TesdaCenter => Boolean(c)),
    [tesda.centerIds, getTesdaCenterById],
  );

  return (
    <article className="ios-card flex flex-col justify-between rounded-[20px] p-4 sm:p-5">
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
          <span className="text-[#9A6B00] uppercase tracking-wide">
            {tesda.level}
          </span>
          <span className="font-semibold text-[#5C4738] tabular-nums">
            {tesda.durationHours}
          </span>
        </div>
        <h3 className="mt-1.5 font-display text-base font-bold text-[#231710]">
          {tesda.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#433227]">
          {tesda.summary}
        </p>
      </div>

      {centers.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-[#5C3A21]/10 pt-3">
          {centers.map((center) => (
            <button
              key={center.id}
              type="button"
              onClick={() => onOpenCommute(center.id)}
              className="ios26-btn-amber-soft inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] cursor-pointer"
            >
              <Bus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {center.shortName} ({center.province})
              </span>
            </button>
          ))}
        </div>
      )}
    </article>
  );
});

export function ClusterDirectoryPage(props: ClusterDirectoryPageProps) {
  const mods = useAsyncLoader(clusterDirectoryBundleLoader);
  if (!mods) {
    return <RouteLoadingSkeleton />;
  }
  return <ClusterDirectoryContent {...props} mods={mods} />;
}

function ClusterDirectoryContent({
  clusterId,
  savedProgramIds,
  onToggleSaved,
  onNavigate,
  onOpenCommute,
  mods,
}: ClusterDirectoryPageProps & { mods: ClusterBundle }) {
  const { getTesdaCenterById } = mods.tesda;
  const {
    getCategoriesByCluster,
    getCategoryShortLabel,
    getClusterShortName,
    getProgramAvailabilitySummary,
    getProgramOfferingCounts,
    getProgramsByCluster,
    getProgramsByClusterAndCategory,
    getTesdaByCluster,
  } = mods.directory;
  const { lang } = useLanguage();
  const fil = lang === 'fil';
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleProgramsCount, setVisibleProgramsCount] = useState<number>(
    CLUSTER_PROGRAMS_PAGE_SIZE,
  );
  const [visibleTesdaCount, setVisibleTesdaCount] = useState<number>(
    CLUSTER_TESDA_PAGE_SIZE,
  );

  useEffect(() => {
    setSelectedCategory('');
    setSearchQuery('');
    setVisibleProgramsCount(CLUSTER_PROGRAMS_PAGE_SIZE);
    setVisibleTesdaCount(CLUSTER_TESDA_PAGE_SIZE);
  }, [clusterId]);

  useEffect(() => {
    setVisibleProgramsCount(CLUSTER_PROGRAMS_PAGE_SIZE);
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    preloadRouteView('program-detail');
  }, [clusterId]);

  const handleOpenProgram = useCallback(
    (programId: string) => {
      onNavigate({ view: 'program-detail', programId });
    },
    [onNavigate],
  );

  const cluster = useMemo(() => getClusterById(clusterId), [clusterId]);
  const track = useMemo(
    () => (cluster ? SHS_TRACKS.find((t) => t.id === cluster.trackId) : undefined),
    [cluster],
  );
  const trackClusters = useMemo(
    () =>
      cluster
        ? SHS_CLUSTERS.filter((item) => item.trackId === cluster.trackId)
        : [],
    [cluster],
  );
  const allAlignedPrograms = useMemo(
    () => (cluster ? getProgramsByCluster(cluster.id) : []),
    [cluster, getProgramsByCluster],
  );
  const categories = useMemo(
    () => (cluster ? getCategoriesByCluster(cluster.id) : []),
    [cluster, getCategoriesByCluster],
  );
  const categoryCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of allAlignedPrograms) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    return map;
  }, [allAlignedPrograms]);
  const filteredPrograms = useMemo(
    () =>
      cluster
        ? getProgramsByClusterAndCategory(cluster.id, selectedCategory, searchQuery)
        : [],
    [cluster, getProgramsByClusterAndCategory, selectedCategory, searchQuery],
  );
  const visiblePrograms = useMemo(
    () => filteredPrograms.slice(0, visibleProgramsCount),
    [filteredPrograms, visibleProgramsCount],
  );
  const alignedTesda = useMemo(
    () => (cluster ? getTesdaByCluster(cluster.id) : []),
    [cluster, getTesdaByCluster],
  );
  const visibleTesda = useMemo(
    () => alignedTesda.slice(0, visibleTesdaCount),
    [alignedTesda, visibleTesdaCount],
  );

  if (!cluster) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-base text-[#231710]">
          {fil
            ? 'Hindi nahanap ang napiling elective cluster.'
            : 'We couldn’t find that elective cluster.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'tracks' })}
          className="ios26-btn-dark mt-4 inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-sm font-medium text-white cursor-pointer"
        >
          {fil ? 'Bumalik sa Mga Track' : 'Return to SHS Tracks'}
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: fil ? 'Home' : 'Home', route: { view: 'home' } },
          {
            label: fil ? 'Mga SHS Track at Cluster' : 'SHS Tracks & Clusters',
            route: { view: 'tracks' },
          },
          { label: fil ? cluster.nameFil : cluster.name },
        ]}
        backLabel={fil ? 'Balik sa Mga Cluster' : 'Back to SHS Clusters'}
        backRoute={{ view: 'tracks' }}
        onNavigate={onNavigate}
      />

      {/* Dark Espresso Cluster Header */}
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
          <p className="inline-flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-[0.12em] text-[#FDE68A]">
            <Compass className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
            <span>{track?.name ?? 'Strengthened SHS'} · Aligned Pathways</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#FFFDF9] sm:text-4xl">
            {fil ? cluster.nameFil : cluster.name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#F5E6D3]/90">
            {fil ? cluster.summaryFil : cluster.summary}{' '}
            {fil
              ? 'Ang mga kursong nakalista rito ay direktang pinili para sa cluster na ito.'
              : 'Courses listed below are directly aligned with this elective cluster—not mixed from unrelated tracks.'}
          </p>
        </div>
      </div>

      {/* Switcher across clusters in the same track (compact single-row horizontal strip) */}
      <div className="mt-6 flex flex-col items-center gap-2">
        <p className="text-xs font-medium text-[#756153]">
          {fil
            ? `Iba pang cluster sa ${track?.shortName ?? 'Track'}`
            : `Switch ${track?.shortName ?? 'Track'} cluster`}
        </p>
        <div className="ios-tablist-track flex max-w-full items-center gap-1.5 overflow-x-auto no-scrollbar rounded-full p-1.5">
          {trackClusters.map((item) => {
            const isCurrent = item.id === cluster.id;
            const fullName = fil ? item.nameFil : item.name;
            const shortName = getClusterShortName(item.id, lang);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onNavigate({ view: 'cluster-programs', clusterId: item.id })
                }
                aria-pressed={isCurrent}
                aria-label={fullName}
                title={fullName}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-sans text-xs cursor-pointer ${
                  isCurrent
                    ? 'ios26-btn-gold font-bold text-[#231710]'
                    : 'ios26-btn-light font-semibold text-[#433227]'
                }`}
              >
                {shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Category Filter Controls */}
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
              placeholder={
                fil
                  ? `Maghanap sa ${cluster.nameFil}...`
                  : `Search aligned courses in ${cluster.name}...`
              }
              aria-label={`Search aligned courses in ${cluster.name}`}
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
              className="ios26-btn-light inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-semibold text-[#231710] cursor-pointer"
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
              All ({allAlignedPrograms.length})
            </button>
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              const categoryCount = categoryCountMap.get(category) ?? 0;
              const shortLabel = getCategoryShortLabel(category);
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? '' : category)
                  }
                  aria-pressed={isSelected}
                  aria-label={`${category} (${categoryCount})`}
                  title={category}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs cursor-pointer ${
                    isSelected
                      ? 'ios26-btn-gold font-bold text-[#231710]'
                      : 'ios26-btn-stone font-semibold text-[#433227]'
                  }`}
                >
                  {shortLabel} ({categoryCount})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Aligned College Courses List */}
      <div className="mt-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
          <span>
            {fil ? 'Mga nakaayon na kurso para sa ' : 'Aligned college courses for '}
            <strong className="text-[#231710]">
              {fil ? cluster.nameFil : cluster.name}
            </strong>
            {selectedCategory ? ` · ${selectedCategory}` : ''}
          </span>
          <span className="font-sans font-semibold tabular-nums text-[#231710]">
            {filteredPrograms.length} of {allAlignedPrograms.length}{' '}
            {allAlignedPrograms.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        {filteredPrograms.length === 0 ? (
          <div className="rounded-[26px] border border-[#5C3A21]/12 bg-[#FFFDF9] p-10 text-center">
            <p className="font-sans text-lg font-semibold text-[#231710]">
              No matching aligned courses found
            </p>
            <p className="mt-2 text-sm text-[#5C4738]">
              Try clearing your search keyword or switching back to all focus areas in this cluster.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setSearchQuery('');
              }}
              className="ios26-btn-gold mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer"
            >
              Show All Aligned Courses
            </button>
          </div>
        ) : (
          <>
            <div className="below-fold-section grid gap-5 md:grid-cols-2">
              {visiblePrograms.map((program, idx) => (
                <ClusterProgramCard
                  key={program.id}
                  program={program}
                  index={idx}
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
                    setVisibleProgramsCount(
                      (prev) => prev + CLUSTER_PROGRAMS_PAGE_SIZE,
                    )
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

      {/* Aligned TESDA Qualifications Section */}
      {alignedTesda.length > 0 && (
        <div className="below-fold-section ios-glass-soft mt-10 rounded-[24px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5C3A21]/12 pb-3.5">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#231710]">
                {fil
                  ? 'Mga Kaugnay na TESDA Qualification'
                  : 'Aligned TESDA NC II / III Qualifications'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'tesda' })}
              className="ios26-btn-light inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold text-[#5C3A21] cursor-pointer"
            >
              <span>Full TESDA Directory</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {visibleTesda.map((tesda) => (
              <ClusterTesdaCard
                key={tesda.id}
                tesda={tesda}
                getTesdaCenterById={getTesdaCenterById}
                onOpenCommute={onOpenCommute}
              />
            ))}
          </div>

          {visibleTesda.length < alignedTesda.length && (
            <div className="mt-6 flex justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  setVisibleTesdaCount((prev) => prev + CLUSTER_TESDA_PAGE_SIZE)
                }
                className="ios26-btn-amber-soft inline-flex min-h-[44px] items-center justify-center rounded-full px-5 py-2 text-xs font-bold text-[#3B2312] cursor-pointer"
              >
                Load More Qualifications (
                {alignedTesda.length - visibleTesda.length} remaining)
              </motion.button>
            </div>
          )}
        </div>
      )}

      {/* Optional Reference Link to Previous 10-Strand Directory */}
      <div className="ios-card mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[24px] p-5">
        <div className="flex items-start gap-3 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4A2E1A] text-[#FDE68A]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-base font-bold text-[#231710]">
              {fil
                ? 'Naghahanap ng lumang 10-strand curriculum directory?'
                : 'Looking for the previous 10-strand curriculum directory?'}
            </p>
            <p className="mt-1 text-xs text-[#433227]">
              {fil
                ? 'Kung ang iyong batch ay nasa ABM, HUMSS, STEM, GAS, TVL (HE, ICT, AFA, IA), Sports, o Arts & Design pa, maaari mo pa ring buksan ang hiwalay na dating pathway directory.'
                : 'If your school year still follows ABM, HUMSS, STEM, GAS, TVL (HE, ICT, AFA, IA), Sports, or Arts & Design, you can still browse the separate previous-curriculum directory anytime.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'strands' })}
          className="ios26-btn-gold inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
        >
          <span>Browse Previous Pathways</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
