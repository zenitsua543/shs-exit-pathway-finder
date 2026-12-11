import type { AppRoute } from '../types/directory';

export const loadAboutProjectPage = () =>
  import('../components/AboutProjectPage').then((m) => ({
    default: m.AboutProjectPage,
  }));
export const loadAdmissionGuideModal = () =>
  import('../components/AdmissionGuideModal').then((m) => ({
    default: m.AdmissionGuideModal,
  }));
export const loadCommutePlannerModal = () =>
  import('../components/CommutePlannerModal').then((m) => ({
    default: m.CommutePlannerModal,
  }));
export const loadClusterDirectoryPage = () =>
  import('../components/ClusterDirectoryPage').then((m) => ({
    default: m.ClusterDirectoryPage,
  }));
export const loadProgramDetailPage = () =>
  import('../components/ProgramDetailPage').then((m) => ({
    default: m.ProgramDetailPage,
  }));
export const loadProgramDirectoryPage = () =>
  import('../components/ProgramDirectoryPage').then((m) => ({
    default: m.ProgramDirectoryPage,
  }));
export const loadQuickFinderModal = () =>
  import('../components/QuickFinderModal').then((m) => ({
    default: m.QuickFinderModal,
  }));
export const loadShortlistModal = () =>
  import('../components/ShortlistModal').then((m) => ({
    default: m.ShortlistModal,
  }));
export const loadTrackSelectionPage = () =>
  import('../components/TrackSelectionPage').then((m) => ({
    default: m.TrackSelectionPage,
  }));
export const loadStrandSelectionPage = () =>
  import('../components/StrandSelectionPage').then((m) => ({
    default: m.StrandSelectionPage,
  }));
export const loadTesdaDirectoryPage = () =>
  import('../components/TesdaDirectoryPage').then((m) => ({
    default: m.TesdaDirectoryPage,
  }));
export const loadTutorialModal = () =>
  import('../components/TutorialModal').then((m) => ({
    default: m.TutorialModal,
  }));
export const loadUniversityDirectoryPage = () =>
  import('../components/UniversityDirectoryPage').then((m) => ({
    default: m.UniversityDirectoryPage,
  }));
export const loadWorkBusinessDirectoryPage = () =>
  import('../components/WorkBusinessDirectoryPage').then((m) => ({
    default: m.WorkBusinessDirectoryPage,
  }));
export const loadQrPosterModal = () =>
  import('../components/QrPosterModal').then((m) => ({
    default: m.QrPosterModal,
  }));
export const loadQrPosterSheet = () =>
  import('../components/QrPosterModal').then((m) => ({
    default: m.QrPosterSheet,
  }));
export const loadPrintableFamilySummary = () =>
  import('../components/PrintableFamilySummary').then((m) => ({
    default: m.PrintableFamilySummary,
  }));
export const loadFeedbackRemote = () => import('./feedbackRemote');

export type PreloadTarget =
  | AppRoute['view']
  | 'commute-modal'
  | 'search-modal'
  | 'shortlist-modal'
  | 'tutorial-modal'
  | 'admission-modal'
  | 'qr-poster-modal'
  | 'menu-routes'
  | 'all';

const startedPreloads = new Set<string>();

function runOnce(key: string, loader: () => Promise<unknown>): void {
  if (startedPreloads.has(key)) return;
  startedPreloads.add(key);
  void loader().catch(() => {
    startedPreloads.delete(key);
  });
}

export interface NetworkConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function shouldSkipBackgroundPreload(
  connection: NetworkConnectionLike | undefined = typeof navigator !== 'undefined'
    ? (navigator as Navigator & { connection?: NetworkConnectionLike }).connection
    : undefined,
): boolean {
  if (!connection) return false;
  if (connection.saveData) return true;
  return (
    connection.effectiveType === 'slow-2g' ||
    connection.effectiveType === '2g'
  );
}

export function preloadWaveOne(): void {
  runOnce('tracks', loadTrackSelectionPage);
  runOnce('strands', loadStrandSelectionPage);
  runOnce('about', loadAboutProjectPage);
}

export function preloadWaveTwo(): void {
  runOnce('universities', loadUniversityDirectoryPage);
  runOnce('tesda', loadTesdaDirectoryPage);
  runOnce('work-business', loadWorkBusinessDirectoryPage);
  runOnce('cluster-programs', loadClusterDirectoryPage);
  runOnce('strand-programs', loadProgramDirectoryPage);
  runOnce('program-detail', loadProgramDetailPage);
}

export function preloadRouteView(target: PreloadTarget): void {
  switch (target) {
    case 'home':
      return;
    case 'tracks':
      runOnce('tracks', loadTrackSelectionPage);
      runOnce('cluster-programs', loadClusterDirectoryPage);
      runOnce('strands', loadStrandSelectionPage);
      return;
    case 'cluster-programs':
      runOnce('cluster-programs', loadClusterDirectoryPage);
      runOnce('program-detail', loadProgramDetailPage);
      return;
    case 'strands':
      runOnce('strands', loadStrandSelectionPage);
      runOnce('strand-programs', loadProgramDirectoryPage);
      return;
    case 'strand-programs':
      runOnce('strand-programs', loadProgramDirectoryPage);
      runOnce('program-detail', loadProgramDetailPage);
      return;
    case 'program-detail':
      runOnce('program-detail', loadProgramDetailPage);
      return;
    case 'universities':
      runOnce('universities', loadUniversityDirectoryPage);
      return;
    case 'tesda':
      runOnce('tesda', loadTesdaDirectoryPage);
      return;
    case 'work-business':
      runOnce('work-business', loadWorkBusinessDirectoryPage);
      return;
    case 'about':
      runOnce('about', loadAboutProjectPage);
      return;
    case 'commute-modal':
      runOnce('commute-modal', loadCommutePlannerModal);
      return;
    case 'search-modal':
      runOnce('search-modal', loadQuickFinderModal);
      return;
    case 'shortlist-modal':
      runOnce('shortlist-modal', loadShortlistModal);
      return;
    case 'tutorial-modal':
      runOnce('tutorial-modal', loadTutorialModal);
      return;
    case 'admission-modal':
      runOnce('admission-modal', loadAdmissionGuideModal);
      return;
    case 'qr-poster-modal':
      runOnce('qr-poster-modal', loadQrPosterModal);
      return;
    case 'menu-routes':
      runOnce('tesda', loadTesdaDirectoryPage);
      runOnce('work-business', loadWorkBusinessDirectoryPage);
      runOnce('about', loadAboutProjectPage);
      return;
    case 'all':
      preloadWaveOne();
      preloadWaveTwo();
      return;
  }
}

export function preloadBottomTabRoutes(): void {
  if (shouldSkipBackgroundPreload()) return;
  preloadWaveOne();
}

export function scheduleBottomTabPreload(): () => void {
  if (typeof window === 'undefined' || shouldSkipBackgroundPreload()) {
    return () => {};
  }

  const win = window as Window & {
    requestIdleCallback?: (
      cb: () => void,
      opts?: { timeout: number },
    ) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  let cancelled = false;
  let idleIdOne: number | undefined;
  let idleIdTwo: number | undefined;
  let timerOne: number | undefined;
  let timerTwo: number | undefined;

  const scheduleWaveTwo = () => {
    if (cancelled || shouldSkipBackgroundPreload()) return;
    if (typeof win.requestIdleCallback === 'function') {
      idleIdTwo = win.requestIdleCallback(
        () => {
          if (!cancelled && !shouldSkipBackgroundPreload()) preloadWaveTwo();
        },
        { timeout: 2200 },
      );
    } else {
      timerTwo = window.setTimeout(() => {
        if (!cancelled && !shouldSkipBackgroundPreload()) preloadWaveTwo();
      }, 900);
    }
  };

  if (typeof win.requestIdleCallback === 'function') {
    idleIdOne = win.requestIdleCallback(
      () => {
        if (!cancelled && !shouldSkipBackgroundPreload()) {
          preloadWaveOne();
          scheduleWaveTwo();
        }
      },
      { timeout: 1200 },
    );
  } else {
    timerOne = window.setTimeout(() => {
      if (!cancelled && !shouldSkipBackgroundPreload()) {
        preloadWaveOne();
        scheduleWaveTwo();
      }
    }, 450);
  }

  return () => {
    cancelled = true;
    if (idleIdOne !== undefined) win.cancelIdleCallback?.(idleIdOne);
    if (idleIdTwo !== undefined) win.cancelIdleCallback?.(idleIdTwo);
    if (timerOne !== undefined) window.clearTimeout(timerOne);
    if (timerTwo !== undefined) window.clearTimeout(timerTwo);
  };
}
