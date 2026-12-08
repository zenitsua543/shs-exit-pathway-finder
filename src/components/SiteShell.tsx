'use client';

import {
  Component,
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'motion/react';
import { Bookmark } from 'lucide-react';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import type { AppRoute, CollegeProgram, StrandId } from '../types/directory';
import {
  buildRoutePath,
  getProgramById,
  parseRouteHash,
  parseRoutePath,
} from '../utils/directory';
import { toggleSavedProgramId } from '../utils/features';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import {
  DOCK_VARIANTS,
  PAGE_BLUR_EASE,
  PAGE_BLUR_ENTER,
  PAGE_BLUR_REDUCED,
  PRESS,
  SPRING,
} from '../utils/motion';
import { getPageTitle, recordRecentlyViewed } from '../utils/pageMeta';
import {
  loadAdmissionGuideModal,
  loadPrintableFamilySummary,
  loadQrPosterModal,
  loadQrPosterSheet,
  loadQuickFinderModal,
  loadShortlistModal,
  preloadRouteView,
  scheduleBottomTabPreload,
} from '../utils/routePreload';
import { showToast } from '../utils/toast';
import { BottomNavBar } from './BottomNavBar';
import { CommutePlannerModal } from './CommutePlannerModal';
import { EditorialWarmBackdrop } from './EditorialWarmBackdrop';
import { Footer } from './Footer';
import { Header } from './Header';
import { RouteLoadingSkeleton } from './RouteLoadingSkeleton';
import {
  GlobalToastBanner,
  OfflineNoticePill,
  ScrollProgressAndBackToTop,
} from './SiteUtilities';
import { StellarBackdrop } from './StellarBackdrop';
import { TapEasterOverlay } from './TapEasterOverlay';
import { TutorialModal } from './TutorialModal';

const AdmissionGuideModal = lazyWithRetry(loadAdmissionGuideModal);
const PrintableFamilySummary = lazyWithRetry(loadPrintableFamilySummary);
const QrPosterModal = lazyWithRetry(loadQrPosterModal);
const QrPosterSheet = lazyWithRetry(loadQrPosterSheet);
const QuickFinderModal = lazyWithRetry(loadQuickFinderModal);
const ShortlistModal = lazyWithRetry(loadShortlistModal);

const SAVED_STORAGE_KEY = 'shs_exit_mmdbcsi_saved_programs';
const PREFS_STORAGE_KEY = 'shs_exit_mmdbcsi_student_prefs';

export interface StudentPrefs {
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

export interface AppShellContextValue {
  currentRoute: AppRoute;
  savedProgramIds: string[];
  prefs: StudentPrefs;
  navigateTo: (route: AppRoute) => void;
  navigateByHash: (rawHash: string) => void;
  toggleSaved: (programId: string) => void;
  openQuickSearch: () => void;
  openShortlist: () => void;
  openTutorial: () => void;
  openQrPoster: () => void;
  openCommute: (institutionId?: string, branchId?: string) => void;
  openAdmissionGuide: (opts?: {
    trackId?: StrandId;
    programName?: string;
    schoolName?: string;
  }) => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShell(): AppShellContextValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error('useAppShell must be used inside SiteShell');
  }
  return ctx;
}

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

function SearchParamsSync({
  onSearchChange,
}: {
  onSearchChange: (search: string) => void;
}) {
  const searchParams = useSearchParams();
  const serialized = searchParams.toString();

  useEffect(() => {
    onSearchChange(serialized ? `?${serialized}` : '');
  }, [serialized, onSearchChange]);

  return null;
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

function scrollToTopInstant() {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function TopDownBlurSweep() {
  const [done, setDone] = useState(false);
  if (done) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ y: '-12%', opacity: 0.96 }}
      animate={{ y: '108%', opacity: 0 }}
      transition={{
        y: { duration: 0.36, ease: PAGE_BLUR_EASE },
        opacity: { duration: 0.34, ease: 'easeOut' },
      }}
      onAnimationComplete={() => setDone(true)}
      className="pointer-events-none fixed inset-0 z-20 will-change-transform"
      style={{
        backdropFilter: 'blur(7px)',
        WebkitBackdropFilter: 'blur(7px)',
        maskImage:
          'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.68) 30%, #000 66%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.68) 30%, #000 66%)',
      }}
    />
  );
}

function AnimatedPageStage({
  stageKey,
  children,
}: {
  stageKey: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const initialKeyRef = useRef(stageKey);
  const hasNavigatedRef = useRef(false);
  const shouldAnimate =
    hasNavigatedRef.current || initialKeyRef.current !== stageKey;

  useEffect(() => {
    if (initialKeyRef.current !== stageKey) {
      hasNavigatedRef.current = true;
    }
  }, [stageKey]);

  const preset = reduceMotion ? PAGE_BLUR_REDUCED : PAGE_BLUR_ENTER;

  return (
    <motion.div
      key={stageKey}
      initial={shouldAnimate ? preset.initial : false}
      animate={preset.animate}
      transition={preset.transition}
      className="relative z-10"
    >
      {shouldAnimate && !reduceMotion && (
        <TopDownBlurSweep key={`sweep:${stageKey}`} />
      )}
      <ChunkErrorBoundary>
        <Suspense fallback={<RouteLoadingSkeleton />}>{children}</Suspense>
      </ChunkErrorBoundary>
    </motion.div>
  );
}

function SiteShellInner({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [searchString, setSearchString] = useState('');

  const [savedProgramIds, setSavedProgramIds] = useState<string[]>([]);
  const [prefs, setPrefs] = useState<StudentPrefs>(DEFAULT_PREFS);
  const storageHydratedRef = useRef(false);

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

  const quickSearchMounted = useHasOpened(quickSearchOpen);
  const shortlistMounted = useHasOpened(shortlistOpen);
  const commuteMounted = useHasOpened(commuteOpen);
  const admissionMounted = useHasOpened(admissionGuideOpen);
  const tutorialMounted = useHasOpened(tutorialOpen);
  const qrPosterMounted = useHasOpened(
    qrPosterOpen || printMode === 'qr-poster',
  );

  useEffect(() => {
    setSavedProgramIds(getInitialSavedIds());
    setPrefs(getInitialPrefs());
    storageHydratedRef.current = true;
  }, []);

  // Backward compatibility: support legacy QR poster links (#/...) & ?autostart=1
  useEffect(() => {
    const redirectLegacyIfNeeded = () => {
      const hash = window.location.hash;
      if (hash && hash.startsWith('#/')) {
        const parsed = parseRouteHash(hash);
        const target = buildRoutePath(parsed);
        router.replace(target);
        return;
      }
      if (pathname === '/') {
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          router.replace('/tracks');
        }
      }
    };

    redirectLegacyIfNeeded();
    window.addEventListener('hashchange', redirectLegacyIfNeeded);
    return () =>
      window.removeEventListener('hashchange', redirectLegacyIfNeeded);
  }, [pathname, router]);

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintMode('family-summary');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  useEffect(() => {
    if (!storageHydratedRef.current) return;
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
    if (!storageHydratedRef.current) return;
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [prefs]);

  useEffect(() => scheduleBottomTabPreload(), []);

  useEffect(() => {
    const routesToPrefetch = [
      '/',
      '/tracks',
      '/strands',
      '/universities',
      '/tesda',
      '/work-business',
      '/about',
    ];
    const timer = window.setTimeout(() => {
      for (const href of routesToPrefetch) {
        router.prefetch(href);
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [router]);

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

  const currentRoute = useMemo(
    () => parseRoutePath(pathname, searchString),
    [pathname, searchString],
  );

  const stageKey = useMemo(() => {
    if (currentRoute.view === 'universities') {
      if (
        currentRoute.tab === 'school-detail' &&
        currentRoute.institutionId
      ) {
        return `universities:detail:${currentRoute.institutionId}:${currentRoute.branchId ?? ''}`;
      }
      return 'universities:directory';
    }
    if (currentRoute.view === 'work-business') {
      return `work-business:${currentRoute.exitType ?? 'all'}`;
    }
    return pathname;
  }, [currentRoute, pathname]);

  const prevStageKeyRef = useRef(stageKey);
  useLayoutEffect(() => {
    if (prevStageKeyRef.current !== stageKey) {
      prevStageKeyRef.current = stageKey;
      scrollToTopInstant();
    }
  }, [stageKey]);

  const navigateTo = useCallback(
    (nextRoute: AppRoute) => {
      preloadRouteView(nextRoute.view);
      const nextUrl = buildRoutePath(nextRoute);
      const currentFullUrl = `${pathname}${searchString}`;

      if (currentFullUrl !== nextUrl) {
        scrollToTopInstant();
        router.push(nextUrl, { scroll: false });
      }
    },
    [pathname, router, searchString],
  );

  const navigateByHash = useCallback(
    (rawHash: string) => {
      const parsed = parseRouteHash(rawHash);
      navigateTo(parsed);
    },
    [navigateTo],
  );

  const toggleSaved = useCallback(
    (programId: string) => {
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
    },
    [savedProgramIds],
  );

  const openCommute = useCallback((institutionId = 'bpsu', branchId = '') => {
    setCommuteInstitutionId(institutionId);
    setCommuteBranchId(branchId);
    setCommuteOpen(true);
  }, []);

  const openAdmissionGuide = useCallback(
    (opts?: {
      trackId?: StrandId;
      programName?: string;
      schoolName?: string;
    }) => {
      setAdmissionContext(opts ?? {});
      setAdmissionGuideOpen(true);
    },
    [],
  );

  const handlePrintQrPoster = () => {
    setPrintMode('qr-poster');
    window.setTimeout(() => {
      window.print();
    }, 120);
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

  const savedPrograms = useMemo(
    () =>
      savedProgramIds
        .map((id) => getProgramById(id))
        .filter((p): p is CollegeProgram => Boolean(p)),
    [savedProgramIds],
  );

  const contextValue = useMemo<AppShellContextValue>(
    () => ({
      currentRoute,
      savedProgramIds,
      prefs,
      navigateTo,
      navigateByHash,
      toggleSaved,
      openQuickSearch: () => setQuickSearchOpen(true),
      openShortlist: () => setShortlistOpen(true),
      openTutorial: () => setTutorialOpen(true),
      openQrPoster: () => setQrPosterOpen(true),
      openCommute,
      openAdmissionGuide,
    }),
    [
      currentRoute,
      navigateByHash,
      navigateTo,
      openAdmissionGuide,
      openCommute,
      prefs,
      savedProgramIds,
      toggleSaved,
    ],
  );

  return (
    <AppShellContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <SearchParamsSync onSearchChange={setSearchString} />
      </Suspense>
      <RouteMetaSync route={currentRoute} />

      <MotionConfig
        reducedMotion="user"
        transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.9 }}
      >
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
            currentRoute={currentRoute}
            onNavigate={navigateTo}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onStartExplore={() => navigateTo({ view: 'tracks' })}
          />

          <OfflineNoticePill />

          <main id="main-content" className="relative flex-1 overflow-x-clip">
            {currentRoute.view === 'home' && <StellarBackdrop />}
            <AnimatedPageStage stageKey={stageKey}>{children}</AnimatedPageStage>
          </main>

          <Footer onNavigate={navigateTo} bottomBarVisible />

          <BottomNavBar
            currentRoute={currentRoute}
            onNavigate={navigateTo}
            onOpenCommute={() => openCommute('bpsu')}
          />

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
                  currentRoute.view === 'home' ? 'hidden lg:block' : ''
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
                  onOpenCommute={openCommute}
                  onClose={() => setShortlistOpen(false)}
                  onRemove={toggleSaved}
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
    </AppShellContext.Provider>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <SiteShellInner>{children}</SiteShellInner>
    </LanguageProvider>
  );
}
