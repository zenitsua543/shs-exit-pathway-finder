import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SEARCH_SHEET_VARIANTS } from '../utils/motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Clock,
  Compass,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { SHS_CLUSTERS } from '../data/curriculum';
import type { AppRoute } from '../types/directory';
import {
  quickFinderBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';
import type { RecentlyViewedItem } from '../utils/pageMeta';

interface QuickFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

type QuickFinderBundle = NonNullable<
  ReturnType<typeof quickFinderBundleLoader.getSync>
>;

export function QuickFinderModal(props: QuickFinderModalProps) {
  const mods = useAsyncLoader(quickFinderBundleLoader, props.isOpen);
  const [query, setQuery] = useState('');

  return (
    <AnimatePresence onExitComplete={() => setQuery('')}>
      {props.isOpen && mods && (
        <QuickFinderContent
          key="quick-finder-sheet"
          {...props}
          mods={mods}
          query={query}
          setQuery={setQuery}
        />
      )}
    </AnimatePresence>
  );
}

function QuickFinderContent({
  isOpen,
  onClose,
  onNavigate,
  mods,
  query,
  setQuery,
}: QuickFinderModalProps & {
  mods: QuickFinderBundle;
  query: string;
  setQuery: (q: string) => void;
}) {
  const { getInstitutionProgramCount, getProgramAvailabilitySummary } =
    mods.directory;
  const {
    searchGlobalDirectory,
    searchTesdaDirectory,
    searchWorkBusinessDirectory,
  } = mods.features;
  const { clearRecentlyViewed, loadRecentlyViewed } = mods.pageMeta;
  const [recentItems, setRecentItems] = useState<RecentlyViewedItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusedForOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setRecentItems(loadRecentlyViewed());
      focusedForOpenRef.current = false;

      const isFineDesktop =
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (isFineDesktop || prefersReduced) {
        const timer = window.setTimeout(() => {
          if (!focusedForOpenRef.current) {
            focusedForOpenRef.current = true;
            inputRef.current?.focus({ preventScroll: true });
          }
        }, 40);
        return () => window.clearTimeout(timer);
      }
    } else {
      focusedForOpenRef.current = false;
    }
  }, [isOpen, loadRecentlyViewed]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const normalizedQ = query.trim().toLowerCase();
  const { programs, institutions } = useMemo(
    () =>
      isOpen && normalizedQ
        ? searchGlobalDirectory(query)
        : { programs: [], institutions: [] },
    [searchGlobalDirectory, isOpen, normalizedQ, query],
  );
  const { qualifications: tesdaPrograms, centers: tesdaCenters } = useMemo(
    () =>
      isOpen && normalizedQ
        ? searchTesdaDirectory(query)
        : { qualifications: [], centers: [] },
    [searchTesdaDirectory, isOpen, normalizedQ, query],
  );
  const workItems = useMemo(
    () => (isOpen && normalizedQ ? searchWorkBusinessDirectory(query) : []),
    [searchWorkBusinessDirectory, isOpen, normalizedQ, query],
  );
  const matchingClusters = useMemo(
    () =>
      isOpen && normalizedQ
        ? SHS_CLUSTERS.filter((cluster) =>
            `${cluster.name} ${cluster.nameFil} ${cluster.summary} ${cluster.trackId}`
              .toLowerCase()
              .includes(normalizedQ),
          ).slice(0, 5)
        : [],
    [isOpen, normalizedQ],
  );
  const matchesPeac =
    normalizedQ.length >= 2 &&
    ('peac voucher shs vp esc gastepe private education'.includes(normalizedQ) ||
      normalizedQ.includes('peac') ||
      normalizedQ.includes('voucher'));
  const hasAnyResults =
    programs.length > 0 ||
    institutions.length > 0 ||
    tesdaPrograms.length > 0 ||
    tesdaCenters.length > 0 ||
    workItems.length > 0 ||
    matchingClusters.length > 0 ||
    matchesPeac;

  return (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick search college programs, TESDA courses, and schools"
          variants={BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-[#231710]/42 px-4 pt-16 sm:pt-24 will-change-[opacity]"
        >
          <motion.div
            variants={SEARCH_SHEET_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onAnimationComplete={(definition) => {
              if (definition === 'visible' && !focusedForOpenRef.current) {
                focusedForOpenRef.current = true;
                inputRef.current?.focus({ preventScroll: true });
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82svh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px] ios-glass-strong will-change-[transform,opacity]"
          >
            <div className="flex shrink-0 items-center gap-3 border-b border-[#5C3A21]/[0.08] px-5 py-4">
              <Search className="h-5 w-5 text-[#9A6B00] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any course (Nursing, Cookery, CSS), TESDA, or school (BPSU, PTC-Orion)..."
                aria-label="Search college courses, TESDA programs, and schools"
                className="w-full bg-transparent text-base text-[#231710] placeholder:text-[#756153] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick search"
                className="ios26-btn-stone inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#231710] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {!query.trim() ? (
                <div className="space-y-6 py-4">
                  <div className="text-center">
                    <p className="text-sm font-semibold text-[#231710]">
                      Quick Search
                    </p>
                    <p className="mt-1 text-xs text-[#5C4738]">
                      Type a college course, TESDA NC II/III skill, previous SHS pathway label, or school in Bataan or Pampanga.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {[
                        'Nursing',
                        'Accountancy',
                        'Cookery',
                        'JobStart',
                        'DTI',
                        'TESDA',
                        'BPSU',
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="ios26-btn-light min-h-[38px] rounded-full px-3.5 py-2 text-xs font-bold text-[#433227] cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  {recentItems.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                          <Clock className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                          <span>Recently Viewed</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            clearRecentlyViewed();
                            setRecentItems([]);
                          }}
                          className="text-[11px] font-semibold text-[#756153] hover:text-[#4A2E1A] hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                      <div className="divide-y divide-[#5C3A21]/[0.06] rounded-2xl border border-[#5C3A21]/10 bg-white">
                        {recentItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate(item.route);
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB] cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#231710]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#5C4738]">
                                {item.subtitle}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[#4A2E1A]" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : !hasAnyResults ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-semibold text-[#231710]">
                    No matches for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-[#5C4738]">
                    Try another college course, TESDA skill (e.g., Cookery, SMAW, CSS), or school name.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {matchesPeac && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                        <Sparkles className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>PEAC &amp; Student Assistance</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate({ view: 'about' });
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D99B00]/55 bg-[#FFFBEB] px-4 py-3 text-left transition-colors hover:bg-[#FFC41C]/55"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#231710]">
                            PEAC SHS Voucher &amp; ESC Guide (with Grade 12 RA 10931 / TES distinction)
                          </p>
                          <p className="mt-0.5 text-xs text-[#5C4738]">
                            Open official PEAC resources, OVAP voucher details, and DepEd Order No. 011, s. 2026 notes.
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {matchingClusters.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                        <Compass className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>Strengthened SHS Elective Clusters ({matchingClusters.length})</span>
                      </p>
                      <div className="divide-y divide-[#5C3A21]/[0.06] rounded-2xl border border-[#5C3A21]/14 bg-white">
                        {matchingClusters.map((cluster) => (
                          <button
                            key={cluster.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({
                                view: 'cluster-programs',
                                clusterId: cluster.id,
                              });
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB]"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#231710]">
                                {cluster.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C4738]">
                                {cluster.trackId === 'academic' ? 'Academic Track' : 'TechPro Track'} · {cluster.alignedProgramIds.length} aligned courses
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {programs.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                        <BookOpen className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>College Courses ({programs.length})</span>
                      </p>
                      <div className="divide-y divide-[#5C3A21]/[0.06] rounded-2xl border border-[#5C3A21]/10 bg-white">
                        {programs.map((program) => (
                          <button
                            key={program.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({
                                view: 'program-detail',
                                programId: program.id,
                              });
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB]"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#231710]">
                                {program.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C4738]">
                                Previous {program.strandId.toUpperCase()} pathway · {getProgramAvailabilitySummary(program)}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(tesdaPrograms.length > 0 || tesdaCenters.length > 0) && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                        <Wrench className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>
                          TESDA Courses &amp; Centers ({tesdaPrograms.length + tesdaCenters.length})
                        </span>
                      </p>
                      <div className="divide-y divide-[#5C3A21]/[0.06] rounded-2xl border border-[#5C3A21]/10 bg-white">
                        {tesdaPrograms.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({
                                view: 'tesda',
                                strandId: item.alignedTracks[0],
                              });
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB]"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#231710]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C4738]">
                                TESDA {item.level} · {item.durationHours} · Previous pathway: {' '}
                                {item.alignedTracks.map((t) => t.toUpperCase()).join(' / ')}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                        {tesdaCenters.map((center) => (
                          <button
                            key={`tesda-center-${center.id}`}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({ view: 'tesda' });
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB]"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#231710]">
                                {center.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C4738]">
                                {center.province} · {center.type}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {workItems.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                        <Briefcase className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>Work &amp; Business Pathways ({workItems.length})</span>
                      </p>
                      <div className="divide-y divide-[#5C3A21]/[0.06] rounded-2xl border border-[#5C3A21]/10 bg-white">
                        {workItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({
                                view: 'work-business',
                                exitType: item.exitType,
                              });
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB]"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#231710]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C4738]">
                                {item.exitType === 'employment' ? 'Employment (Exit 3)' : 'Entrepreneurship (Exit 4)'} · {item.province} ({item.municipality})
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {institutions.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                        <Building2 className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>Bataan &amp; Pampanga Institutions ({institutions.length})</span>
                      </p>
                      <div className="divide-y divide-[#5C3A21]/[0.06] rounded-2xl border border-[#5C3A21]/10 bg-white">
                        {institutions.map((inst) => {
                          const courseCount = getInstitutionProgramCount(inst.id);
                          return (
                            <button
                              key={inst.id}
                              type="button"
                              onClick={() => {
                                onClose();
                                onNavigate({
                                  view: 'universities',
                                  institutionId: inst.id,
                                  tab: 'school-detail',
                                });
                              }}
                              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FFFBEB]"
                            >
                              <div>
                                <p className="text-sm font-semibold text-[#231710]">
                                  {inst.name}
                                </p>
                                <p className="mt-0.5 text-xs text-[#5C4738]">
                                  {inst.province} · {inst.sector}
                                  {courseCount > 0 ? ` · ${courseCount} listed courses` : ` · ${inst.location}`}
                                </p>
                              </div>
                              <ArrowRight className="h-4 w-4 text-[#4A2E1A] shrink-0" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
  );
}
