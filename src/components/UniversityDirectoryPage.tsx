import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Bus,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  Search,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AppRoute,
  InstitutionSector,
  Province,
  StrandId,
  VerificationStatus,
} from '../types/directory';
import {
  filterInstitutions,
  filterUniversityEntries,
  getAllInstitutions,
  getAllPrograms,
  getAllStrands,
  getDefaultBranch,
  getInstitutionById,
  getInstitutionProgramCount,
  getProgramById,
  getProgramAvailabilitySummary,
  getProgramsByStrand,
} from '../utils/directory';
import {
  buildCommutePlanForBranch,
  getInstitutionSupportProfile,
} from '../utils/pathwaysExtras';
import { Breadcrumbs } from './Breadcrumbs';
import { CampusMapSection } from './CampusMapSection';
import { JotaroBadgeIcon, TeleportWaypointIcon } from './FandomMotifs';

interface UniversityDirectoryPageProps {
  initialProgramId?: string;
  initialStrandId?: StrandId;
  initialInstitutionId?: string;
  initialBranchId?: string;
  initialTab?: 'offerings' | 'institutions' | 'school-detail';
  selectedPresetId?: string;
  customOrigin?: string;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: (institutionId: string, branchId?: string) => void;
  onOpenAdmissionGuide: (opts: { schoolName?: string }) => void;
}

const OFFERINGS_PAGE_SIZE = 24;

function statusLabel(status: VerificationStatus): string {
  if (status === 'Supplemental Lead (Verify Before Publishing)') {
    return 'Additional Listing (confirm with school)';
  }
  return status;
}

export function UniversityDirectoryPage({
  initialProgramId,
  initialStrandId,
  initialInstitutionId,
  initialBranchId,
  initialTab,
  selectedPresetId = 'dinalupihan',
  customOrigin = '',
  onNavigate,
  onOpenCommute,
  onOpenAdmissionGuide,
}: UniversityDirectoryPageProps) {
  const [activeTab, setActiveTab] = useState<
    'offerings' | 'institutions' | 'school-detail'
  >(initialTab ?? 'offerings');
  const [selectedStrand, setSelectedStrand] = useState<StrandId | ''>(
    initialStrandId ?? '',
  );
  const [selectedProgram, setSelectedProgram] = useState<string>(
    initialProgramId ?? '',
  );
  const [selectedInstitution, setSelectedInstitution] = useState<string>(
    initialInstitutionId ?? '',
  );
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    initialBranchId ?? '',
  );
  const [cardBranchMap, setCardBranchMap] = useState<Record<string, string>>(
    {},
  );
  const [selectedProvince, setSelectedProvince] = useState<Province | ''>('');
  const [selectedSector, setSelectedSector] = useState<InstitutionSector | ''>(
    '',
  );
  const [selectedStatus, setSelectedStatus] = useState<VerificationStatus | ''>(
    '',
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleOfferingsCount, setVisibleOfferingsCount] =
    useState<number>(OFFERINGS_PAGE_SIZE);

  useEffect(() => {
    setSelectedStrand(initialStrandId ?? '');
    setSelectedProgram(initialProgramId ?? '');
    setSelectedInstitution(initialInstitutionId ?? '');
    setSelectedBranchId(initialBranchId ?? '');
    setActiveTab(initialTab ?? 'offerings');
    setVisibleOfferingsCount(OFFERINGS_PAGE_SIZE);
  }, [
    initialProgramId,
    initialStrandId,
    initialInstitutionId,
    initialBranchId,
    initialTab,
  ]);

  useEffect(() => {
    setVisibleOfferingsCount(OFFERINGS_PAGE_SIZE);
  }, [
    selectedStrand,
    selectedProgram,
    selectedInstitution,
    selectedProvince,
    selectedSector,
    searchQuery,
  ]);

  const strands = getAllStrands();
  const allActiveInstitutions = getAllInstitutions();
  const availablePrograms = selectedStrand
    ? getProgramsByStrand(selectedStrand)
    : getAllPrograms();

  const filteredEntries = filterUniversityEntries({
    strandId: selectedStrand,
    programId: selectedProgram || undefined,
    institutionId: selectedInstitution || undefined,
    province: selectedProvince,
    sector: selectedSector,
    query: searchQuery,
  });

  const visibleEntries = filteredEntries.slice(0, visibleOfferingsCount);

  const filteredInstitutions = filterInstitutions({
    province: selectedProvince,
    sector: selectedSector,
    status: selectedStatus,
    query: searchQuery,
  });

  const activeProgramObj = selectedProgram
    ? getProgramById(selectedProgram)
    : undefined;
  const activeInstitutionObj = selectedInstitution
    ? getInstitutionById(selectedInstitution)
    : undefined;

  const detailInstitution =
    activeInstitutionObj ?? getInstitutionById('bpsu') ?? allActiveInstitutions[0];

  const detailBranch = detailInstitution
    ? getDefaultBranch(detailInstitution, selectedBranchId || undefined)
    : undefined;

  const handleOpenSchoolDetail = (institutionId: string, branchId?: string) => {
    const inst = getInstitutionById(institutionId);
    const resolvedId = inst?.id ?? institutionId;
    const defaultBranch = inst ? getDefaultBranch(inst, branchId) : undefined;
    setSelectedInstitution(resolvedId);
    setSelectedBranchId(defaultBranch?.id ?? '');
    setActiveTab('school-detail');
    onNavigate({
      view: 'universities',
      institutionId: resolvedId,
      branchId: defaultBranch?.id,
      tab: 'school-detail',
    });
  };

  const handleStrandChange = (value: string) => {
    const nextStrand = (value as StrandId) || '';
    setSelectedStrand(nextStrand);
    if (selectedProgram) {
      const prog = getProgramById(selectedProgram);
      if (prog && nextStrand && prog.strandId !== nextStrand) {
        setSelectedProgram('');
      }
    }
  };

  const handleTabSwitch = (
    nextTab: 'offerings' | 'institutions' | 'school-detail',
  ) => {
    setActiveTab(nextTab);
    if (nextTab === 'school-detail') {
      const targetInstId = selectedInstitution || detailInstitution?.id || 'bpsu';
      setSelectedInstitution(targetInstId);
      onNavigate({
        view: 'universities',
        institutionId: targetInstId,
        tab: 'school-detail',
      });
      return;
    }

    onNavigate({
      view: 'universities',
      programId: nextTab === 'offerings' ? selectedProgram || undefined : undefined,
      strandId: nextTab === 'offerings' ? selectedStrand || undefined : undefined,
      institutionId:
        nextTab === 'offerings' ? selectedInstitution || undefined : undefined,
      tab: nextTab === 'institutions' ? 'institutions' : undefined,
    });
  };

  const handleReset = () => {
    setSelectedStrand('');
    setSelectedProgram('');
    setSelectedInstitution('');
    setSelectedProvince('');
    setSelectedSector('');
    setSelectedStatus('');
    setSearchQuery('');
    setVisibleOfferingsCount(OFFERINGS_PAGE_SIZE);
    onNavigate({
      view: 'universities',
      tab: activeTab === 'institutions' ? 'institutions' : undefined,
    });
  };

  const detailSupport = detailInstitution
    ? getInstitutionSupportProfile(detailInstitution)
    : undefined;
  const detailCommute = detailInstitution
    ? buildCommutePlanForBranch(
        customOrigin,
        detailInstitution,
        detailBranch,
        selectedPresetId,
      )
    : undefined;
  const detailCourses = detailInstitution
    ? filterUniversityEntries({ institutionId: detailInstitution.id })
    : [];
  const detailWebsiteUrl =
    detailBranch?.websiteUrl ?? detailInstitution?.websiteUrl ?? null;
  const detailWebsiteLabel =
    detailBranch?.websiteLabel ?? detailInstitution?.websiteLabel ?? '';
  const detailPhone =
    detailBranch?.contactInfo?.phone ?? detailInstitution?.contactInfo?.phone;
  const detailEmail =
    detailBranch?.contactInfo?.email ?? detailInstitution?.contactInfo?.email;
  const detailLocation = detailBranch?.location ?? detailInstitution?.location ?? '';
  const detailProvince = detailBranch?.province ?? detailInstitution?.province ?? 'Bataan';
  const detailVerificationStatus =
    detailBranch?.verificationStatus ?? detailInstitution?.verificationStatus ?? 'Collected Program Listing';
  const isDetailClosed =
    detailVerificationStatus === 'Reported Closed / Unverified';

  const getSmartCardBranch = (inst: NonNullable<typeof detailInstitution>) => {
    const campuses = inst.campuses ?? [];
    if (campuses.length === 0) return undefined;
    const explicit = cardBranchMap[inst.id];
    if (explicit) {
      const found = campuses.find((c) => c.id === explicit);
      if (found) return found;
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const queryMatch = campuses.find((c) =>
        `${c.name} ${c.shortName} ${c.location} ${c.province}`
          .toLowerCase()
          .includes(q),
      );
      if (queryMatch) return queryMatch;
    }
    if (selectedProvince) {
      const provMatch = campuses.find((c) => c.province === selectedProvince);
      if (provMatch) return provMatch;
    }
    return getDefaultBranch(inst);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'Schools' },
        ]}
        backLabel="Back to Home"
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Centered Title */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-sans text-xs font-semibold text-[#8A5300]">
          University Directory · Bataan &amp; Pampanga
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#231710] sm:text-4xl">
          Bataan &amp; Pampanga School Directory
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5C4738]">
          Tap any school to see its official links, campus branches, admissions requirements, fare estimates, and courses offered.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onOpenCommute(
                selectedInstitution || 'bpsu',
                detailBranch?.id,
              )
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border-2 border-[#B88200] bg-[#FEF7E0] px-4 py-2 text-xs font-bold text-[#5C3A21] shadow-[0_2px_0_#D99B00] hover:bg-[#F4B400]"
          >
            <Bus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Commute &amp; Fare Planner</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenAdmissionGuide({
                schoolName: activeInstitutionObj?.name,
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#D8C8B4] hover:border-[#D99B00] hover:bg-white"
          >
            <FileText className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
            <span>How to Apply &amp; Letter of Intent</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'tesda',
                strandId: selectedStrand || undefined,
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-[#5C3A21]/18 bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#D8C8B4] hover:border-[#D99B00] hover:bg-white"
          >
            <span>TESDA NC II / III Directory</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Centered Segmented View Switcher (keeps sliding glass track) */}
      <div className="mt-7 flex justify-center">
        <div
          role="tablist"
          aria-label="Directory View"
          className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl ios-glass-soft p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'offerings'}
            onClick={() => handleTabSwitch('offerings')}
            className={`relative min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'offerings'
                ? 'bg-[#F4B400] border border-[#B88200] text-[#231710] shadow-sm'
                : 'text-[#433227] hover:text-[#231710] border border-transparent'
            }`}
          >
            Course Offerings
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'institutions'}
            onClick={() => handleTabSwitch('institutions')}
            className={`relative min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'institutions'
                ? 'bg-[#F4B400] border border-[#B88200] text-[#231710] shadow-sm'
                : 'text-[#433227] hover:text-[#231710] border border-transparent'
            }`}
          >
            Bataan &amp; Pampanga Institutions
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'school-detail'}
            onClick={() => handleTabSwitch('school-detail')}
            className={`relative min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'school-detail'
                ? 'bg-[#F4B400] border border-[#B88200] text-[#231710] shadow-sm font-bold'
                : 'text-[#433227] hover:text-[#231710] border border-transparent'
            }`}
          >
            {activeInstitutionObj
              ? `School Profile: ${activeInstitutionObj.name.split('(')[0].trim().slice(0, 22)}${activeInstitutionObj.name.length > 22 ? '…' : ''}`
              : 'School Profile & Apply'}
          </button>
        </div>
      </div>

      {/* TAB 3: DEDICATED SCHOOL PROFILE, CONTACTS, REQUIREMENTS & FARES */}
      {activeTab === 'school-detail' && detailInstitution && detailSupport && detailCommute ? (
        <div className="mt-6 space-y-6">
          {/* Top Bar: Back + School Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5C3A21]/14 bg-[#FFFDF9] p-4 shadow-[0_6px_18px_-12px_rgba(35,23,16,0.14)]">
            <button
              type="button"
              onClick={() => handleTabSwitch('institutions')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/18 bg-[#FAF4E8] px-3.5 py-2 text-xs font-bold text-[#231710] hover:border-[#D99B00]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#5C3A21]" aria-hidden="true" />
              <span>All Institutions</span>
            </button>

            <div className="flex flex-1 min-w-[220px] max-w-md items-center gap-2">
              <label
                htmlFor="school-detail-switcher"
                className="shrink-0 text-xs font-bold text-[#5C4738]"
              >
                Switch School:
              </label>
              <select
                id="school-detail-switcher"
                value={detailInstitution.id}
                onChange={(e) => handleOpenSchoolDetail(e.target.value)}
                className="block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/18 bg-[#FAF4E8] px-3 py-1.5 text-xs font-semibold text-[#231710]"
              >
                <optgroup label="Bataan Schools">
                  {allActiveInstitutions
                    .filter((i) => i.province === 'Bataan')
                    .map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Pampanga Schools">
                  {allActiveInstitutions
                    .filter((i) => i.province === 'Pampanga')
                    .map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* 1. IMPORTANT INFO AT THE VERY TOP: School Header + Branch Switcher + Direct Action Buttons */}
          <div className="rounded-[26px] border-2 border-[#D99B00]/65 bg-[#FFFDF9] p-6 sm:p-7 shadow-[0_14px_30px_-16px_rgba(92,58,33,0.2)]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-1 font-bold border ${
                  detailInstitution.sector === 'Public'
                    ? 'border-[#D99B00]/50 bg-[#FEF7E0] text-[#8A5300]'
                    : 'border-[#5C3A21]/18 bg-[#FAF4E8] text-[#5C3A21]'
                }`}
              >
                {detailProvince} · {detailInstitution.sector}
              </span>

              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-1 font-bold border ${
                  detailSupport.isFreeTuitionEligible
                    ? 'border-[#15803D]/30 bg-[#F0FDF4] text-[#166534]'
                    : 'border-[#5C3A21]/18 bg-[#FAF4E8] text-[#5C3A21]'
                }`}
              >
                {detailSupport.tuitionBadge}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold border ${
                  isDetailClosed
                    ? 'border-[#B45309]/30 bg-[#FFF7ED] text-[#B45309]'
                    : 'border-[#5C3A21]/12 bg-[#FAF7F2] text-[#5C4738]'
                }`}
              >
                {isDetailClosed && (
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{statusLabel(detailVerificationStatus)}</span>
              </span>

              {detailInstitution.ladderizedTrack?.isLadderized && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] px-2.5 py-1 font-bold text-[#166534]">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ladderized (Diploma → Degree)</span>
                </span>
              )}
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.025em] text-[#231710] sm:text-3xl">
              {detailInstitution.name}
              {detailBranch ? ` — ${detailBranch.shortName}` : ''}
            </h2>

            <p className="mt-2 flex items-start gap-2 text-sm text-[#433227]">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]"
                aria-hidden="true"
              />
              <span>{detailLocation}</span>
            </p>

            {/* Campus / Branch Switcher when institution has multiple campuses */}
            {detailInstitution.campuses && detailInstitution.campuses.length > 1 && (
              <div className="mt-4 rounded-2xl border border-[#D99B00]/35 bg-[#FAF4E8] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#5C3A21] tabular-nums">
                    Select Campus Branch ({detailInstitution.campuses.length} campuses)
                  </span>
                  {detailInstitution.campuses.length > 5 && (
                    <select
                      aria-label="Select campus branch"
                      value={detailBranch?.id ?? ''}
                      onChange={(e) =>
                        handleOpenSchoolDetail(
                          detailInstitution.id,
                          e.target.value,
                        )
                      }
                      className="min-h-[36px] rounded-xl border border-[#5C3A21]/18 bg-white px-2.5 py-1 text-xs font-semibold text-[#231710]"
                    >
                      {detailInstitution.campuses.map((campus) => (
                        <option key={campus.id} value={campus.id}>
                          {campus.name} ({campus.province})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {detailInstitution.campuses.map((campus) => {
                    const isSelected = detailBranch?.id === campus.id;
                    return (
                      <button
                        key={campus.id}
                        type="button"
                        onClick={() =>
                          handleOpenSchoolDetail(detailInstitution.id, campus.id)
                        }
                        aria-pressed={isSelected}
                        className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isSelected
                            ? 'border border-[#B88200] bg-[#F4B400] text-[#231710] shadow-sm font-bold'
                            : 'border border-[#5C3A21]/15 bg-white text-[#433227] hover:border-[#D99B00]'
                        }`}
                      >
                        {campus.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary Action Buttons right at the top */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {detailWebsiteUrl ? (
                <a
                  href={detailWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#F4B400]/80 bg-[#5C3A21] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#966A00] hover:bg-[#4A2E1A]"
                >
                  <Globe className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
                  <span>Official Website</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-4 py-2.5 text-xs font-semibold text-[#5C4738]">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>{detailWebsiteLabel}</span>
                </span>
              )}

              {detailInstitution.facebookUrl && (
                <a
                  href={detailInstitution.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#0F54B5] bg-[#1877F2] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#0F54B5] hover:bg-[#1466D1]"
                >
                  <span>Official Facebook Page</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={() =>
                  onOpenAdmissionGuide({
                    schoolName: detailBranch
                      ? `${detailInstitution.name} (${detailBranch.shortName})`
                      : detailInstitution.name,
                  })
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#B88200] bg-[#F4B400] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#231710] shadow-[0_3px_0_#B88200] hover:bg-[#FFC21A]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>How to Apply &amp; Letter of Intent</span>
              </button>

              {!isDetailClosed && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenCommute(detailInstitution.id, detailBranch?.id)
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-2 border-[#B88200] bg-[#FEF7E0] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#5C3A21] shadow-[0_2px_0_#D99B00] hover:bg-[#F4B400]/35"
                >
                  <Bus className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
                  <span>Plan Commute &amp; Fares</span>
                </button>
              )}
            </div>

            {(detailBranch?.summary || detailInstitution.summary) && (
              <div className="mt-4 rounded-2xl border border-[#5C3A21]/10 bg-[#FAF4E8] p-3.5 text-xs sm:text-sm leading-relaxed text-[#433227] space-y-1.5">
                {detailBranch?.summary && (
                  <p>
                    <strong className="text-[#231710]">
                      {detailBranch.name}:
                    </strong>{' '}
                    {detailBranch.summary}
                  </p>
                )}
                {detailInstitution.summary && (
                  <p className="text-xs text-[#5C4738]">
                    {detailInstitution.summary}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 2. Contacts + How to Get In & Requirements */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Contacts & Direct Links */}
            <div className="relative overflow-hidden lg:col-span-5 rounded-[24px] border border-[#5C3A21]/14 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_10px_24px_-14px_rgba(35,23,16,0.14)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-2.5 opacity-30"
              >
                <JotaroBadgeIcon className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-2 border-b border-[#5C3A21]/10 pb-3.5">
                <Phone className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#231710]">
                  School Contacts &amp; Campus Access
                </h3>
              </div>

              <dl className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl bg-[#FAF4E8] p-3">
                  <dt className="font-bold text-[#756153]">Phone / Hotline</dt>
                  <dd className="mt-1 font-semibold text-[#231710]">
                    {detailPhone ? (
                      <a
                        href={`tel:${detailPhone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 text-[#5C3A21] hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
                        <span>{detailPhone}</span>
                      </a>
                    ) : (
                      <span className="font-normal text-[#5C4738]">
                        We don’t have a confirmed campus phone number yet. Contact the Admissions or Registrar office through the official website or Facebook page above.
                      </span>
                    )}
                  </dd>
                </div>

                <div className="rounded-xl bg-[#FAF4E8] p-3">
                  <dt className="font-bold text-[#756153]">Admissions Email</dt>
                  <dd className="mt-1 font-semibold text-[#231710]">
                    {detailEmail ? (
                      <a
                        href={`mailto:${detailEmail}`}
                        className="inline-flex items-center gap-1.5 text-[#5C3A21] hover:underline break-all"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#8A5300] shrink-0" aria-hidden="true" />
                        <span>{detailEmail}</span>
                      </a>
                    ) : (
                      <span className="font-normal text-[#5C4738]">
                        Verify official registrar email on the school&apos;s website or Facebook page before sending personal documents.
                      </span>
                    )}
                  </dd>
                </div>

                <div className="rounded-xl bg-[#FAF4E8] p-3">
                  <dt className="font-bold text-[#756153]">
                    {detailBranch ? `Selected Campus (${detailBranch.shortName})` : 'Campus Location'}
                  </dt>
                  <dd className="mt-1 text-[#231710] leading-relaxed">
                    {detailLocation} ({detailProvince})
                  </dd>
                </div>
              </dl>
            </div>

            {/* How to Get In & Requirements */}
            <div className="lg:col-span-7 rounded-[24px] border border-[#D99B00]/45 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_10px_24px_-14px_rgba(35,23,16,0.14)]">
              <div className="flex items-center gap-2 border-b border-[#5C3A21]/10 pb-3.5">
                <GraduationCap className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#231710]">
                  How to Get In &amp; Requirements
                </h3>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-[#D99B00]/35 bg-[#FEF7E0] p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-[#8A5300]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Typical Admissions Window</span>
                  </p>
                  <p className="mt-1 font-semibold text-[#231710]">
                    {detailSupport.applicationWindow}
                  </p>
                </div>

                <div className="rounded-xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-3.5">
                  <p className="font-bold text-[#5C3A21]">Entrance &amp; Screening</p>
                  <p className="mt-1 leading-relaxed text-[#433227]">
                    {detailSupport.entranceRequirement}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-bold text-[#5C3A21]">
                  Documents to Prepare (Grade 12)
                </p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2 text-xs text-[#231710]">
                  {[
                    'Form 138 (Grade 11–12 Report Card) / Certified True Copy of Grades',
                    'Certificate of Good Moral Character from MMDBCSI',
                    'PSA Birth Certificate (clear photocopy + original for checking)',
                    '2x2 / 1x1 ID Photos (white background) & Valid School ID',
                  ].map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2 rounded-xl bg-[#FAF4E8] p-2.5"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A5300]"
                        aria-hidden="true"
                      />
                      <span className="leading-snug">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-3.5 text-xs">
                <p className="font-bold text-[#5C3A21]">
                  Tuition &amp; Financial Assistance ({detailSupport.tuitionBadge})
                </p>
                <p className="mt-1 leading-relaxed text-[#433227]">
                  {detailSupport.tuitionNote}
                </p>
                {detailSupport.scholarshipTags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detailSupport.scholarshipTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D99B00]/45 bg-[#FEF7E0] px-2 py-0.5 text-[11px] font-bold text-[#8A5300]"
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {detailInstitution.ladderizedTrack?.isLadderized && (
                <div className="mt-4 rounded-xl border border-[#15803D]/25 bg-[#F0FDF4] p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-[#166534]">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Ladderized Education Pathway (NC II / Diploma → Degree)
                    </span>
                  </p>
                  {detailInstitution.ladderizedTrack.partnerInstitution && (
                    <p className="mt-1 font-semibold text-[#14532D]">
                      Partner / Track: {detailInstitution.ladderizedTrack.partnerInstitution}
                    </p>
                  )}
                  <p className="mt-1 leading-relaxed text-[#14532D]">
                    {detailInstitution.ladderizedTrack.creditNotes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 3. Live Commute & Fare Summary */}
          {!isDetailClosed && (
            <div className="rounded-[24px] border border-[#5C3A21]/14 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_10px_24px_-14px_rgba(35,23,16,0.14)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5C3A21]/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <Bus className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#231710]">
                      Estimated Commute &amp; Student Fare Prices
                    </h3>
                    <p className="text-xs text-[#5C4738]">
                      Calculated from <strong>{detailCommute.originLabel}</strong> to{' '}
                      <strong>
                        {detailInstitution.name}
                        {detailBranch ? ` — ${detailBranch.shortName}` : ''}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCommute(detailInstitution.id, detailBranch?.id)
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#FEF7E0] px-3 py-1.5 text-xs font-bold text-[#5C3A21] hover:bg-[#F4B400]"
                  >
                    <span>Change Starting Town / GPS</span>
                  </button>

                  <a
                    href={detailCommute.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-1.5 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Google Maps Transit</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#756153]">
                    <Wallet className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
                    <span>One-Way Student Fare (20% Off)</span>
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[#231710] tabular-nums">
                    {detailCommute.studentFareRange}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#8A5300] tabular-nums">
                    Round-Trip: {detailCommute.roundTripStudentFareRange}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C4738] tabular-nums">
                    Regular One-Way: {detailCommute.regularFareRange}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#756153]">
                    <Clock className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
                    <span>Travel Time &amp; Monthly Budget</span>
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[#231710] tabular-nums">
                    {detailCommute.estimatedTime}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#5C3A21] tabular-nums">
                    20-Day School Month: {detailCommute.monthlyStudentFareRange}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C4738]">
                    Nearby Dorm / Bedspace: {detailCommute.nearbyDormEstimate}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-4 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#756153]">
                      Transit Route Summary
                    </p>
                    <span className="mt-1.5 inline-flex rounded-lg border border-[#D99B00]/45 bg-[#FEF7E0] px-2.5 py-0.5 text-xs font-bold text-[#8A5300]">
                      {detailCommute.commuteVerdict}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#433227]">
                    {detailCommute.steps[0]}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 4. Listed Courses Offered Here */}
          <div className="rounded-[24px] border border-[#5C3A21]/14 bg-[#FFFDF9] p-5 sm:p-6 shadow-[0_10px_24px_-14px_rgba(35,23,16,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5C3A21]/10 pb-3.5">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#231710]">
                  Listed Directory Courses at {detailInstitution.name}
                </h3>
              </div>
              <span className="font-sans text-xs font-bold tabular-nums text-[#5C3A21]">
                {detailCourses.length}{' '}
                {detailCourses.length === 1 ? 'course' : 'courses'}
              </span>
            </div>

            {detailCourses.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#FAF4E8] p-4 text-xs leading-relaxed text-[#433227]">
                This institution is listed from regional CHED registries, and individual degree listings are still being confirmed. Check the Official Website or Facebook Page buttons at the top for current course openings.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {detailCourses.map(({ entry, program, strand }) => {
                  const offeredAtSelectedBranch =
                    detailBranch && entry.branchIds?.length
                      ? entry.branchIds.includes(detailBranch.id)
                      : true;

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() =>
                        onNavigate({
                          view: 'program-detail',
                          programId: program.id,
                        })
                      }
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-4 text-left transition-colors hover:border-[#D99B00] hover:bg-white"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#8A5300]">
                          {program.category} · Ref {strand.code}
                        </p>
                        <p className="mt-1 font-display text-sm font-bold text-[#231710]">
                          {program.name}
                        </p>
                        {detailBranch && detailInstitution.campuses && detailInstitution.campuses.length > 1 ? (
                          <p
                            className={`mt-1 text-[11px] font-medium ${
                              offeredAtSelectedBranch
                                ? 'text-[#166534]'
                                : 'text-[#9A3412]'
                            }`}
                          >
                            {offeredAtSelectedBranch
                              ? `Confirmed at ${detailBranch.shortName}`
                              : `System listing — confirm with ${detailBranch.shortName} campus`}
                          </p>
                        ) : entry.isPendingVerification ? (
                          <p className="mt-1 text-[11px] text-[#9A3412]">
                            Confirm campus offering directly
                          </p>
                        ) : null}
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#5C3A21]"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="mt-6 rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-5 shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)]">
            <div className="grid gap-4 md:grid-cols-12 md:items-end">
              {activeTab === 'offerings' ? (
                <>
                  <div className="md:col-span-3">
                    <label
                      htmlFor="filter-strand"
                      className="block text-xs font-medium text-[#5C4738]"
                    >
                      Previous SHS Pathway
                    </label>
                    <select
                      id="filter-strand"
                      value={selectedStrand}
                      onChange={(e) => handleStrandChange(e.target.value)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] px-3 py-2 text-sm text-[#231710]"
                    >
                      <option value="">All Previous SHS Pathways</option>
                      {strands.map((strand) => (
                        <option key={strand.id} value={strand.id}>
                          {strand.code} — {strand.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <label
                      htmlFor="filter-program"
                      className="block text-xs font-medium text-[#5C4738]"
                    >
                      College Course
                    </label>
                    <select
                      id="filter-program"
                      value={selectedProgram}
                      onChange={(e) => setSelectedProgram(e.target.value)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] px-3 py-2 text-sm text-[#231710]"
                    >
                      <option value="">All College Courses</option>
                      {availablePrograms.map((program) => (
                        <option key={program.id} value={program.id}>
                          {program.name} (Previous {program.strandId.toUpperCase()} pathway)
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <div className="md:col-span-7">
                  <label
                    htmlFor="filter-status"
                    className="block text-xs font-medium text-[#5C4738]"
                  >
                    Verification Status
                  </label>
                  <select
                    id="filter-status"
                    value={selectedStatus}
                    onChange={(e) =>
                      setSelectedStatus(
                        (e.target.value as VerificationStatus) || '',
                      )
                    }
                    className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] px-3 py-2 text-sm text-[#231710]"
                  >
                    <option value="">All Institutional Records</option>
                    <option value="Collected Program Listing">
                      Collected Program Listing (confirm with school)
                    </option>
                    <option value="Official Program Page Verified">
                      Official Program Page Verified
                    </option>
                    <option value="CHED Region III Registry Listed">
                      CHED Region III Registry Listed (institutional listing confirmed; course details may still need checking)
                    </option>
                    <option value="CHED HEI Directory Listed">
                      CHED HEI Directory Listed (institution listed; degree programs not yet confirmed)
                    </option>
                    <option value="Supplemental Lead (Verify Before Publishing)">
                      Additional Listing (confirm with school)
                    </option>
                    <option value="Reported Closed / Unverified">
                      Reported Closed / Unverified (Caution)
                    </option>
                  </select>
                </div>
              )}

              <div className="md:col-span-2">
                <label
                  htmlFor="filter-province"
                  className="block text-xs font-medium text-[#5C4738]"
                >
                  Province
                </label>
                <select
                  id="filter-province"
                  value={selectedProvince}
                  onChange={(e) =>
                    setSelectedProvince((e.target.value as Province) || '')
                  }
                  className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] px-3 py-2 text-sm text-[#231710]"
                >
                  <option value="">All Provinces</option>
                  <option value="Bataan">Bataan</option>
                  <option value="Pampanga">Pampanga</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="filter-sector"
                  className="block text-xs font-medium text-[#5C4738]"
                >
                  Institution Sector
                </label>
                <select
                  id="filter-sector"
                  value={selectedSector}
                  onChange={(e) =>
                    setSelectedSector((e.target.value as InstitutionSector) || '')
                  }
                  className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] px-3 py-2 text-sm text-[#231710]"
                >
                  <option value="">All Sectors</option>
                  <option value="Public">Public (State / Local)</option>
                  <option value="Private">Private</option>
                </select>
              </div>

              <div className="md:col-span-9">
                <label
                  htmlFor="search-directory"
                  className="block text-xs font-medium text-[#5C4738]"
                >
                  Search Directory
                </label>
                <div className="relative mt-1.5">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#756153]"
                    aria-hidden="true"
                  />
                  <input
                    id="search-directory"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      activeTab === 'offerings'
                        ? 'Search university, city/campus, course, or previous pathway...'
                        : 'Search school name, city/municipality, or note...'
                    }
                    className="block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] py-2 pr-3 pl-10 text-sm text-[#231710] placeholder:text-[#756153]"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#D99B00]/65 bg-[#FEF7E0] px-3 py-2 text-sm font-bold text-[#5C3A21] whitespace-nowrap transition-colors hover:bg-[#FDE68A]"
                >
                  <RotateCcw className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
                  <span>Reset Filters</span>
                </motion.button>
              </div>
            </div>
          </div>

          {activeTab === 'offerings' && activeInstitutionObj && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D99B00]/45 bg-[#FEF7E0] px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#231710]">
                <Building2 className="h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
                <span>
                  Filtered by school:{' '}
                  <strong>{activeInstitutionObj.name}</strong> ({activeInstitutionObj.province} · {activeInstitutionObj.sector})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenSchoolDetail(activeInstitutionObj.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#B88200] bg-[#F4B400] px-3 py-1.5 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
                >
                  <span>Open School Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedInstitution('');
                    onNavigate({
                      view: 'universities',
                      programId: selectedProgram || undefined,
                      strandId: selectedStrand || undefined,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#5C3A21] border border-[#5C3A21]/15 hover:bg-[#FAF7F2]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show All Schools</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'offerings' ? (
            <>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
                <span>
                  {activeInstitutionObj
                    ? `Courses offered by ${activeInstitutionObj.name}`
                    : activeProgramObj
                      ? `Offerings for: ${activeProgramObj.name}`
                      : 'Bataan & Pampanga course offerings'}
                </span>
                <span
                  className="font-sans font-semibold tabular-nums text-[#231710]"
                  data-testid="directory-result-count"
                >
                  {filteredEntries.length}{' '}
                  {filteredEntries.length === 1 ? 'offering' : 'offerings'}
                </span>
              </div>

              {filteredEntries.length === 0 ? (
                <div className="mt-6 rounded-[26px] border border-[#5C3A21]/12 bg-[#FFFDF9] p-10 text-center">
                  <p className="font-display text-lg font-semibold text-[#231710]">
                    No matching course offerings found
                  </p>
                  <p className="mt-2 max-w-xl mx-auto text-sm text-[#5C4738]">
                    {activeProgramObj && activeProgramObj.offerings.length === 0
                      ? getProgramAvailabilitySummary(activeProgramObj)
                      : 'Try clearing your search keyword or adjusting the previous pathway, province, or sector filters.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-sm font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
                  >
                    Reset Directory Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-4 grid gap-6 md:grid-cols-2">
                    {visibleEntries.map(({ entry, program, strand }) => {
                      const isPublic = entry.sector === 'Public';
                      const instObj = getInstitutionById(entry.institutionId);
                      const support = instObj
                        ? getInstitutionSupportProfile(instObj, program)
                        : undefined;
                      const isClosed =
                        instObj?.verificationStatus ===
                        'Reported Closed / Unverified';

                      return (
                        <article
                          key={entry.id}
                          className="flex flex-col justify-between overflow-hidden rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)] transition-[border-color,box-shadow] duration-150 hover:border-[#D99B00]"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1 w-full shrink-0 ${
                              isPublic
                                ? 'bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#B88200]'
                                : 'bg-gradient-to-r from-[#8A5300]/75 via-[#C48B45] to-[#5C3A21]/75'
                            }`}
                          />
                          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                              <span className="uppercase tracking-[0.06em] text-[#8A5300]">
                                {strand.code} · {entry.province} · {entry.sector}
                              </span>
                              <span
                                className={
                                  support?.isFreeTuitionEligible
                                    ? 'text-[#166534]'
                                    : entry.isPendingVerification
                                      ? 'text-[#9A3412]'
                                      : 'text-[#5C4738]'
                                }
                              >
                                {support?.isFreeTuitionEligible
                                  ? 'Possible RA 10931'
                                  : entry.isPendingVerification
                                    ? 'Confirm Campus'
                                    : 'Page Checked'}
                              </span>
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                              <p className="font-sans text-xs font-semibold text-[#5C4738]">
                                {program.name}
                              </p>
                              {instObj?.ladderizedTrack?.isLadderized && (
                                <span
                                  title={instObj.ladderizedTrack.creditNotes}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#15803D]/25 bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-bold text-[#166534]"
                                >
                                  <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>Ladderized (Diploma → Degree)</span>
                                </span>
                              )}
                            </div>

                            <h2 className="mt-1 font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#231710]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenSchoolDetail(
                                    entry.institutionId,
                                    entry.branchIds?.[0],
                                  )
                                }
                                className="text-left hover:text-[#8A5300] hover:underline cursor-pointer"
                              >
                                {entry.universityName}
                              </button>
                            </h2>

                            <dl className="mt-4 space-y-3 text-sm">
                              <div className="flex items-start gap-2 rounded-xl bg-[#FAF4E8] p-3">
                                <MapPin
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]"
                                  aria-hidden="true"
                                />
                                <div>
                                  <dt className="text-xs font-semibold text-[#756153]">
                                    Campus / Location
                                  </dt>
                                  <dd className="text-xs text-[#231710] mt-0.5 leading-relaxed">
                                    {entry.location}
                                  </dd>
                                </div>
                              </div>

                              {support && (
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C4738]">
                                  <span className="inline-flex items-center gap-1.5">
                                    <Calendar
                                      className="h-3.5 w-3.5 shrink-0 text-[#8A5300]"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      Admissions: {support.applicationWindow}
                                    </span>
                                  </span>
                                </div>
                              )}

                              <div className="pt-1">
                                <dt className="text-xs font-semibold text-[#756153]">
                                  Institution Notes
                                </dt>
                                <dd className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                                  {entry.universityInfo}
                                </dd>
                              </div>

                              <div className="flex items-start gap-2 border-t border-[#5C3A21]/[0.08] pt-3">
                                <Globe
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#756153]"
                                  aria-hidden="true"
                                />
                                <div>
                                  <dt className="text-xs font-semibold text-[#756153]">
                                    Official Links &amp; Commute
                                  </dt>
                                  <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                    {entry.officialWebsiteUrl ? (
                                      <a
                                        href={entry.officialWebsiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#5C3A21]/18 bg-[#FAF4E8] px-2.5 py-1 font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white"
                                      >
                                        <span>{entry.officialWebsiteLabel}</span>
                                        <ExternalLink
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                      </a>
                                    ) : (
                                      <span className="font-sans text-xs text-[#5C4738]">
                                        {entry.officialWebsiteLabel}
                                      </span>
                                    )}

                                    {instObj?.facebookUrl &&
                                      instObj.facebookUrl !==
                                        entry.officialWebsiteUrl && (
                                        <a
                                          href={instObj.facebookUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          aria-label={`${instObj.name} on Facebook`}
                                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F54B5] bg-[#1877F2] px-2.5 py-1 font-bold text-white transition-colors hover:bg-[#1466D1]"
                                        >
                                          <span>Facebook</span>
                                          <ExternalLink
                                            className="h-3 w-3"
                                            aria-hidden="true"
                                          />
                                        </a>
                                      )}

                                    {!isClosed && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenCommute(
                                            entry.institutionId,
                                            entry.branchIds?.[0],
                                          )
                                        }
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#B88200] bg-[#FEF7E0] px-2.5 py-1 font-bold text-[#5C3A21] hover:bg-[#F4B400]"
                                      >
                                        <Bus
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                        <span>Commute &amp; Fare</span>
                                      </button>
                                    )}
                                  </dd>
                                </div>
                              </div>
                            </dl>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#5C3A21]/[0.1] pt-4">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenSchoolDetail(
                                  entry.institutionId,
                                  entry.branchIds?.[0],
                                )
                              }
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
                            >
                              <span>School Profile &amp; Apply</span>
                              <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onNavigate({
                                  view: 'program-detail',
                                  programId: program.id,
                                })
                              }
                              className="inline-flex min-h-[38px] items-center gap-1 text-xs font-bold text-[#5C3A21] hover:text-[#8A5300] hover:underline"
                            >
                              <span>Course Guide</span>
                              <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {visibleEntries.length < filteredEntries.length && (
                    <div className="mt-8 flex justify-center">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          setVisibleOfferingsCount(
                            (prev) => prev + OFFERINGS_PAGE_SIZE,
                          )
                        }
                        className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border-2 border-[#B88200] bg-[#FEF7E0] px-5 py-2.5 text-sm font-bold text-[#231710] shadow-[0_3px_0_#D99B00] hover:bg-[#F4B400]"
                      >
                        Show More Offerings (
                        {filteredEntries.length - visibleEntries.length}{' '}
                        remaining)
                      </motion.button>
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <div className="relative mt-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 z-10 opacity-35"
                >
                  <TeleportWaypointIcon className="h-5.5 w-5.5" />
                </span>
                <CampusMapSection
                  onSelectInstitution={(id) => handleOpenSchoolDetail(id)}
                  onOpenCommute={(id) => onOpenCommute(id)}
                />
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
                <span>
                  Tap any school to open its School Profile tab (contacts, admissions requirements, fares &amp; courses)
                </span>
                <span
                  className="font-sans font-semibold tabular-nums text-[#231710]"
                  data-testid="institutions-result-count"
                >
                  {filteredInstitutions.length}{' '}
                  {filteredInstitutions.length === 1
                    ? 'institution'
                    : 'institutions'}
                </span>
              </div>

              {filteredInstitutions.length === 0 ? (
                <div className="mt-6 rounded-[26px] border border-[#5C3A21]/12 bg-[#FFFDF9] p-10 text-center">
                  <p className="font-display text-lg font-semibold text-[#231710]">
                    No matching institutions found
                  </p>
                  <p className="mt-2 text-sm text-[#5C4738]">
                    Try clearing your search keyword or resetting the filters.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-sm font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
                  >
                    Reset Directory Filters
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid gap-6 md:grid-cols-2">
                  {filteredInstitutions.map((inst) => {
                    const activeBranch = getSmartCardBranch(inst);
                    const campuses = inst.campuses ?? [];
                    const cardProvince = activeBranch?.province ?? inst.province;
                    const cardLocation = activeBranch?.location ?? inst.location;
                    const cardStatus =
                      activeBranch?.verificationStatus ?? inst.verificationStatus;
                    const cardSummary = activeBranch?.summary ?? inst.summary;
                    const cardWebsiteUrl =
                      activeBranch?.websiteUrl !== undefined
                        ? activeBranch.websiteUrl
                        : inst.websiteUrl;
                    const cardWebsiteLabel =
                      activeBranch?.websiteLabel ?? inst.websiteLabel;
                    const isClosedFlag =
                      cardStatus === 'Reported Closed / Unverified';
                    const offeredCount = getInstitutionProgramCount(inst.id);
                    const isPublic = inst.sector === 'Public';
                    const support = getInstitutionSupportProfile(inst);

                    return (
                      <article
                        key={inst.id}
                        className="flex flex-col justify-between overflow-hidden rounded-[22px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)] transition-[border-color,box-shadow] duration-150 hover:border-[#D99B00]"
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1 w-full shrink-0 ${
                            isPublic
                              ? 'bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#B88200]'
                              : 'bg-gradient-to-r from-[#8A5300]/75 via-[#C48B45] to-[#5C3A21]/75'
                          }`}
                        />
                        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                            <span className="uppercase tracking-[0.06em] text-[#8A5300]">
                              {cardProvince} · {inst.sector}
                              {support.isFreeTuitionEligible ? ' · Possible RA 10931' : ''}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                isClosedFlag
                                  ? 'text-[#B45309]'
                                  : 'text-[#5C4738]'
                              }`}
                            >
                              {isClosedFlag && (
                                <AlertTriangle
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{statusLabel(cardStatus)}</span>
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
                            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#231710]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenSchoolDetail(inst.id, activeBranch?.id)
                                }
                                className="text-left hover:text-[#8A5300] hover:underline cursor-pointer"
                              >
                                {inst.name}
                              </button>
                            </h2>
                            {inst.ladderizedTrack?.isLadderized && (
                              <span
                                title={inst.ladderizedTrack.creditNotes}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#15803D]/25 bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-bold text-[#166534] shrink-0"
                              >
                                <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Ladderized (Diploma → Degree)</span>
                              </span>
                            )}
                          </div>

                          <dl className="mt-4 space-y-3 text-sm">
                            <div className="rounded-xl bg-[#FAF4E8] p-3 space-y-2.5">
                              {campuses.length > 1 && (
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5C3A21]/[0.08] pb-2">
                                  <label
                                    htmlFor={`card-branch-${inst.id}`}
                                    className="text-xs font-bold text-[#8A5300] tabular-nums"
                                  >
                                    Campus Branch ({campuses.length} campuses)
                                  </label>
                                  <select
                                    id={`card-branch-${inst.id}`}
                                    value={activeBranch?.id ?? ''}
                                    onChange={(e) =>
                                      setCardBranchMap((prev) => ({
                                        ...prev,
                                        [inst.id]: e.target.value,
                                      }))
                                    }
                                    className="min-h-[36px] max-w-full rounded-xl border border-[#5C3A21]/18 bg-white px-2.5 py-1 text-xs font-semibold text-[#231710]"
                                  >
                                    {campuses.map((campus) => (
                                      <option key={campus.id} value={campus.id}>
                                        {campus.shortName} ({campus.province})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}
                              <div className="flex items-start gap-2">
                                <MapPin
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]"
                                  aria-hidden="true"
                                />
                                <div>
                                  <dt className="text-xs font-semibold text-[#756153]">
                                    {activeBranch
                                      ? `${activeBranch.name}`
                                      : 'Location'}
                                  </dt>
                                  <dd className="text-xs text-[#231710] mt-0.5 leading-relaxed">
                                    {cardLocation}
                                  </dd>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C4738]">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar
                                  className="h-3.5 w-3.5 shrink-0 text-[#8A5300]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Admissions: {support.applicationWindow}
                                </span>
                              </span>
                              {support.scholarshipTags.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-[#8A5300] font-medium">
                                  <Sparkles
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{support.scholarshipTags[0]}</span>
                                </span>
                              )}
                            </div>

                            {cardSummary && (
                              <div className="pt-1">
                                <dt className="text-xs font-semibold text-[#756153]">
                                  School Overview &amp; Verified Notes
                                </dt>
                                <dd className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                                  {cardSummary}
                                </dd>
                              </div>
                            )}

                            <div className="flex items-start gap-2 border-t border-[#5C3A21]/[0.08] pt-3">
                              <Globe
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#756153]"
                                aria-hidden="true"
                              />
                              <div>
                                <dt className="text-xs font-semibold text-[#756153]">
                                  Official Links &amp; Commute
                                </dt>
                                <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                  {cardWebsiteUrl ? (
                                    <a
                                      href={cardWebsiteUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#5C3A21]/18 bg-[#FAF4E8] px-2.5 py-1 font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white"
                                    >
                                      <span>{cardWebsiteLabel}</span>
                                      <ExternalLink
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  ) : (
                                    <span className="font-sans text-xs text-[#5C4738]">
                                      {cardWebsiteLabel}
                                    </span>
                                  )}

                                  {inst.facebookUrl &&
                                    inst.facebookUrl !== cardWebsiteUrl && (
                                      <a
                                        href={inst.facebookUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${inst.name} on Facebook`}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#0F54B5] bg-[#1877F2] px-2.5 py-1 font-bold text-white transition-colors hover:bg-[#1466D1]"
                                      >
                                        <span>Facebook</span>
                                        <ExternalLink
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                      </a>
                                    )}

                                  {!isClosedFlag && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenCommute(inst.id, activeBranch?.id)
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#B88200] bg-[#FEF7E0] px-2.5 py-1 font-bold text-[#5C3A21] hover:bg-[#F4B400]"
                                    >
                                      <Bus
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                      />
                                      <span>Commute &amp; Fare</span>
                                    </button>
                                  )}
                                </dd>
                              </div>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#5C3A21]/[0.1] pt-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSchoolDetail(inst.id, activeBranch?.id)
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A]"
                          >
                            <span>Open School Profile, Contacts &amp; Apply</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>

                          {offeredCount > 0 && (
                            <span className="font-sans text-xs font-semibold text-[#5C4738] tabular-nums">
                              {offeredCount}{' '}
                              {offeredCount === 1 ? 'course' : 'courses'}
                            </span>
                          )}
                        </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
