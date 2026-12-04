import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Bookmark } from 'lucide-react';
import QRCode from 'qrcode';
import { BottomNavBar } from './components/BottomNavBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { QrPosterModal, QrPosterSheet } from './components/QrPosterModal';
import { TapEasterOverlay } from './components/TapEasterOverlay';
import { SwipeTrailOverlay } from './components/SwipeTrailOverlay';
import { LanguageProvider } from './i18n/LanguageContext';
import type { AppRoute, CollegeProgram, StrandId } from './types/directory';
import {
  buildRouteHash,
  getProgramById,
  parseRouteHash,
} from './utils/directory';
import { toggleSavedProgramId } from './utils/features';
import { DOCK_VARIANTS, PAGE_VARIANTS, PRESS, SPRING } from './utils/motion';

const loadAboutProjectPage = () =>
  import('./components/AboutProjectPage').then((m) => ({ default: m.AboutProjectPage }));
const loadAdmissionGuideModal = () =>
  import('./components/AdmissionGuideModal').then((m) => ({ default: m.AdmissionGuideModal }));
const loadCommutePlannerModal = () =>
  import('./components/CommutePlannerModal').then((m) => ({ default: m.CommutePlannerModal }));
const loadClusterDirectoryPage = () =>
  import('./components/ClusterDirectoryPage').then((m) => ({ default: m.ClusterDirectoryPage }));
const loadPrintableFamilySummary = () =>
  import('./components/PrintableFamilySummary').then((m) => ({ default: m.PrintableFamilySummary }));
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



const AboutProjectPage = lazy(loadAboutProjectPage);
const AdmissionGuideModal = lazy(loadAdmissionGuideModal);
const CommutePlannerModal = lazy(loadCommutePlannerModal);
const ClusterDirectoryPage = lazy(loadClusterDirectoryPage);
const PrintableFamilySummary = lazy(loadPrintableFamilySummary);
const ProgramDetailPage = lazy(loadProgramDetailPage);
const ProgramDirectoryPage = lazy(loadProgramDirectoryPage);
const QuickFinderModal = lazy(loadQuickFinderModal);
const ShortlistModal = lazy(loadShortlistModal);
const TrackSelectionPage = lazy(loadTrackSelectionPage);
const StrandSelectionPage = lazy(loadStrandSelectionPage);
const TesdaDirectoryPage = lazy(loadTesdaDirectoryPage);
const TutorialModal = lazy(loadTutorialModal);
const UniversityDirectoryPage = lazy(loadUniversityDirectoryPage);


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
      (prevRoute.view === 'tesda' && nextRoute.view === 'tesda');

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
            : buildRouteHash(route);

  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.9 }}>
        <Suspense fallback={null}>
          {printMode === 'family-summary' && (
            <PrintableFamilySummary
              programs={savedPrograms}
              studentTrack={prefs.studentTrack}
              selectedPresetId={prefs.originPresetId}
              customOrigin={prefs.customOrigin}
              selectedSchoolByProgram={prefs.selectedSchoolByProgram}
              selectedBranchByProgram={prefs.selectedBranchByProgram}
            />
          )}
        </Suspense>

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

        {/* Stationary Global Architectural Square Grid Backdrop across the whole website */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 print:hidden"
          style={{
            backgroundColor: '#F5EDE0',
            backgroundImage: [
              'linear-gradient(to right, rgba(92, 58, 33, 0.055) 1px, transparent 1px)',
              'linear-gradient(to bottom, rgba(92, 58, 33, 0.055) 1px, transparent 1px)',
              'linear-gradient(to right, rgba(92, 58, 33, 0.032) 1px, transparent 1px)',
              'linear-gradient(to bottom, rgba(92, 58, 33, 0.032) 1px, transparent 1px)',
              'radial-gradient(1050px 560px at 50% -6%, rgba(244, 180, 0, 0.16), transparent 66%)',
              'radial-gradient(720px 520px at 94% 22%, rgba(92, 58, 33, 0.08), transparent 62%)',
              'radial-gradient(680px 480px at 6% 56%, rgba(217, 155, 0, 0.10), transparent 64%)',
              'linear-gradient(180deg, #FAF4EA 0%, #F3E8D8 55%, #F7F0E4 100%)',
            ].join(', '),
            backgroundSize:
              '32px 32px, 32px 32px, 160px 160px, 160px 160px, 100% 100%, 100% 100%, 100% 100%, 100% 100%',
          }}
        />

        <TapEasterOverlay />
        <SwipeTrailOverlay />

        <div className="relative z-10 flex min-h-screen flex-col text-[#231710] print:hidden">
          <Header
            currentRoute={route}
            onNavigate={navigateTo}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onStartExplore={handleStartExplore}
          />

          <main className="relative flex-1 overflow-x-clip">
            {/* Stationary Homepage Gradient + Grid Background (never animates or falls in with page content) */}
            {route.view === 'home' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                  backgroundImage: [
                    'linear-gradient(to right, rgba(244, 180, 0, 0.06) 1px, transparent 1px)',
                    'linear-gradient(to bottom, rgba(244, 180, 0, 0.06) 1px, transparent 1px)',
                    'linear-gradient(to right, rgba(92, 58, 33, 0.055) 1px, transparent 1px)',
                    'linear-gradient(to bottom, rgba(92, 58, 33, 0.055) 1px, transparent 1px)',
                    'radial-gradient(960px 480px at 50% 80px, rgba(244, 180, 0, 0.18), transparent 68%)',
                    'linear-gradient(180deg, #25170E 0px, #3B2314 320px, #583720 600px, #7B4E2D 760px, #DFCBB0 940px, #F5EDE0 1120px, #F5EDE0 100%)',
                  ].join(', '),
                  backgroundSize:
                    '32px 32px, 32px 32px, 160px 160px, 160px 160px, 100% 100%, 100% 100%',
                }}
              />
            )}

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

          <Suspense fallback={null}>
          <QuickFinderModal
            isOpen={quickSearchOpen}
            onClose={() => setQuickSearchOpen(false)}
            onNavigate={navigateTo}
          />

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

          <CommutePlannerModal
            isOpen={commuteOpen}
            initialInstitutionId={commuteInstitutionId}
            initialBranchId={commuteBranchId}
            selectedPresetId={prefs.originPresetId}
            customOrigin={prefs.customOrigin}
            onChangeOrigin={handleChangeOrigin}
            onClose={() => setCommuteOpen(false)}
          />

          <AdmissionGuideModal
            isOpen={admissionGuideOpen}
            defaultTrack={admissionContext.trackId ?? prefs.studentTrack}
            defaultProgramName={admissionContext.programName}
            defaultSchoolName={admissionContext.schoolName}
            onClose={() => setAdmissionGuideOpen(false)}
          />

          <TutorialModal
            isOpen={tutorialOpen}
            onClose={() => setTutorialOpen(false)}
            onNavigate={navigateTo}
          />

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
        </div>
      </MotionConfig>
    </LanguageProvider>
  );
}
