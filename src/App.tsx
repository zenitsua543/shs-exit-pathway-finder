import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'motion/react';
import { Bookmark } from 'lucide-react';
import { LANDING_SUMMARY_COUNTS } from './data/projectInfo';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import type { AppRoute, CollegeProgram, StrandId } from './types/directory';
import {
  buildRoutePath,
  parseRouteHash,
  parseRoutePath,
} from './utils/routes';
import { toggleSavedProgramId } from './utils/lightHelpers';
import { lazyWithRetry } from './utils/lazyWithRetry';
import {
  DOCK_VARIANTS,
  PAGE_BLUR_ENTER,
  PAGE_BLUR_REDUCED,
  SPRING,
} from './utils/motion';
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
import { acquireBodyScrollLock } from './utils/scrollLock';
import { useMobileKeyboardOpen } from './utils/useMobileKeyboardOpen';
import { showToast } from './utils/toast';
import {
  computePointerLightCoords,
  evaluateOpticalGlassCapability,
  readBrowserOpticalEnvironment,
  type OpticalGlassTier,
} from './utils/liquidGlass';
import { BottomNavBar } from './components/BottomNavBar';
import { EditorialWarmBackdrop } from './components/EditorialWarmBackdrop';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { RouteLoadingSkeleton } from './components/RouteLoadingSkeleton';
import {
  GlobalToastBanner,
  OfflineNoticePill,
  ScrollProgressAndBackToTop,
} from './components/SiteUtilities';
import { StellarBackdrop } from './components/StellarBackdrop';

const TapEasterOverlay = lazyWithRetry(() =>
  import('./components/TapEasterOverlay').then((m) => ({
    default: m.TapEasterOverlay,
  })),
);

const TrackSelectionPage = lazyWithRetry(loadTrackSelectionPage);
const ClusterDirectoryPage = lazyWithRetry(loadClusterDirectoryPage);
const StrandSelectionPage = lazyWithRetry(loadStrandSelectionPage);
const ProgramDirectoryPage = lazyWithRetry(loadProgramDirectoryPage);
const ProgramDetailPage = lazyWithRetry(loadProgramDetailPage);
const UniversityDirectoryPage = lazyWithRetry(loadUniversityDirectoryPage);
const TesdaDirectoryPage = lazyWithRetry(loadTesdaDirectoryPage);
const WorkBusinessDirectoryPage = lazyWithRetry(loadWorkBusinessDirectoryPage);
const AboutProjectPage = lazyWithRetry(loadAboutProjectPage);

const QuickFinderModal = lazyWithRetry(loadQuickFinderModal);
const ShortlistModal = lazyWithRetry(loadShortlistModal);
const CommutePlannerModal = lazyWithRetry(loadCommutePlannerModal);
const AdmissionGuideModal = lazyWithRetry(loadAdmissionGuideModal);
const TutorialModal = lazyWithRetry(loadTutorialModal);
const QrPosterModal = lazyWithRetry(loadQrPosterModal);
const QrPosterSheet = lazyWithRetry(loadQrPosterSheet);
const PrintableFamilySummary = lazyWithRetry(loadPrintableFamilySummary);

const SAVED_STORAGE_KEY = 'shs_exit_mmdbcsi_saved_programs';
const PREFS_STORAGE_KEY = 'shs_exit_mmdbcsi_student_prefs';

const {
  courseProfileCount: COURSE_PROFILE_COUNT,
  tesdaQualificationCount: TESDA_QUALIFICATION_COUNT,
  careerPathCount: CAREER_PATH_COUNT,
} = LANDING_SUMMARY_COUNTS;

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
            className="ios26-btn-gold mt-4 inline-flex min-h-[46px] items-center justify-center rounded-full px-5 py-2.5 text-xs font-bold text-[#3B2312] cursor-pointer"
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

function resolveInitialLocation(): { pathname: string; search: string } {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    const parsed = parseRouteHash(hash);
    const target = buildRoutePath(parsed);
    const qIdx = target.indexOf('?');
    return {
      pathname: qIdx !== -1 ? target.slice(0, qIdx) : target,
      search: qIdx !== -1 ? target.slice(qIdx) : '',
    };
  }
  const pathname = window.location.pathname || '/';
  const search = window.location.search || '';
  if (pathname === '/') {
    const params = new URLSearchParams(search);
    if (params.get('autostart') === '1') {
      return { pathname: '/tracks', search: '' };
    }
  }
  return { pathname, search };
}

function scrollToTopInstant() {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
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
      className="relative z-10 will-change-[transform,opacity]"
    >
      <ChunkErrorBoundary>
        <Suspense fallback={<RouteLoadingSkeleton />}>{children}</Suspense>
      </ChunkErrorBoundary>
    </motion.div>
  );
}

function AppShell() {
  const { lang } = useLanguage();
  const [locationState, setLocationState] = useState(resolveInitialLocation);

  const [savedProgramIds, setSavedProgramIds] = useState<string[]>(
    getInitialSavedIds,
  );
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

  const keyboardOpen = useMobileKeyboardOpen();
  const anyModalOpen =
    quickSearchOpen ||
    shortlistOpen ||
    commuteOpen ||
    admissionGuideOpen ||
    tutorialOpen ||
    qrPosterOpen;

  const [opticalTier, setOpticalTier] = useState<OpticalGlassTier>('css-fallback');
  const [tapOverlayMounted, setTapOverlayMounted] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const armTapOverlay = () => setTapOverlayMounted(true);
    window.addEventListener('pointerdown', armTapOverlay, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', armTapOverlay);
    };
  }, []);

  useEffect(() => {
    if (!anyModalOpen) return;
    return acquireBodyScrollLock();
  }, [anyModalOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;

    const syncOpticalClasses = () => {
      const capability = evaluateOpticalGlassCapability(
        readBrowserOpticalEnvironment(),
      );
      const isNarrowOrTouch =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

      const effectiveClasses = isNarrowOrTouch ? [] : capability.classesToApply;
      setOpticalTier(isNarrowOrTouch ? 'css-fallback' : capability.tier);

      const root = document.documentElement;
      root.classList.toggle(
        'has-svg-backdrop-refract',
        effectiveClasses.includes('has-svg-backdrop-refract'),
      );
      root.classList.toggle(
        'has-svg-prism-refract',
        effectiveClasses.includes('has-svg-prism-refract'),
      );
    };

    syncOpticalClasses();

    const mediaQueries = [
      '(prefers-reduced-motion: reduce)',
      '(prefers-reduced-transparency: reduce)',
      '(prefers-contrast: more)',
      '(max-width: 768px)',
    ]
      .filter(() => typeof window.matchMedia === 'function')
      .map((query) => window.matchMedia(query));

    for (const mq of mediaQueries) {
      mq.addEventListener?.('change', syncOpticalClasses);
    }

    let cleanupPointer = () => {};
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      const GLASS_BTN_SELECTOR =
        '.ios-glass-btn-gold, .ios-glass-btn-clear, .ios26-btn-gold, .ios26-btn-clear-dark, .ios26-btn-light, .ios26-btn-stone, .ios26-btn-amber-soft, .ios26-btn-dark, .ios26-btn-blue, .ios26-btn-bronze';
      let activeEl: HTMLElement | null = null;
      let cachedRect: DOMRect | null = null;
      let moveRafId = 0;
      let pendingX = 0;
      let pendingY = 0;

      const clearActive = () => {
        if (moveRafId !== 0) {
          window.cancelAnimationFrame(moveRafId);
          moveRafId = 0;
        }
        if (activeEl) {
          activeEl.style.removeProperty('--lg-x');
          activeEl.style.removeProperty('--lg-y');
          activeEl = null;
          cachedRect = null;
        }
      };

      const onPointerOver = (event: PointerEvent) => {
        const target = event.target instanceof Element ? event.target : null;
        const nextEl = target?.closest<HTMLElement>(GLASS_BTN_SELECTOR) ?? null;
        if (nextEl === activeEl) return;
        clearActive();
        if (nextEl) {
          activeEl = nextEl;
          cachedRect = nextEl.getBoundingClientRect();
        }
      };

      const onPointerMove = (event: PointerEvent) => {
        if (!activeEl || !cachedRect) return;
        pendingX = event.clientX;
        pendingY = event.clientY;
        if (moveRafId !== 0) return;
        moveRafId = window.requestAnimationFrame(() => {
          moveRafId = 0;
          if (!activeEl || !cachedRect) return;
          const { xPct, yPct } = computePointerLightCoords(
            pendingX,
            pendingY,
            cachedRect,
          );
          activeEl.style.setProperty('--lg-x', `${xPct}%`);
          activeEl.style.setProperty('--lg-y', `${yPct}%`);
        });
      };

      const onPointerOut = (event: PointerEvent) => {
        if (!activeEl) return;
        const related = event.relatedTarget as Node | null;
        if (!related || !activeEl.contains(related)) {
          clearActive();
        }
      };

      document.addEventListener('pointerover', onPointerOver, { passive: true });
      document.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerout', onPointerOut, { passive: true });

      cleanupPointer = () => {
        clearActive();
        document.removeEventListener('pointerover', onPointerOver);
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerout', onPointerOut);
      };
    }

    return () => {
      for (const mq of mediaQueries) {
        mq.removeEventListener?.('change', syncOpticalClasses);
      }
      cleanupPointer();
    };
  }, []);

  const quickSearchMounted = useHasOpened(quickSearchOpen);
  const shortlistMounted = useHasOpened(shortlistOpen);
  const commuteMounted = useHasOpened(commuteOpen);
  const admissionMounted = useHasOpened(admissionGuideOpen);
  const tutorialMounted = useHasOpened(tutorialOpen);
  const qrPosterMounted = useHasOpened(
    qrPosterOpen || printMode === 'qr-poster',
  );

  // Sync browser URL on initial legacy hash/autostart + handle popstate & hashchange
  useEffect(() => {
    const normalizeLegacyOrSync = () => {
      const hash = window.location.hash;
      if (hash && hash.startsWith('#/')) {
        const parsed = parseRouteHash(hash);
        const target = buildRoutePath(parsed);
        const qIdx = target.indexOf('?');
        const nextPathname = qIdx !== -1 ? target.slice(0, qIdx) : target;
        const nextSearch = qIdx !== -1 ? target.slice(qIdx) : '';
        window.history.replaceState(null, '', target);
        setLocationState({ pathname: nextPathname, search: nextSearch });
        return;
      }
      const pathname = window.location.pathname || '/';
      const search = window.location.search || '';
      if (pathname === '/') {
        const params = new URLSearchParams(search);
        if (params.get('autostart') === '1') {
          window.history.replaceState(null, '', '/tracks');
          setLocationState({ pathname: '/tracks', search: '' });
          return;
        }
      }
      setLocationState({ pathname, search });
    };

    normalizeLegacyOrSync();
    window.addEventListener('popstate', normalizeLegacyOrSync);
    window.addEventListener('hashchange', normalizeLegacyOrSync);
    return () => {
      window.removeEventListener('popstate', normalizeLegacyOrSync);
      window.removeEventListener('hashchange', normalizeLegacyOrSync);
    };
  }, []);

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintMode('family-summary');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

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

  const currentRoute = useMemo(
    () => parseRoutePath(locationState.pathname, locationState.search),
    [locationState.pathname, locationState.search],
  );

  useEffect(() => {
    if (currentRoute.view === 'home') {
      document.title = 'SHS Exit — College Pathways & University Directory | MMDBCSI';
      return;
    }
    let cancelled = false;
    void import('./utils/pageMeta').then(({ getPageTitle, recordRecentlyViewed }) => {
      if (cancelled) return;
      document.title = getPageTitle(currentRoute, lang);
      recordRecentlyViewed(currentRoute);
    });
    return () => {
      cancelled = true;
    };
  }, [currentRoute, lang]);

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
    return locationState.pathname;
  }, [currentRoute, locationState.pathname]);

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
      const currentFullUrl = `${locationState.pathname}${locationState.search}`;

      if (currentFullUrl !== nextUrl) {
        scrollToTopInstant();
        window.history.pushState(null, '', nextUrl);
        const qIdx = nextUrl.indexOf('?');
        setLocationState({
          pathname: qIdx !== -1 ? nextUrl.slice(0, qIdx) : nextUrl,
          search: qIdx !== -1 ? nextUrl.slice(qIdx) : '',
        });
      }
    },
    [locationState.pathname, locationState.search],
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
      setSavedProgramIds((prev) => toggleSavedProgramId(prev, programId));
      void import('./utils/directory')
        .then(({ getProgramById }) => {
          const program = getProgramById(programId);
          if (program) {
            showToast(
              wasSaved
                ? `Removed ${program.name} from Shortlist`
                : `Saved ${program.name} to Shortlist`,
            );
          } else {
            showToast(wasSaved ? 'Removed from Shortlist' : 'Saved to Shortlist');
          }
        })
        .catch(() => {
          showToast(wasSaved ? 'Removed from Shortlist' : 'Saved to Shortlist');
        });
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

  const [savedPrograms, setSavedPrograms] = useState<CollegeProgram[]>([]);
  useEffect(() => {
    if (savedProgramIds.length === 0) {
      setSavedPrograms([]);
      return;
    }
    let cancelled = false;
    void import('./utils/directory').then(({ getProgramById }) => {
      if (cancelled) return;
      setSavedPrograms(
        savedProgramIds
          .map((id) => getProgramById(id))
          .filter((p): p is CollegeProgram => Boolean(p)),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [savedProgramIds]);

  const renderRouteView = () => {
    switch (currentRoute.view) {
      case 'home':
        return (
          <HomePage
            courseProfileCount={COURSE_PROFILE_COUNT}
            tesdaQualificationCount={TESDA_QUALIFICATION_COUNT}
            careerPathCount={CAREER_PATH_COUNT}
            onStartExplore={() => navigateTo({ view: 'tracks' })}
            onOpenPreviousPathways={() => navigateTo({ view: 'strands' })}
            onOpenTutorial={() => setTutorialOpen(true)}
            onOpenCommute={() => openCommute('bpsu')}
            onOpenShortlist={() => setShortlistOpen(true)}
            onOpenQrPoster={() => setQrPosterOpen(true)}
            onOpenAbout={() => navigateTo({ view: 'about' })}
            onNavigate={navigateTo}
            onNavigateHash={navigateByHash}
            savedCount={savedProgramIds.length}
          />
        );
      case 'tracks':
        return (
          <TrackSelectionPage
            onNavigate={navigateTo}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onOpenTutorial={() => setTutorialOpen(true)}
          />
        );
      case 'cluster-programs':
        return (
          <ClusterDirectoryPage
            clusterId={currentRoute.clusterId}
            savedProgramIds={savedProgramIds}
            onToggleSaved={toggleSaved}
            onNavigate={navigateTo}
            onOpenCommute={openCommute}
          />
        );
      case 'strands':
        return (
          <StrandSelectionPage
            onNavigate={navigateTo}
            onOpenQuickSearch={() => setQuickSearchOpen(true)}
            onOpenTutorial={() => setTutorialOpen(true)}
          />
        );
      case 'strand-programs':
        return (
          <ProgramDirectoryPage
            strandId={currentRoute.strandId}
            savedProgramIds={savedProgramIds}
            onToggleSaved={toggleSaved}
            onNavigate={navigateTo}
          />
        );
      case 'program-detail':
        return (
          <ProgramDetailPage
            programId={currentRoute.programId}
            isSaved={savedProgramIds.includes(currentRoute.programId)}
            onToggleSaved={() => toggleSaved(currentRoute.programId)}
            onNavigate={navigateTo}
            onOpenCommute={openCommute}
            onOpenAdmissionGuide={openAdmissionGuide}
          />
        );
      case 'universities':
        return (
          <UniversityDirectoryPage
            initialProgramId={currentRoute.programId}
            initialStrandId={currentRoute.strandId}
            initialInstitutionId={currentRoute.institutionId}
            initialBranchId={currentRoute.branchId}
            initialTab={currentRoute.tab}
            selectedPresetId={prefs.originPresetId}
            customOrigin={prefs.customOrigin}
            onNavigate={navigateTo}
            onOpenCommute={openCommute}
            onOpenAdmissionGuide={openAdmissionGuide}
          />
        );
      case 'tesda':
        return (
          <TesdaDirectoryPage
            initialTrackId={currentRoute.strandId}
            savedProgramIds={savedProgramIds}
            onToggleSaved={toggleSaved}
            onNavigate={navigateTo}
            onOpenCommute={openCommute}
          />
        );
      case 'work-business':
        return (
          <WorkBusinessDirectoryPage
            initialExitType={currentRoute.exitType}
            initialStrandId={currentRoute.strandId}
            savedProgramIds={savedProgramIds}
            onToggleSaved={toggleSaved}
            onNavigate={navigateTo}
            onOpenCommute={openCommute}
          />
        );
      case 'about':
        return (
          <AboutProjectPage
            onNavigate={navigateTo}
            onOpenTutorial={() => setTutorialOpen(true)}
            onOpenQrPoster={() => setQrPosterOpen(true)}
          />
        );
    }
  };

  return (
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
      {(opticalTier === 'refract' || opticalTier === 'prism') && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none fixed h-0 w-0 overflow-hidden print:hidden"
        >
          <defs>
            <filter
              id="ios26-liquid-refract"
              x="-14%"
              y="-14%"
              width="128%"
              height="128%"
              colorInterpolationFilters="sRGB"
            >
              <feMorphology
                in="SourceAlpha"
                operator="erode"
                radius="3.2"
                result="erodedCore"
              />
              <feGaussianBlur
                in="erodedCore"
                stdDeviation="7.5"
                result="bevelAlpha"
              />
              <feGaussianBlur
                in="SourceAlpha"
                stdDeviation="18"
                result="domeAlpha"
              />
              <feComposite
                in="bevelAlpha"
                in2="domeAlpha"
                operator="arithmetic"
                k1="0"
                k2="0.66"
                k3="0.34"
                k4="0"
                result="lensHeight"
              />
              <feColorMatrix
                in="lensHeight"
                type="matrix"
                values="0 0 0 1 0  0 0 0 1 0  0 0 0 0 0  0 0 0 0 1"
                result="heightRG"
              />
              <feConvolveMatrix
                in="heightRG"
                order="3 3"
                kernelMatrix="-1 0 1 -2 0 2 -1 0 1"
                divisor="1"
                bias="0.5"
                preserveAlpha="true"
                result="gradXRaw"
              />
              <feConvolveMatrix
                in="heightRG"
                order="3 3"
                kernelMatrix="-1 -2 -1 0 0 0 1 2 1"
                divisor="1"
                bias="0.5"
                preserveAlpha="true"
                result="gradYRaw"
              />
              <feColorMatrix
                in="gradXRaw"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="gradX"
              />
              <feColorMatrix
                in="gradYRaw"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="gradY"
              />
              <feComposite
                in="gradX"
                in2="gradY"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3="1"
                k4="0"
                result="meniscusMap"
              />
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.008 0.015"
                numOctaves="1"
                seed="11"
                result="rawWave"
              />
              <feGaussianBlur
                in="rawWave"
                stdDeviation="2.5"
                result="softWave"
              />
              <feComposite
                in="meniscusMap"
                in2="softWave"
                operator="arithmetic"
                k1="0"
                k2="0.86"
                k3="0.14"
                k4="0"
                result="lensMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="25"
                xChannelSelector="R"
                yChannelSelector="G"
                result="refracted"
              />
              <feComposite in="refracted" in2="SourceAlpha" operator="in" />
            </filter>

            {opticalTier === 'prism' && (
              <filter
                id="ios26-liquid-refract-prism"
                x="-14%"
                y="-14%"
                width="128%"
                height="128%"
                colorInterpolationFilters="sRGB"
              >
                <feMorphology
                  in="SourceAlpha"
                  operator="erode"
                  radius="3.2"
                  result="erodedCore"
                />
                <feGaussianBlur
                  in="erodedCore"
                  stdDeviation="7.5"
                  result="bevelAlpha"
                />
                <feGaussianBlur
                  in="SourceAlpha"
                  stdDeviation="18"
                  result="domeAlpha"
                />
                <feComposite
                  in="bevelAlpha"
                  in2="domeAlpha"
                  operator="arithmetic"
                  k1="0"
                  k2="0.66"
                  k3="0.34"
                  k4="0"
                  result="lensHeight"
                />
                <feColorMatrix
                  in="lensHeight"
                  type="matrix"
                  values="0 0 0 1 0  0 0 0 1 0  0 0 0 0 0  0 0 0 0 1"
                  result="heightRG"
                />
                <feConvolveMatrix
                  in="heightRG"
                  order="3 3"
                  kernelMatrix="-1 0 1 -2 0 2 -1 0 1"
                  divisor="1"
                  bias="0.5"
                  preserveAlpha="true"
                  result="gradXRaw"
                />
                <feConvolveMatrix
                  in="heightRG"
                  order="3 3"
                  kernelMatrix="-1 -2 -1 0 0 0 1 2 1"
                  divisor="1"
                  bias="0.5"
                  preserveAlpha="true"
                  result="gradYRaw"
                />
                <feColorMatrix
                  in="gradXRaw"
                  type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="gradX"
                />
                <feColorMatrix
                  in="gradYRaw"
                  type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="gradY"
                />
                <feComposite
                  in="gradX"
                  in2="gradY"
                  operator="arithmetic"
                  k1="0"
                  k2="1"
                  k3="1"
                  k4="0"
                  result="meniscusMap"
                />
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.008 0.015"
                  numOctaves="1"
                  seed="11"
                  result="rawWave"
                />
                <feGaussianBlur
                  in="rawWave"
                  stdDeviation="2.5"
                  result="softWave"
                />
                <feComposite
                  in="meniscusMap"
                  in2="softWave"
                  operator="arithmetic"
                  k1="0"
                  k2="0.86"
                  k3="0.14"
                  k4="0"
                  result="lensMap"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="lensMap"
                  scale="30"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="dispR"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="lensMap"
                  scale="26"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="dispG"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="lensMap"
                  scale="22"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="dispB"
                />
                <feColorMatrix
                  in="dispR"
                  type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="chanR"
                />
                <feColorMatrix
                  in="dispG"
                  type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="chanG"
                />
                <feColorMatrix
                  in="dispB"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                  result="chanB"
                />
                <feComposite
                  in="chanR"
                  in2="chanG"
                  operator="arithmetic"
                  k1="0"
                  k2="1"
                  k3="1"
                  k4="0"
                  result="chanRG"
                />
                <feComposite
                  in="chanRG"
                  in2="chanB"
                  operator="arithmetic"
                  k1="0"
                  k2="1"
                  k3="1"
                  k4="0"
                  result="chanRGB"
                />
                <feComposite in="chanRGB" in2="SourceAlpha" operator="in" />
              </filter>
            )}
          </defs>
        </svg>
      )}
      {tapOverlayMounted && (
        <Suspense fallback={null}>
          <TapEasterOverlay />
        </Suspense>
      )}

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
          <AnimatedPageStage stageKey={stageKey}>
            {renderRouteView()}
          </AnimatedPageStage>
        </main>

        <Footer onNavigate={navigateTo} bottomBarVisible />

        <BottomNavBar
          currentRoute={currentRoute}
          onNavigate={navigateTo}
          onOpenCommute={() => openCommute('bpsu')}
          hiddenForKeyboard={keyboardOpen || anyModalOpen}
        />

        <AnimatePresence>
          {savedProgramIds.length > 0 && !anyModalOpen && (
            <div
              className={`fixed right-4 bottom-[88px] lg:bottom-4 z-30 transition-[transform,opacity] duration-150 ${
                currentRoute.view === 'home' ? 'hidden lg:block' : ''
              } ${
                keyboardOpen
                  ? 'max-lg:pointer-events-none max-lg:translate-y-24 max-lg:opacity-0'
                  : ''
              }`}
            >
              <motion.div
                variants={DOCK_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout="position"
                transition={SPRING.sheet}
              >
                <button
                  type="button"
                  onClick={() => setShortlistOpen(true)}
                  className="ios26-btn-gold inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
                >
                  <Bookmark
                    className="h-4 w-4 text-[#4A2E1A]"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    Saved &amp; Compare (
                    <motion.span
                      key={savedProgramIds.length}
                      initial={{ scale: 1.5, color: '#6E491B' }}
                      animate={{ scale: 1, color: '#231710' }}
                      transition={SPRING.tab}
                      className="inline-block"
                    >
                      {savedProgramIds.length}
                    </motion.span>
                    )
                  </span>
                </button>
              </motion.div>
            </div>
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

        <ScrollProgressAndBackToTop hiddenForKeyboard={keyboardOpen || anyModalOpen} />
        <GlobalToastBanner />
      </div>
    </MotionConfig>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

export default App;
