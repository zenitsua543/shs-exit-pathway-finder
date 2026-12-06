import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Bookmark } from 'lucide-react';
import QRCode from 'qrcode';
import { BottomNavBar } from './components/BottomNavBar';
import { EditorialWarmBackdrop } from './components/EditorialWarmBackdrop';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { PrintableFamilySummary } from './components/PrintableFamilySummary';
import { QrPosterModal, QrPosterSheet } from './components/QrPosterModal';
import { StellarBackdrop } from './components/StellarBackdrop';
import { TapEasterOverlay } from './components/TapEasterOverlay';
import { LanguageProvider } from './i18n/LanguageContext';
import type { AppRoute, CollegeProgram, StrandId } from './types/directory';
import {
  buildRouteHash,
  getProgramById,
  parseRouteHash,
} from './utils/directory';
import { toggleSavedProgramId } from './utils/features';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { DOCK_VARIANTS, PAGE_VARIANTS, PRESS, SPRING } from './utils/motion';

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
        <div className="mx-auto my-12 max-w-md rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-6 text-center shadow-[0_3px_0_#D8C8B4]">
          <p className="font-display text-lg font-bold text-[#231710]">
            Connection interrupted
          </p>
          <p className="mt-2 text-sm text-[#5C4738]">
            Please reload the page to finish opening this view.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710]"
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

const loadAboutProjectPage = () =>
  import('./components/AboutProjectPage').then((m) => ({ default: m.AboutProjectPage }));
const loadAdmissionGuideModal = () =>
  import('./components/AdmissionGuideModal').then((m) => ({ default: m.AdmissionGuideModal }));
const loadCommutePlannerModal = () =>
  import('./components/CommutePlannerModal').then((m) => ({ default: m.CommutePlannerModal }));
const loadClusterDirectoryPage = () =>
  import('./components/ClusterDirectoryPage').then((m) => ({ default: m.ClusterDirectoryPage }));
const loadProgramDetailPage = () =>
  import('./components/ProgramDetailPage').then((m) => ({ default: m.ProgramDetailPage }));
const loadProgramDirectoryPage = () =>
  import('./components/ProgramDirectoryPage').then((m) => ({ default: m.ProgramDirectoryPage }));
const loadQuickFinderModal = () =>
  import('./components/QuickFinderModal').then((m) => ({ default: m.QuickFinderModal }));
const loadShortlistModal = () =>
  import('./components/ShortlistModal').then((m) => ({ default: m.ShortlistModal }));
const loadTrackSelectionPage = () =>
  import('./components/TrackSelectionPage').then((m) => ({ default: m.TrackSelectionPage }));
const loadStrandSelectionPage = () =>
  import('./components/StrandSelectionPage').then((m) => ({ default: m.StrandSelectionPage }));
const loadTesdaDirectoryPage = () =>
  import('./components/TesdaDirectoryPage').then((m) => ({ default: m.TesdaDirectoryPage }));
const loadTutorialModal = () =>
  import('./components/TutorialModal').then((m) => ({ default: m.TutorialModal }));
const loadUniversityDirectoryPage = () =>
  import('./components/UniversityDirectoryPage').then((m) => ({ default: m.UniversityDirectoryPage }));
const loadWorkBusinessDirectoryPage = () =>
  import('./components/WorkBusinessDirectoryPage').then((m) => ({
    default: m.WorkBusinessDirectoryPage,
  }));

const AboutProjectPage = lazyWithRetry(loadAboutProjectPage);
const AdmissionGuideModal = lazyWithRetry(loadAdmissionGuideModal);
const CommutePlannerModal = lazyWithRetry(loadCommutePlannerModal);
const ClusterDirectoryPage = lazyWithRetry(loadClusterDirectoryPage);
const ProgramDetailPage = lazyWithRetry(loadProgramDetailPage);
const ProgramDirectoryPage = lazyWithRetry(loadProgramDirectoryPage);
const QuickFinderModal = lazyWithRetry(loadQuickFinderModal);
const ShortlistModal = lazyWithRetry(loadShortlistModal);
const TrackSelectionPage = lazyWithRetry(loadTrackSelectionPage);
const StrandSelectionPage = lazyWithRetry(loadStrandSelectionPage);
const TesdaDirectoryPage = lazyWithRetry(loadTesdaDirectoryPage);
const TutorialModal = lazyWithRetry(loadTutorialModal);
const UniversityDirectoryPage = lazyWithRetry(loadUniversityDirectoryPage);
const WorkBusinessDirectoryPage = lazyWithRetry(loadWorkBusinessDirectoryPage);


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

  // Mobile bottom quick-nav slider only reveals after user clicks startup CTA ("Explore Pathways") or navigates past Home
  const [hasEnteredDirectory, setHasEnteredDirectory] = useState<boolean>(
    () => route.view !== 'home',
  );

  const [savedProgramIds, setSavedProgramIds] =
    useState<string[]>(getInitialSavedIds);
  const [prefs, setPrefs] = useState<StudentPrefs>(getInitialPrefs);

  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [qrPosterOpen, setQrPosterOpen] = useState(false);
  const [qrTargetUrl, setQrTargetUrl] = useState<string>(() =>
    typeof window !== 'undefined'
      ? window.location.origin + window.location.pathname
      : 'https://shs-exit.vercel.app/',
  );
  const [qrTagline, setQrTagline] = useState(
    'Scan to Visit the SHS Exit Website for Tracks, Courses & Schools',
  );
  const [printQrDataUrl, setPrintQrDataUrl] = useState('');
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

  const quickSearchMounted = useHasOpened(quickSearchOpen);
  const shortlistMounted = useHasOpened(shortlistOpen);
  const commuteMounted = useHasOpened(commuteOpen);
  const admissionMounted = useHasOpened(admissionGuideOpen);
  const tutorialMounted = useHasOpened(tutorialOpen);

  useEffect(() => {
    if (!qrPosterOpen && printMode !== 'qr-poster') return;
    let active = true;
    QRCode.toDataURL(qrTargetUrl || 'https://shs-exit.vercel.app/', {
      width: 640,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setPrintQrDataUrl(url);
      })
      .catch(() => {
        if (active) setPrintQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrPosterOpen, printMode, qrTargetUrl]);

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
      const next = parseRouteHash(window.location.hash);
      prevRouteRef.current = next;
      setRoute(next);
      if (next.view !== 'home') {
        setHasEnteredDirectory(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Route screens stay lazy-loaded; only fetch a screen when the user opens it.

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const navigateTo = (nextRoute: AppRoute) => {
    const prevRoute = prevRouteRef.current;
    const isSamePageSwitch =
      (prevRoute.view === 'universities' && nextRoute.view === 'universities') ||
      (prevRoute.view === 'cluster-programs' &&
        nextRoute.view === 'cluster-programs') ||
      (prevRoute.view === 'strand-programs' &&
        nextRoute.view === 'strand-programs') ||
      (prevRoute.view === 'tesda' && nextRoute.view === 'tesda') ||
      (prevRoute.view === 'work-business' && nextRoute.view === 'work-business');

    if (nextRoute.view !== 'home') {
      setHasEnteredDirectory(true);
    }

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
    setHasEnteredDirectory(true);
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
    setSavedProgramIds((prev) => toggleSavedProgramId(prev, programId));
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
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.9 }}>
        {printMode === 'family-summary' && (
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
          <div className="hidden print:block bg-white p-4">
            <QrPosterSheet
              targetUrl={qrTargetUrl}
              tagline={qrTagline}
              qrDataUrl={printQrDataUrl}
              forPrint
            />
          </div>
        )}

        {/* Warm textured editorial parchment & celestial margin backdrop across the whole website */}
        <EditorialWarmBackdrop />

        <TapEasterOverlay />

        <div className="relative z-10 flex min-h-screen flex-col text-[#231710] print:hidden">
          <Header
            currentRoute={route}
            onNavigate={navigateTo}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onStartExplore={handleStartExplore}
          />

          <main className="relative flex-1 overflow-x-clip">
            {/* Warm Stellar Cosmic Backdrop on the Home Page */}
            {route.view === 'home' && <StellarBackdrop />}

            <AnimatePresence mode="wait">
              <motion.div
                key={routeKey}
                variants={PAGE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                className="relative z-10"
                style={{ transformOrigin: '50% 0%' }}
              >
                <ChunkErrorBoundary>
                <Suspense fallback={<div className="min-h-[70svh]" aria-busy="true" />}>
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
            </AnimatePresence>
          </main>

          <Footer
            onNavigate={navigateTo}
            bottomBarVisible={hasEnteredDirectory}
          />

          <BottomNavBar
            visible={hasEnteredDirectory}
            currentRoute={route}
            onNavigate={navigateTo}
            onOpenCommute={() => handleOpenCommute('bpsu')}
          />

          {/* Compact Floating Saved Shortlist Dock */}
          <AnimatePresence>
            {savedProgramIds.length > 0 && (
              <motion.div
                variants={DOCK_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout="position"
                transition={SPRING.sheet}
                className={`fixed right-4 z-30 ${
                  hasEnteredDirectory ? 'bottom-[88px] md:bottom-4' : 'bottom-4'
                }`}
              >
                <motion.button
                  type="button"
                  {...PRESS}
                  onClick={() => setShortlistOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_3px_0_#B88200,0_10px_24px_rgba(35,23,16,0.28)] transition-colors hover:bg-[#FFC21A]"
                >
                  <Bookmark
                    className="h-3.5 w-3.5 text-[#8A5300]"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    Saved &amp; Compare (
                    <motion.span
                      key={savedProgramIds.length}
                      initial={{ scale: 1.6, color: '#D99B00' }}
                      animate={{ scale: 1, color: '#231710' }}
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

          <QrPosterModal
            isOpen={qrPosterOpen}
            onClose={() => setQrPosterOpen(false)}
            targetUrl={qrTargetUrl}
            tagline={qrTagline}
            onChangeTargetUrl={setQrTargetUrl}
            onChangeTagline={setQrTagline}
            onPrintPoster={handlePrintQrPoster}
          />
          </Suspense>
          </ChunkErrorBoundary>
        </div>
      </MotionConfig>
    </LanguageProvider>
  );
}
