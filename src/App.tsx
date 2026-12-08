import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Bookmark } from 'lucide-react';
import { BottomNavBar } from './components/BottomNavBar';
import { EditorialWarmBackdrop } from './components/EditorialWarmBackdrop';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import {
  GlobalToastBanner,
  OfflineNoticePill,
  ScrollProgressAndBackToTop,
} from './components/SiteUtilities';
import { StellarBackdrop } from './components/StellarBackdrop';
import { TapEasterOverlay } from './components/TapEasterOverlay';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import type { AppRoute, CollegeProgram, StrandId } from './types/directory';
import {
  buildRouteHash,
  getProgramById,
  parseRouteHash,
} from './utils/directory';
import { toggleSavedProgramId } from './utils/features';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { DOCK_VARIANTS, PRESS, SPRING } from './utils/motion';
import { getPageTitle, recordRecentlyViewed } from './utils/pageMeta';
import {
  loadAboutProjectPage,
  loadAdmissionGuideModal,
  loadClusterDirectoryPage,
  loadCommutePlannerModal,
  loadPrintableFamilySummary,
  loadProgramDetailPage,
  loadProgramDirectoryPage,
  loadQrPosterModal,
  loadQrPosterSheet,
  loadQuickFinderModal,
  loadShortlistModal,
  loadStrandSelectionPage,
  loadTesdaDirectoryPage,
  loadTrackSelectionPage,
  loadTutorialModal,
  loadUniversityDirectoryPage,
  loadWorkBusinessDirectoryPage,
  preloadRouteView,
  scheduleBottomTabPreload,
} from './utils/routePreload';
import { showToast } from './utils/toast';

class ChunkErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-md rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] p-6 text-center shadow-sm">
          <p className="font-display text-lg font-bold text-[#231710]">
            Connection interrupted
          </p>
          <p className="mt-2 text-sm text-[#5C4738]">
            Please reload the page to finish opening this view.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#D99B00]/75 bg-[#F4B400] px-5 py-2.5 text-xs font-bold text-[#3B2312] hover:bg-[#FFC41C]"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function useHasOpened(isOpen: boolean): boolean {
  const [hasOpened, setHasOpened] = useState(isOpen);
  useEffect(() => {
    if (isOpen && !hasOpened) {
      setHasOpened(true);
    }
  }, [isOpen, hasOpened]);
  return hasOpened || isOpen;
}

const AboutProjectPage = lazyWithRetry(loadAboutProjectPage);
const AdmissionGuideModal = lazyWithRetry(loadAdmissionGuideModal);
const CommutePlannerModal = lazyWithRetry(loadCommutePlannerModal);
const ClusterDirectoryPage = lazyWithRetry(loadClusterDirectoryPage);
const PrintableFamilySummary = lazyWithRetry(loadPrintableFamilySummary);
const ProgramDetailPage = lazyWithRetry(loadProgramDetailPage);
const ProgramDirectoryPage = lazyWithRetry(loadProgramDirectoryPage);
const QrPosterModal = lazyWithRetry(loadQrPosterModal);
const QrPosterSheet = lazyWithRetry(loadQrPosterSheet);
const QuickFinderModal = lazyWithRetry(loadQuickFinderModal);
const ShortlistModal = lazyWithRetry(loadShortlistModal);
const TrackSelectionPage = lazyWithRetry(loadTrackSelectionPage);
const StrandSelectionPage = lazyWithRetry(loadStrandSelectionPage);
const TesdaDirectoryPage = lazyWithRetry(loadTesdaDirectoryPage);
const TutorialModal = lazyWithRetry(loadTutorialModal);
const UniversityDirectoryPage = lazyWithRetry(loadUniversityDirectoryPage);
const WorkBusinessDirectoryPage = lazyWithRetry(loadWorkBusinessDirectoryPage);

function RouteLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading view"
      className="mx-auto min-h-[70svh] max-w-5xl px-4 pt-10 pb-12 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-xl space-y-3 text-center">
        <div className="mx-auto h-3.5 w-32 rounded-full bg-[#5C3A21]/10" />
        <div className="mx-auto h-8 w-3/4 rounded-2xl bg-[#5C3A21]/12" />
        <div className="mx-auto h-4 w-2/3 rounded-full bg-[#5C3A21]/8" />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="h-44 rounded-3xl border border-[#5C3A21]/10 bg-[#FFFDF9]/80" />
        <div className="h-44 rounded-3xl border border-[#5C3A21]/10 bg-[#FFFDF9]/80" />
      </div>
    </div>
  );
}

function RouteMetaSync({ route }: { route: AppRoute }) {
  const { lang } = useLanguage();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = getPageTitle(route, lang);
    }
    recordRecentlyViewed(route);
  }, [route, lang]);

  return null;
}


const SAVED_STORAGE_KEY = 'shs_exit_mmdbcsi_saved_programs';
const PREFS_STORAGE_KEY = 'shs_exit_mmdbcsi_student_prefs';

interface StudentPrefs {
  studentTrack: StrandId;
  originPresetId: string;
  customOrigin: string;
  selectedSchoolByProgram: Record<string, string>;
  selectedBranchByProgram: Record<string, string>;
}

const DEFAULT_PREFS: StudentPrefs = {
  studentTrack: 'stem',
  originPresetId: 'dinalupihan',
  customOrigin: '',
  selectedSchoolByProgram: {},
  selectedBranchByProgram: {},
};

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') {
    return { view: 'home' };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' && !window.location.hash) {
    return { view: 'tracks' };
  }
  return parseRouteHash(window.location.hash);
}

function getInitialSavedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function getInitialPrefs(): StudentPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StudentPrefs>;
    return {
      studentTrack: parsed.studentTrack ?? DEFAULT_PREFS.studentTrack,
      originPresetId: parsed.originPresetId ?? DEFAULT_PREFS.originPresetId,
      customOrigin: parsed.customOrigin ?? DEFAULT_PREFS.customOrigin,
      selectedSchoolByProgram:
        parsed.selectedSchoolByProgram ??
        DEFAULT_PREFS.selectedSchoolByProgram,
      selectedBranchByProgram:
        parsed.selectedBranchByProgram ??
        DEFAULT_PREFS.selectedBranchByProgram,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const prevRouteRef = useRef<AppRoute>(route);

  const [savedProgramIds, setSavedProgramIds] =
    useState<string[]>(getInitialSavedIds);
  const [prefs, setPrefs] = useState<StudentPrefs>(getInitialPrefs);

  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [qrPosterOpen, setQrPosterOpen] = useState(false);
  const [printMode, setPrintMode] = useState<'family-summary' | 'qr-poster'>(
    'family-summary',
  );

  const [commuteOpen, setCommuteOpen] = useState(false);
  const [commuteInstitutionId, setCommuteInstitutionId] = useState<string>('bpsu');
  const [commuteBranchId, setCommuteBranchId] = useState<string>('');

  const [admissionGuideOpen, setAdmissionGuideOpen] = useState(false);
  const [admissionContext, setAdmissionContext] = useState<{
    trackId?: StrandId;
    programName?: string;
    schoolName?: string;
  }>({});

  const hasNavigatedRef = useRef(false);

  const quickSearchMounted = useHasOpened(quickSearchOpen);
  const shortlistMounted = useHasOpened(shortlistOpen);
  const commuteMounted = useHasOpened(commuteOpen);
  const admissionMounted = useHasOpened(admissionGuideOpen);
  const tutorialMounted = useHasOpened(tutorialOpen);
  const qrPosterMounted = useHasOpened(
    qrPosterOpen || printMode === 'qr-poster',
  );

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintMode('family-summary');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const handlePrintQrPoster = () => {
    setPrintMode('qr-poster');
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SAVED_STORAGE_KEY,
        JSON.stringify(savedProgramIds),
      );
    } catch {
      // Ignore storage quota errors safely
    }
  }, [savedProgramIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [prefs]);

  useEffect(() => {
    const handleHashChange = () => {
      hasNavigatedRef.current = true;
      const next = parseRouteHash(window.location.hash);
      prevRouteRef.current = next;
      setRoute(next);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Preload all BottomNavBar tabs, subpages, and modals in background waves
  useEffect(() => scheduleBottomTabPreload(), []);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        preloadRouteView('search-modal');
        setQuickSearchOpen((prev) => !prev);
        return;
      }

      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey
      ) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const isTyping =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          Boolean(target?.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          preloadRouteView('search-modal');
          setQuickSearchOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const navigateTo = (nextRoute: AppRoute) => {
    hasNavigatedRef.current = true;
    preloadRouteView(nextRoute.view);
    const prevRoute = prevRouteRef.current;
    const isSamePageSwitch =
      (prevRoute.view === 'universities' && nextRoute.view === 'universities') ||
      (prevRoute.view === 'cluster-programs' &&
        nextRoute.view === 'cluster-programs') ||
      (prevRoute.view === 'strand-programs' &&
        nextRoute.view === 'strand-programs') ||
      (prevRoute.view === 'tesda' && nextRoute.view === 'tesda') ||
      (prevRoute.view === 'work-business' && nextRoute.view === 'work-business');

    const nextHash = buildRouteHash(nextRoute);
    prevRouteRef.current = nextRoute;

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(nextRoute);
    }

    if (!isSamePageSwitch) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleStartExplore = () => {
    navigateTo({ view: 'tracks' });
  };

  const scrollViewKey =
    route.view === 'program-detail'
      ? `program-detail:${route.programId}`
      : route.view === 'cluster-programs'
        ? `cluster-programs:${route.clusterId}`
        : route.view;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [scrollViewKey]);

  const handleToggleSaved = (programId: string) => {
    const wasSaved = savedProgramIds.includes(programId);
    const program = getProgramById(programId);
    setSavedProgramIds((prev) => toggleSavedProgramId(prev, programId));
    if (program) {
      showToast(
        wasSaved
          ? `Removed ${program.name} from Shortlist`
          : `Saved ${program.name} to Shortlist`,
      );
    } else {
      showToast(wasSaved ? 'Removed from Shortlist' : 'Saved to Shortlist');
    }
  };

  const handleOpenCommute = (institutionId = 'bpsu', branchId = '') => {
    setCommuteInstitutionId(institutionId);
    setCommuteBranchId(branchId);
    setCommuteOpen(true);
  };

  const handleOpenAdmissionGuide = (opts?: {
    trackId?: StrandId;
    programName?: string;
    schoolName?: string;
  }) => {
    setAdmissionContext(opts ?? {});
    setAdmissionGuideOpen(true);
  };

  const handleChangeOrigin = (presetId: string, customOrigin: string) => {
    setPrefs((prev) => ({
      ...prev,
      originPresetId: presetId,
      customOrigin,
    }));
  };

  const handleChangeTrack = (studentTrack: StrandId) => {
    setPrefs((prev) => ({ ...prev, studentTrack }));
  };

  const handleSelectSchoolForProgram = (
    programId: string,
    institutionId: string,
  ) => {
    setPrefs((prev) => {
      const nextBranchMap = { ...prev.selectedBranchByProgram };
      delete nextBranchMap[programId];
      return {
        ...prev,
        selectedSchoolByProgram: {
          ...prev.selectedSchoolByProgram,
          [programId]: institutionId,
        },
        selectedBranchByProgram: nextBranchMap,
      };
    });
  };

  const handleSelectBranchForProgram = (
    programId: string,
    branchId: string,
  ) => {
    setPrefs((prev) => ({
      ...prev,
      selectedBranchByProgram: {
        ...prev.selectedBranchByProgram,
        [programId]: branchId,
      },
    }));
  };

  const savedPrograms = savedProgramIds
    .map((id) => getProgramById(id))
    .filter((p): p is CollegeProgram => Boolean(p));

  const routeKey =
    route.view === 'universities'
      ? 'universities'
      : route.view === 'cluster-programs'
        ? 'cluster-programs'
        : route.view === 'strand-programs'
          ? 'strand-programs'
          : route.view === 'tesda'
            ? 'tesda'
            : route.view === 'work-business'
              ? 'work-business'
              : buildRouteHash(route);

  return (
    <LanguageProvider>
      <RouteMetaSync route={route} />
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.9 }}>
        <Suspense fallback={null}>
          {printMode === 'family-summary' && savedProgramIds.length > 0 && (
            <PrintableFamilySummary
              programs={savedPrograms}
              savedIds={savedProgramIds}
              studentTrack={prefs.studentTrack}
              selectedPresetId={prefs.originPresetId}
              customOrigin={prefs.customOrigin}
              selectedSchoolByProgram={prefs.selectedSchoolByProgram}
              selectedBranchByProgram={prefs.selectedBranchByProgram}
            />
          )}

          {printMode === 'qr-poster' && (
            <div className="hidden print:block bg-white p-2">
              <QrPosterSheet forPrint />
            </div>
          )}
        </Suspense>

        {/* Warm textured editorial parchment & celestial margin backdrop across the whole website */}
        <EditorialWarmBackdrop />

        <TapEasterOverlay />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:border focus:border-[#D99B00] focus:bg-[#F4B400] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#231710] focus:shadow-lg"
        >
          Skip to main content
        </a>

        <div className="relative z-10 flex min-h-screen flex-col text-[#231710] print:hidden">
          <Header
            currentRoute={route}
            onNavigate={navigateTo}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onStartExplore={handleStartExplore}
          />

          <OfflineNoticePill />

          <main id="main-content" className="relative flex-1 overflow-x-clip">
            {/* Warm Stellar Cosmic Backdrop on the Home Page */}
            {route.view === 'home' && <StellarBackdrop />}

            <motion.div
              key={routeKey}
              initial={hasNavigatedRef.current ? { opacity: 0.94 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.09, ease: 'easeOut' }}
              className="relative z-10"
            >
              <ChunkErrorBoundary>
              <Suspense fallback={<RouteLoadingSkeleton />}>
                {route.view === 'home' && (
                  <HomePage
                    onStartExplore={handleStartExplore}
                    onOpenPreviousPathways={() => navigateTo({ view: 'strands' })}
                    onOpenTutorial={() => setTutorialOpen(true)}
                    onOpenCommute={() => handleOpenCommute('bpsu')}
                    onOpenShortlist={() => setShortlistOpen(true)}
                    onOpenQrPoster={() => setQrPosterOpen(true)}
                    onOpenAbout={() => navigateTo({ view: 'about' })}
                    onNavigate={navigateTo}
                    savedCount={savedProgramIds.length}
                  />
                )}
                {route.view === 'tracks' && (
                  <TrackSelectionPage
                    onNavigate={navigateTo}
                    onOpenQuickSearch={() => setQuickSearchOpen(true)}
                    onOpenTutorial={() => setTutorialOpen(true)}
                  />
                )}
                {route.view === 'cluster-programs' && (
                  <ClusterDirectoryPage
                    clusterId={route.clusterId}
                    savedProgramIds={savedProgramIds}
                    onToggleSaved={handleToggleSaved}
                    onNavigate={navigateTo}
                    onOpenCommute={handleOpenCommute}
                  />
                )}
                {route.view === 'strands' && (
                  <StrandSelectionPage
                    onNavigate={navigateTo}
                    onOpenQuickSearch={() => setQuickSearchOpen(true)}
                    onOpenTutorial={() => setTutorialOpen(true)}
                  />
                )}
                {route.view === 'strand-programs' && (
                  <ProgramDirectoryPage
                    strandId={route.strandId}
                    savedProgramIds={savedProgramIds}
                    onToggleSaved={handleToggleSaved}
                    onNavigate={navigateTo}
                  />
                )}
                {route.view === 'program-detail' && (
                  <ProgramDetailPage
                    programId={route.programId}
                    isSaved={savedProgramIds.includes(route.programId)}
                    onToggleSaved={() => handleToggleSaved(route.programId)}
                    onNavigate={navigateTo}
                    onOpenCommute={handleOpenCommute}
                    onOpenAdmissionGuide={handleOpenAdmissionGuide}
                  />
                )}
                {route.view === 'universities' && (
                  <UniversityDirectoryPage
                    initialProgramId={route.programId}
                    initialStrandId={route.strandId}
                    initialInstitutionId={route.institutionId}
                    initialBranchId={route.branchId}
                    initialTab={route.tab}
                    selectedPresetId={prefs.originPresetId}
                    customOrigin={prefs.customOrigin}
                    onNavigate={navigateTo}
                    onOpenCommute={handleOpenCommute}
                    onOpenAdmissionGuide={handleOpenAdmissionGuide}
                  />
                )}
                {route.view === 'tesda' && (
                  <TesdaDirectoryPage
                    initialTrackId={route.strandId}
                    savedProgramIds={savedProgramIds}
                    onToggleSaved={handleToggleSaved}
                    onNavigate={navigateTo}
                    onOpenCommute={handleOpenCommute}
                  />
                )}
                {route.view === 'work-business' && (
                  <WorkBusinessDirectoryPage
                    initialExitType={route.exitType}
                    initialStrandId={route.strandId}
                    savedProgramIds={savedProgramIds}
                    onToggleSaved={handleToggleSaved}
                    onNavigate={navigateTo}
                    onOpenCommute={handleOpenCommute}
                  />
                )}
                {route.view === 'about' && (
                  <AboutProjectPage
                    onNavigate={navigateTo}
                    onOpenTutorial={() => setTutorialOpen(true)}
                    onOpenQrPoster={() => setQrPosterOpen(true)}
                  />
                )}
              </Suspense>
              </ChunkErrorBoundary>
            </motion.div>
          </main>

          <Footer onNavigate={navigateTo} bottomBarVisible />

          <BottomNavBar
            currentRoute={route}
            onNavigate={navigateTo}
            onOpenCommute={() => handleOpenCommute('bpsu')}
          />

          {/* Compact Floating Saved Shortlist Dock (hidden on mobile Home where hero already houses Saved button) */}
          <AnimatePresence>
            {savedProgramIds.length > 0 && (
              <motion.div
                variants={DOCK_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout="position"
                transition={SPRING.sheet}
                className={`fixed right-4 bottom-[88px] lg:bottom-4 z-30 ${
                  route.view === 'home' ? 'hidden lg:block' : ''
                }`}
              >
                <motion.button
                  type="button"
                  {...PRESS}
                  onClick={() => setShortlistOpen(true)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#D99B00]/75 bg-[#F4B400] px-5 py-2.5 text-xs font-bold text-[#3B2312] shadow-md transition-colors hover:bg-[#FFC41C]"
                >
                  <Bookmark
                    className="h-4 w-4 text-[#5C3A21]"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    Saved &amp; Compare (
                    <motion.span
                      key={savedProgramIds.length}
                      initial={{ scale: 1.6, color: '#9A6B00' }}
                      animate={{ scale: 1, color: '#3B2312' }}
                      transition={SPRING.bouncy}
                      className="inline-block"
                    >
                      {savedProgramIds.length}
                    </motion.span>
                    )
                  </span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <ChunkErrorBoundary>
          <Suspense fallback={null}>
          {quickSearchMounted && (
          <QuickFinderModal
            isOpen={quickSearchOpen}
            onClose={() => setQuickSearchOpen(false)}
            onNavigate={navigateTo}
          />
          )}

          {shortlistMounted && (
          <ShortlistModal
            isOpen={shortlistOpen}
            savedIds={savedProgramIds}
            studentTrack={prefs.studentTrack}
            selectedPresetId={prefs.originPresetId}
            customOrigin={prefs.customOrigin}
            selectedSchoolByProgram={prefs.selectedSchoolByProgram}
            selectedBranchByProgram={prefs.selectedBranchByProgram}
            onChangeTrack={handleChangeTrack}
            onChangeOrigin={handleChangeOrigin}
            onSelectSchoolForProgram={handleSelectSchoolForProgram}
            onSelectBranchForProgram={handleSelectBranchForProgram}
            onOpenCommute={handleOpenCommute}
            onClose={() => setShortlistOpen(false)}
            onRemove={handleToggleSaved}
            onClearAll={() => setSavedProgramIds([])}
            onNavigate={navigateTo}
          />
          )}

          {commuteMounted && (
          <CommutePlannerModal
            isOpen={commuteOpen}
            initialInstitutionId={commuteInstitutionId}
            initialBranchId={commuteBranchId}
            selectedPresetId={prefs.originPresetId}
            customOrigin={prefs.customOrigin}
            onChangeOrigin={handleChangeOrigin}
            onClose={() => setCommuteOpen(false)}
          />
          )}

          {admissionMounted && (
          <AdmissionGuideModal
            isOpen={admissionGuideOpen}
            defaultTrack={admissionContext.trackId ?? prefs.studentTrack}
            defaultProgramName={admissionContext.programName}
            defaultSchoolName={admissionContext.schoolName}
            onClose={() => setAdmissionGuideOpen(false)}
          />
          )}

          {tutorialMounted && (
          <TutorialModal
            isOpen={tutorialOpen}
            onClose={() => setTutorialOpen(false)}
            onNavigate={navigateTo}
          />
          )}

          {qrPosterMounted && (
          <QrPosterModal
            isOpen={qrPosterOpen}
            onClose={() => setQrPosterOpen(false)}
            onPrintPoster={handlePrintQrPoster}
          />
          )}
          </Suspense>
          </ChunkErrorBoundary>

          <ScrollProgressAndBackToTop />
          <GlobalToastBanner />
        </div>
      </MotionConfig>
    </LanguageProvider>
  );
}
