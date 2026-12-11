import { memo, useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { SPRING, cardScrollRevealProps } from '../utils/motion';
import {
  Award,
  Bookmark,
  BookOpen,
  Building2,
  Bus,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe,
  GraduationCap,
  Laptop,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type {
  TesdaCenter,
  TesdaQualification,
} from '../data/tesda';
import type { AppRoute, Province, StrandId } from '../types/directory';
import {
  tesdaDirectoryBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';
import { Breadcrumbs } from './Breadcrumbs';
import { StrawHatIcon } from './FandomMotifs';
import { RouteLoadingSkeleton } from './RouteLoadingSkeleton';

interface TesdaDirectoryPageProps {
  initialTrackId?: StrandId;
  savedProgramIds?: readonly string[];
  onToggleSaved?: (entryId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: (targetId: string) => void;
}

type TesdaBundle = NonNullable<
  ReturnType<typeof tesdaDirectoryBundleLoader.getSync>
>;

type TesdaTab = 'courses' | 'centers' | 'guide';

const COURSES_PAGE_SIZE = 15;
const CENTERS_PAGE_SIZE = 15;

interface TesdaCourseCardProps {
  course: TesdaQualification;
  index: number;
  selectedProvince: Province | '';
  isSaved: boolean;
  getTesdaCenterById: TesdaBundle['tesda']['getTesdaCenterById'];
  onToggleSaved?: (entryId: string) => void;
  onOpenCommute: (targetId: string) => void;
}

const TesdaCourseCard = memo(function TesdaCourseCard({
  course,
  index,
  selectedProvince,
  isSaved,
  getTesdaCenterById,
  onToggleSaved,
  onOpenCommute,
}: TesdaCourseCardProps) {
  const centers = useMemo(
    () =>
      course.centerIds
        .map((cid) => getTesdaCenterById(cid))
        .filter((c): c is TesdaCenter => Boolean(c))
        .filter((c) => !selectedProvince || c.province === selectedProvince),
    [course.centerIds, selectedProvince, getTesdaCenterById],
  );
  const shortlistKey = `tesda:${course.id}`;

  return (
    <motion.article
      {...cardScrollRevealProps(index)}
      className="ios-card flex flex-col justify-between overflow-hidden rounded-[22px] transition-[border-color,box-shadow] duration-150 hover:border-[#D99B00]"
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#9A6B00]"
      />
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <span className="uppercase tracking-[0.06em] text-[#9A6B00]">
              {course.level} · {course.sector}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {course.ladderizedTrack?.isLadderized && (
                <span
                  title={course.ladderizedTrack.creditNotes}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#15803D]/25 bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-bold text-[#166534]"
                >
                  <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Ladderized (Diploma → Degree)</span>
                </span>
              )}
              {course.eTesdaAvailable && (
                <span className="text-[#166534]">e-TESDA Theory</span>
              )}
            </div>
          </div>

          <h2 className="mt-2 font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#231710]">
            {course.title}
          </h2>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C4738]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#231710]">
              <Clock className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
              <span>
                {course.durationHours} ({course.typicalDurationNote})
              </span>
            </span>
            <span className="font-semibold text-[#9A6B00]">
              Related previous pathways:{' '}
              {course.alignedTracks.map((t) => t.toUpperCase()).join(' / ')}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#433227]">
            {course.summary}
          </p>

          {course.ladderizedTrack?.isLadderized && (
            <div className="mt-3 rounded-xl border border-[#15803D]/20 bg-[#F0FDF4]/80 px-3 py-2 text-[11px] leading-relaxed text-[#14532D]">
              <p className="font-bold">
                LEP Bridge: {course.ladderizedTrack.partnerInstitution}
              </p>
              <p className="mt-0.5">{course.ladderizedTrack.creditNotes}</p>
            </div>
          )}

          <div className="mt-3 rounded-xl bg-[#FAF7F2] p-3 text-xs text-[#433227]">
            <p className="font-semibold text-[#5C3A21]">Jobs &amp; Next Step:</p>
            <p className="mt-0.5 leading-relaxed">
              {course.careerPaths.join(' · ')}
            </p>
            <p className="mt-1 text-[11px] text-[#5C4738]">
              Assessment: {course.assessmentNote}
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-[#5C3A21]/[0.08] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#756153]">
              Offered At (Tap for Commute &amp; Fare):
            </p>
            {onToggleSaved && (
              <button
                type="button"
                onClick={() => onToggleSaved(shortlistKey)}
                aria-pressed={isSaved}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                  isSaved
                    ? 'ios26-btn-gold text-[#231710]'
                    : 'ios26-btn-stone text-[#5C3A21]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#231710]' : 'text-[#9A6B00]'}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : '+ Save'}</span>
              </button>
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {centers.map((center) => (
              <button
                key={center.id}
                type="button"
                onClick={() => onOpenCommute(center.id)}
                className="ios26-btn-amber-soft inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] cursor-pointer"
              >
                <Bus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {center.shortName} ({center.province})
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
});

interface TesdaCenterCardProps {
  center: TesdaCenter;
  index: number;
  isPotentialFreeTvetProvider: TesdaBundle['tesda']['isPotentialFreeTvetProvider'];
  onOpenCommute: (targetId: string) => void;
}

const TesdaCenterCard = memo(function TesdaCenterCard({
  center,
  index,
  isPotentialFreeTvetProvider,
  onOpenCommute,
}: TesdaCenterCardProps) {
  const isPublicCenter = isPotentialFreeTvetProvider(center);

  return (
    <motion.article
      {...cardScrollRevealProps(index)}
      className="ios-card flex flex-col justify-between overflow-hidden rounded-[22px] transition-[border-color,box-shadow] duration-150 hover:border-[#D99B00]"
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-full shrink-0 ${
          isPublicCenter
            ? 'bg-gradient-to-r from-[#166534] via-[#10B981] to-[#F4B400]'
            : 'bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#FDE68A]'
        }`}
      />
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <span className={isPublicCenter ? 'text-[#166534]' : 'text-[#5C4738]'}>
              {isPublicCenter
                ? 'Potential Free TVET (RA 10931)'
                : center.id === 'tesda-bataan-office'
                  ? 'Scholarship / Assessment Desk'
                  : 'Private TVI · Ask TWSP / PESFA'}
            </span>
            <span className="uppercase tracking-[0.06em] text-[#9A6B00]">
              {center.province}
            </span>
          </div>

          <h2 className="mt-2 font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#231710]">
            {center.name}
          </h2>

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FAF7F2] p-3 text-xs text-[#231710]">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">{center.location}</p>
              <p className="mt-0.5 text-[#5C4738]">{center.contactNote}</p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#433227]">
            {center.summary}
          </p>

          <div className="mt-3">
            <p className="text-xs font-semibold text-[#756153]">
              Featured Qualifications:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {center.featuredPrograms.map((fp) => (
                <span
                  key={fp}
                  className="rounded-lg border border-[#5C3A21]/10 bg-[#FAF7F2] px-2 py-1 text-[11px] font-medium text-[#231710]"
                >
                  {fp}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#5C3A21]/[0.08] pt-4 text-xs">
          {center.websiteUrl && (
            <a
              href={center.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ios26-btn-stone inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold text-[#5C3A21]"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{center.websiteLabel}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onOpenCommute(center.id)}
            className="ios26-btn-amber-soft inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold text-[#5C3A21] cursor-pointer"
          >
            <Bus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Plan Commute &amp; Fare</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
});

export function TesdaDirectoryPage(props: TesdaDirectoryPageProps) {
  const mods = useAsyncLoader(tesdaDirectoryBundleLoader);
  if (!mods) {
    return <RouteLoadingSkeleton />;
  }
  return <TesdaDirectoryContent {...props} mods={mods} />;
}

function TesdaDirectoryContent({
  initialTrackId,
  savedProgramIds = [],
  onToggleSaved,
  onNavigate,
  onOpenCommute,
  mods,
}: TesdaDirectoryPageProps & { mods: TesdaBundle }) {
  const {
    TESDA_CENTERS,
    TESDA_OVERVIEW_NOTES,
    TESDA_PROGRAMS,
    TESDA_SCHOLARSHIPS,
    filterTesdaQualifications,
    getTesdaCenterById,
    getTesdaCentersByProvince,
    isPotentialFreeTvetProvider,
  } = mods.tesda;
  const { getAllStrands, getStrandById } = mods.directory;
  const [activeTab, setActiveTab] = useState<TesdaTab>('courses');
  const [selectedTrack, setSelectedTrack] = useState<StrandId | ''>(
    initialTrackId ?? '',
  );
  const [selectedProvince, setSelectedProvince] = useState<Province | ''>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCoursesCount, setVisibleCoursesCount] =
    useState<number>(COURSES_PAGE_SIZE);
  const [visibleCentersCount, setVisibleCentersCount] =
    useState<number>(CENTERS_PAGE_SIZE);

  useEffect(() => {
    setSelectedTrack(initialTrackId ?? '');
  }, [initialTrackId]);

  useEffect(() => {
    setVisibleCoursesCount(COURSES_PAGE_SIZE);
    setVisibleCentersCount(CENTERS_PAGE_SIZE);
  }, [selectedTrack, selectedProvince, searchQuery]);

  const strands = useMemo(() => getAllStrands(), [getAllStrands]);
  const filteredPrograms = useMemo(
    () =>
      filterTesdaQualifications({
        trackId: selectedTrack,
        province: selectedProvince,
        query: searchQuery,
      }),
    [filterTesdaQualifications, selectedTrack, selectedProvince, searchQuery],
  );
  const visiblePrograms = useMemo(
    () => filteredPrograms.slice(0, visibleCoursesCount),
    [filteredPrograms, visibleCoursesCount],
  );

  const filteredCenters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return getTesdaCentersByProvince(selectedProvince).filter((center) => {
      if (!q) return true;
      return [
        center.name,
        center.shortName,
        center.location,
        center.province,
        center.type,
        center.summary,
        center.featuredPrograms.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [getTesdaCentersByProvince, selectedProvince, searchQuery]);

  const visibleCenters = useMemo(
    () => filteredCenters.slice(0, visibleCentersCount),
    [filteredCenters, visibleCentersCount],
  );

  const handleReset = () => {
    setSelectedTrack('');
    setSelectedProvince('');
    setSearchQuery('');
    setVisibleCoursesCount(COURSES_PAGE_SIZE);
    setVisibleCentersCount(CENTERS_PAGE_SIZE);
    onNavigate({ view: 'tesda' });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'TESDA Courses & Centers' },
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
            TESDA Pathways · Bataan &amp; Pampanga
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#FFFDF9] sm:text-4xl">
            TESDA NC II / NC III &amp; Skills Training
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#F5E6D3]/90">
            Explore hands-on qualifications and technical training options after Grade 12. Scholarship funding, fees, eligibility, training duration, and available slots vary by qualification and provider—confirm details with the training center.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenCommute('ptc-orion')}
              className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#3B2312] cursor-pointer"
            >
              <Bus className="h-4 w-4" aria-hidden="true" />
              <span>Commute to TESDA Centers</span>
            </button>

            <a
              href="https://e-tesda.gov.ph/"
              target="_blank"
              rel="noopener noreferrer"
              className="ios26-btn-clear-dark inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#FFFDF9]"
            >
              <Laptop className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
              <span>e-TESDA Free Online Courses</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#F5E6D3]/80" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Segmented View Switcher */}
      <div className="mt-7 flex justify-center">
        <LayoutGroup id="tesda-dir-tabs">
          <div
            role="tablist"
            aria-label="TESDA directory sections"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[24px] sm:rounded-full ios-tablist-track p-1.5"
          >
            {(
              [
                { id: 'courses' as const, label: `TESDA Courses (${TESDA_PROGRAMS.length})` },
                { id: 'centers' as const, label: `Bataan & Pampanga Centers (${TESDA_CENTERS.length})` },
                { id: 'guide' as const, label: 'Scholarships & Requirements' },
              ]
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative min-h-[44px] rounded-full px-4.5 py-2 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'font-bold text-[#231710]'
                      : 'text-[#433227] font-semibold hover:text-[#231710]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="tesda-dir-tab-pill"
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

      {/* Filters for Courses & Centers */}
      {activeTab !== 'guide' && (
        <div className="ios-card mt-6 rounded-[22px] p-5">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            {activeTab === 'courses' && (
              <div className="md:col-span-3">
                <label
                  htmlFor="tesda-track-filter"
                  className="block text-xs font-medium text-[#5C4738]"
                >
                  Related Previous SHS Pathway
                </label>
                <select
                  id="tesda-track-filter"
                  value={selectedTrack}
                  onChange={(e) =>
                    setSelectedTrack((e.target.value as StrandId) || '')
                  }
                  className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
                >
                  <option value="">All Previous Pathway Labels</option>
                  {strands.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={activeTab === 'courses' ? 'md:col-span-3' : 'md:col-span-4'}>
              <label
                htmlFor="tesda-province-filter"
                className="block text-xs font-medium text-[#5C4738]"
              >
                Province
              </label>
              <select
                id="tesda-province-filter"
                value={selectedProvince}
                onChange={(e) =>
                  setSelectedProvince((e.target.value as Province) || '')
                }
                className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
              >
                <option value="">Bataan &amp; Pampanga</option>
                <option value="Bataan">Bataan Centers Only</option>
                <option value="Pampanga">Pampanga Centers Only</option>
              </select>
            </div>

            <div className={activeTab === 'courses' ? 'md:col-span-4' : 'md:col-span-6'}>
              <label
                htmlFor="tesda-search-input"
                className="block text-xs font-medium text-[#5C4738]"
              >
                Search TESDA Courses or Centers
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#756153]"
                  aria-hidden="true"
                />
                <input
                  id="tesda-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Cookery, CSS, Welding, Solar, Orion, Mariveles..."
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
      )}

      {/* TAB 1: TESDA COURSES */}
      {activeTab === 'courses' && (
        <div className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
            <span>
              {selectedTrack
                ? `TESDA courses matched for the previous ${getStrandById(selectedTrack)?.code ?? selectedTrack.toUpperCase()} pathway`
                : 'TESDA NC II, NC III & Diploma courses in Bataan & Pampanga'}
            </span>
            <span
              className="font-sans font-semibold tabular-nums text-[#231710]"
              data-testid="tesda-courses-count"
            >
              {filteredPrograms.length}{' '}
              {filteredPrograms.length === 1 ? 'qualification' : 'qualifications'}
            </span>
          </div>

          {filteredPrograms.length === 0 ? (
            <div className="rounded-[26px] ios-glass p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#231710]">
                No matching TESDA qualifications found
              </p>
              <p className="mt-2 text-sm text-[#5C4738]">
                Try clearing your search or switching back to all previous-curriculum pathway labels and both provinces.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="ios26-btn-gold mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer"
              >
                Show All TESDA Courses
              </button>
            </div>
          ) : (
            <>
              <div className="below-fold-section grid gap-6 md:grid-cols-2">
                {visiblePrograms.map((course, courseIdx) => (
                  <TesdaCourseCard
                    key={course.id}
                    course={course}
                    index={courseIdx}
                    selectedProvince={selectedProvince}
                    isSaved={savedProgramIds.includes(`tesda:${course.id}`)}
                    getTesdaCenterById={getTesdaCenterById}
                    onToggleSaved={onToggleSaved}
                    onOpenCommute={onOpenCommute}
                  />
                ))}
              </div>

              {visiblePrograms.length < filteredPrograms.length && (
                <div className="mt-8 flex justify-center">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() =>
                      setVisibleCoursesCount((prev) => prev + COURSES_PAGE_SIZE)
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

          {/* Bottom Banner linking to Scholarships & Requirements */}
          <div className="ios-glass-soft relative mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 overflow-hidden rounded-[24px] p-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-1 opacity-30"
            >
              <StrawHatIcon className="h-6 w-6" />
            </span>
            <div className="text-center sm:text-left">
              <p className="font-display text-base font-bold text-[#231710]">
                Can you study at TESDA for free?
              </p>
              <p className="mt-1 text-xs text-[#433227]">
                See possible scholarships—UAQTEA (RA 10931), TWSP, STEP starter toolkits, and PESFA—plus the Grade 12 documents to bring.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className="ios26-btn-gold relative z-10 inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>View Scholarships &amp; Requirements</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: TRAINING CENTERS */}
      {activeTab === 'centers' && (
        <div className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
            <span>
              State-run TESDA providers (potential RA 10931 Free TVET, subject to eligibility/funds) &amp; accredited private TVIs
            </span>
            <span
              className="font-sans font-semibold tabular-nums text-[#231710]"
              data-testid="tesda-centers-count"
            >
              {filteredCenters.length}{' '}
              {filteredCenters.length === 1 ? 'center' : 'centers'}
            </span>
          </div>

          <div className="below-fold-section grid gap-6 md:grid-cols-2">
            {visibleCenters.map((center, centerIdx) => (
              <TesdaCenterCard
                key={center.id}
                center={center}
                index={centerIdx}
                isPotentialFreeTvetProvider={isPotentialFreeTvetProvider}
                onOpenCommute={onOpenCommute}
              />
            ))}
          </div>

          {visibleCenters.length < filteredCenters.length && (
            <div className="mt-8 flex justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  setVisibleCentersCount((prev) => prev + CENTERS_PAGE_SIZE)
                }
                className="ios26-btn-amber-soft inline-flex min-h-[46px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-bold text-[#3B2312] cursor-pointer"
              >
                Load More Centers (
                {filteredCenters.length - visibleCenters.length} remaining)
              </motion.button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SCHOLARSHIPS, REQUIREMENTS & HOW TO APPLY */}
      {activeTab === 'guide' && (
        <div className="below-fold-section mt-7 space-y-8">
          {/* NC Levels Guide */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Wrench className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#231710]">
                What Do NC II, NC III, and Technical Diplomas Mean?
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {TESDA_OVERVIEW_NOTES.ncGuide.map((item) => (
                <div
                  key={item.level}
                  className="ios-card rounded-[22px] p-5"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A6B00]">
                    {item.level}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#231710]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#433227]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* TESDA Scholarships */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#231710]">
                TESDA Scholarships &amp; Free Training Programs
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {TESDA_SCHOLARSHIPS.map((sch) => (
                <article
                  key={sch.id}
                  className="ios-card rounded-[22px] p-5"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#166534]">
                    {sch.code}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#231710]">
                    {sch.fullName}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#231710]">
                    <strong>Benefits:</strong> {sch.benefitSummary}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C4738]">
                    <strong>Who Qualifies:</strong> {sch.whoQualifies}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Documentary Requirements + Step-by-step Enrollment */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-[24px] border border-[#D99B00]/40 bg-[#FFFBEB] p-6">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#231710]">
                  Grade 12 Requirements Checklist
                </h2>
              </div>
              <p className="mt-1.5 text-xs text-[#5C4738]">
                Prepare these documents before visiting a TESDA center or accredited TVI:
              </p>
              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#231710]">
                {TESDA_OVERVIEW_NOTES.requirementsChecklist.map((req) => (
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

            <div className="ios-card lg:col-span-7 rounded-[24px] p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#231710]">
                  How to Enroll &amp; Get Your National Certificate
                </h2>
              </div>
              <ol className="mt-4 space-y-3.5">
                {TESDA_OVERVIEW_NOTES.enrollmentSteps.map((s) => (
                  <li key={s.step} className="flex items-start gap-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFFBEB] border border-[#D99B00]/45 font-sans text-xs font-bold text-[#9A6B00]">
                      {s.step}
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-[#231710]">
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#433227]">
                        {s.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#5C3A21]/[0.08] pt-4">
                <a
                  href="https://www.tesda.gov.ph/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios26-btn-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold text-[#231710]"
                >
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Official TESDA Portal</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href="https://e-tesda.gov.ph/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios26-btn-stone inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-semibold text-[#231710]"
                >
                  <Laptop className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                  <span>Start Free at e-tesda.gov.ph</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
