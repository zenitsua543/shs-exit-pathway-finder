'use client';

import type { ClusterId, StrandId } from '../types/directory';
import { AboutProjectPage } from './AboutProjectPage';
import { ClusterDirectoryPage } from './ClusterDirectoryPage';
import { HomePage } from './HomePage';
import { ProgramDetailPage } from './ProgramDetailPage';
import { ProgramDirectoryPage } from './ProgramDirectoryPage';
import { useAppShell } from './SiteShell';
import { StrandSelectionPage } from './StrandSelectionPage';
import { TesdaDirectoryPage } from './TesdaDirectoryPage';
import { TrackSelectionPage } from './TrackSelectionPage';
import { UniversityDirectoryPage } from './UniversityDirectoryPage';
import { WorkBusinessDirectoryPage } from './WorkBusinessDirectoryPage';

export function HomeView({
  courseProfileCount,
  tesdaQualificationCount,
  careerPathCount,
}: {
  courseProfileCount: number;
  tesdaQualificationCount: number;
  careerPathCount: number;
}) {
  const {
    savedProgramIds,
    navigateTo,
    navigateByHash,
    openTutorial,
    openCommute,
    openShortlist,
    openQrPoster,
  } = useAppShell();

  return (
    <HomePage
      courseProfileCount={courseProfileCount}
      tesdaQualificationCount={tesdaQualificationCount}
      careerPathCount={careerPathCount}
      onStartExplore={() => navigateTo({ view: 'tracks' })}
      onOpenPreviousPathways={() => navigateTo({ view: 'strands' })}
      onOpenTutorial={openTutorial}
      onOpenCommute={() => openCommute('bpsu')}
      onOpenShortlist={openShortlist}
      onOpenQrPoster={openQrPoster}
      onOpenAbout={() => navigateTo({ view: 'about' })}
      onNavigate={navigateTo}
      onNavigateHash={navigateByHash}
      savedCount={savedProgramIds.length}
    />
  );
}

export function TracksView() {
  const { navigateTo, openQuickSearch, openTutorial } = useAppShell();
  return (
    <TrackSelectionPage
      onNavigate={navigateTo}
      onOpenQuickSearch={openQuickSearch}
      onOpenTutorial={openTutorial}
    />
  );
}

export function ClusterView({ clusterId }: { clusterId: ClusterId }) {
  const { savedProgramIds, toggleSaved, navigateTo, openCommute } =
    useAppShell();
  return (
    <ClusterDirectoryPage
      clusterId={clusterId}
      savedProgramIds={savedProgramIds}
      onToggleSaved={toggleSaved}
      onNavigate={navigateTo}
      onOpenCommute={openCommute}
    />
  );
}

export function StrandsView() {
  const { navigateTo, openQuickSearch, openTutorial } = useAppShell();
  return (
    <StrandSelectionPage
      onNavigate={navigateTo}
      onOpenQuickSearch={openQuickSearch}
      onOpenTutorial={openTutorial}
    />
  );
}

export function StrandProgramsView({ strandId }: { strandId: StrandId }) {
  const { savedProgramIds, toggleSaved, navigateTo } = useAppShell();
  return (
    <ProgramDirectoryPage
      strandId={strandId}
      savedProgramIds={savedProgramIds}
      onToggleSaved={toggleSaved}
      onNavigate={navigateTo}
    />
  );
}

export function ProgramDetailView({ programId }: { programId: string }) {
  const {
    savedProgramIds,
    toggleSaved,
    navigateTo,
    openCommute,
    openAdmissionGuide,
  } = useAppShell();
  return (
    <ProgramDetailPage
      programId={programId}
      isSaved={savedProgramIds.includes(programId)}
      onToggleSaved={() => toggleSaved(programId)}
      onNavigate={navigateTo}
      onOpenCommute={openCommute}
      onOpenAdmissionGuide={openAdmissionGuide}
    />
  );
}

export function UniversitiesView() {
  const { currentRoute, prefs, navigateTo, openCommute, openAdmissionGuide } =
    useAppShell();
  const route =
    currentRoute.view === 'universities'
      ? currentRoute
      : { view: 'universities' as const };

  return (
    <UniversityDirectoryPage
      initialProgramId={route.programId}
      initialStrandId={route.strandId}
      initialInstitutionId={route.institutionId}
      initialBranchId={route.branchId}
      initialTab={route.tab}
      selectedPresetId={prefs.originPresetId}
      customOrigin={prefs.customOrigin}
      onNavigate={navigateTo}
      onOpenCommute={openCommute}
      onOpenAdmissionGuide={openAdmissionGuide}
    />
  );
}

export function TesdaView() {
  const { currentRoute, savedProgramIds, toggleSaved, navigateTo, openCommute } =
    useAppShell();
  const route =
    currentRoute.view === 'tesda'
      ? currentRoute
      : { view: 'tesda' as const };

  return (
    <TesdaDirectoryPage
      initialTrackId={route.strandId}
      savedProgramIds={savedProgramIds}
      onToggleSaved={toggleSaved}
      onNavigate={navigateTo}
      onOpenCommute={openCommute}
    />
  );
}

export function WorkBusinessView() {
  const { currentRoute, savedProgramIds, toggleSaved, navigateTo, openCommute } =
    useAppShell();
  const route =
    currentRoute.view === 'work-business'
      ? currentRoute
      : { view: 'work-business' as const };

  return (
    <WorkBusinessDirectoryPage
      initialExitType={route.exitType}
      initialStrandId={route.strandId}
      savedProgramIds={savedProgramIds}
      onToggleSaved={toggleSaved}
      onNavigate={navigateTo}
      onOpenCommute={openCommute}
    />
  );
}

export function AboutView() {
  const { navigateTo, openTutorial, openQrPoster } = useAppShell();
  return (
    <AboutProjectPage
      onNavigate={navigateTo}
      onOpenTutorial={openTutorial}
      onOpenQrPoster={openQrPoster}
    />
  );
}
