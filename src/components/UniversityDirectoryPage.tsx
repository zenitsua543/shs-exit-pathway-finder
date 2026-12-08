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

  const freeTuitionCount = allActiveInstitutions.filter(
    (inst) => getInstitutionSupportProfile(inst).isFreeTuitionEligible,
  ).length;
  const totalCoursesCount = getAllPrograms().length;
  const hasActiveFilters = Boolean(
    selectedStrand ||
      selectedProgram ||
      selectedInstitution ||
      selectedProvince ||
      selectedSector ||
      selectedStatus ||
      searchQuery.trim(),
  );

  return (
    <section className="mx-auto max-w-5xl px-4 pt-6 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'Schools' },
        ]}
        backLabel="Back to Home"
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Dark Espresso School Directory Masthead */}
      <div className="ios-glass-dark relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2D1A0E] via-[#3A2312] to-[#4A2E1A] p-5 sm:p-7 text-[#FFFDF9] shadow-[0_18px_40px_-18px_rgba(35,23,16,0.48)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 86% 24%, rgba(253, 230, 138, 0.16) 0%, rgba(202, 138, 4, 0.08) 42%, transparent 74%)',
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#FDE68A]"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#FDE68A]">
              <Building2 className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
              <span>University &amp; College Directory · Region III</span>
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.025em] text-[#FFFDF9] sm:text-4xl">
              Bataan &amp; Pampanga School Directory
            </h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#F5E6D3]/90">
              Compare verified tuition estimates, free-tuition public campuses, admissions contacts, campus branches, and commute fares from Abucay.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:min-w-[310px]">
            <div className="rounded-2xl border border-[#FDE68A]/20 bg-[#1F1209]/55 px-3 py-2.5 text-center">
              <p className="font-display text-lg sm:text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                {allActiveInstitutions.length}
              </p>
              <p className="text-[10px] sm:text-[11px] font-semibold text-[#F5E6D3]/80">
                Schools
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE68A]/20 bg-[#1F1209]/55 px-3 py-2.5 text-center">
              <p className="font-display text-lg sm:text-xl font-extrabold text-[#86EFAC] tabular-nums">
                {freeTuitionCount}
              </p>
              <p className="text-[10px] sm:text-[11px] font-semibold text-[#F5E6D3]/80">
                Free Tuition
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE68A]/20 bg-[#1F1209]/55 px-3 py-2.5 text-center">
              <p className="font-display text-lg sm:text-xl font-extrabold text-[#F4B400] tabular-nums">
                {totalCoursesCount}
              </p>
              <p className="text-[10px] sm:text-[11px] font-semibold text-[#F5E6D3]/80">
                Courses
              </p>
            </div>
          </div>
        </div>

        {/* Clean Minimalist 3-Column Quick Utility Links */}
        <div className="relative z-10 mt-5 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() =>
              onOpenCommute(
                selectedInstitution || 'bpsu',
                detailBranch?.id,
              )
            }
            className="flex min-h-[50px] items-center justify-between gap-2.5 rounded-xl border border-[#D99B00] bg-[#F4B400] px-4 py-2.5 text-left text-[#3B2312] shadow-[0_2px_0_#A87400] transition-colors hover:bg-[#FFC41C] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Bus className="h-4 w-4 shrink-0 text-[#3B2312]" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold">
                  Commute &amp; Fares
                </span>
                <span className="block truncate text-[10px] font-medium text-[#4A2E1A]">
                  Jeep &amp; bus estimates
                </span>
              </span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#3B2312]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenAdmissionGuide({
                schoolName: activeInstitutionObj?.name,
              })
            }
            className="flex min-h-[50px] items-center justify-between gap-2.5 rounded-xl border border-[#FDE68A]/25 bg-[#FFFDF9] px-4 py-2.5 text-left text-[#3B2312] shadow-[0_2px_0_#C9B396] transition-colors hover:bg-[#FFFBEB] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <FileText className="h-4 w-4 shrink-0 text-[#9A6B00]" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold">
                  How to Apply &amp; LOI
                </span>
                <span className="block truncate text-[10px] font-medium text-[#6B5342]">
                  Docs &amp; sample letter
                </span>
              </span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'tesda',
                strandId: selectedStrand || undefined,
              })
            }
            className="flex min-h-[50px] items-center justify-between gap-2.5 rounded-xl border border-[#FDE68A]/25 bg-[#FFFDF9] px-4 py-2.5 text-left text-[#3B2312] shadow-[0_2px_0_#C9B396] transition-colors hover:bg-[#FFFBEB] cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <GraduationCap className="h-4 w-4 shrink-0 text-[#9A6B00]" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold">
                  TESDA NC II / III
                </span>
                <span className="block truncate text-[10px] font-medium text-[#6B5342]">
                  Free trade &amp; skills track
                </span>
              </span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Single-Row Crisp 3-Tab Switcher (never wraps onto 2 awkward lines) */}
      <div className="mt-5">
        <div
          role="tablist"
          aria-label="Directory View"
          className="ios-glass-soft mx-auto grid w-full max-w-xl grid-cols-3 gap-1.5 rounded-2xl p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'offerings'}
            onClick={() => handleTabSwitch('offerings')}
            className={`min-h-[44px] rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap truncate transition-colors ${
              activeTab === 'offerings'
                ? 'border border-[#D99B00] bg-[#F4B400] text-[#231710] shadow-xs'
                : 'border border-transparent text-[#5C4738] hover:text-[#3B2312]'
            }`}
          >
            Course Offerings
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'institutions'}
            onClick={() => handleTabSwitch('institutions')}
            className={`min-h-[44px] rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap truncate transition-colors ${
              activeTab === 'institutions'
                ? 'border border-[#D99B00] bg-[#F4B400] text-[#231710] shadow-xs'
                : 'border border-transparent text-[#5C4738] hover:text-[#3B2312]'
            }`}
          >
            Schools ({allActiveInstitutions.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'school-detail'}
            onClick={() => handleTabSwitch('school-detail')}
            className={`min-h-[44px] rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap truncate transition-colors ${
              activeTab === 'school-detail'
                ? 'border border-[#D99B00] bg-[#F4B400] text-[#231710] shadow-xs'
                : 'border border-transparent text-[#5C4738] hover:text-[#3B2312]'
            }`}
          >
            {activeInstitutionObj
              ? `Profile: ${activeInstitutionObj.name.split('(')[0].trim().slice(0, 12)}`
              : 'School Profile'}
          </button>
        </div>
      </div>

      {/* TAB 3: DEDICATED SCHOOL PROFILE, CONTACTS, REQUIREMENTS & FARES */}
      {activeTab === 'school-detail' && detailInstitution && detailSupport && detailCommute ? (
        <div className="mt-6 space-y-6">
          {/* Top Bar: Back + School Switcher */}
          <div className="ios-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <button
              type="button"
              onClick={() => handleTabSwitch('institutions')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/18 bg-[#FAF4E8] px-4 py-2 text-xs font-bold text-[#231710] hover:border-[#D99B00]"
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
          <div className="ios-card rounded-[26px] border-2 border-[#D99B00]/55 p-5 sm:p-7">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-[0.06em] text-[#9A6B00]">
              <span>
                {detailProvince} · {detailInstitution.sector}
              </span>
              <span className="text-[#C7B39B]" aria-hidden="true">·</span>
              <span
                className={
                  detailSupport.isFreeTuitionEligible
                    ? 'text-[#166534]'
                    : 'text-[#5C4738]'
                }
              >
                {detailSupport.tuitionBadge}
              </span>
              <span className="text-[#C7B39B]" aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 ${
                  isDetailClosed ? 'text-[#B45309]' : 'text-[#5C4738]'
                }`}
              >
                {isDetailClosed && (
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{statusLabel(detailVerificationStatus)}</span>
              </span>
              {detailInstitution.ladderizedTrack?.isLadderized && (
                <>
                  <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#166534]">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ladderized (Diploma → Degree)</span>
                  </span>
                </>
              )}
            </p>

            <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.025em] text-[#231710] sm:text-3xl">
              {detailInstitution.name}
              {detailBranch ? ` — ${detailBranch.shortName}` : ''}
            </h2>

            <p className="mt-2 flex items-start gap-2 text-sm text-[#433227]">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]"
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
                      className="min-h-[40px] rounded-xl border border-[#5C3A21]/18 bg-white px-3 py-1.5 text-xs font-semibold text-[#231710]"
                    >
                      {detailInstitution.campuses.map((campus) => (
                        <option key={campus.id} value={campus.id}>
                          {campus.name} ({campus.province})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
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
                        className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isSelected
                            ? 'border border-[#D99B00] bg-[#F4B400] text-[#231710] shadow-xs font-bold'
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
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#4A2E1A] bg-[#4A2E1A] px-4.5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFDF9] transition-colors hover:bg-[#3E2616]"
                >
                  <Globe className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
                  <span>Official Website</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#E5D9C5] bg-[#FAF4E8] px-4.5 py-2.5 text-xs font-semibold text-[#5C4738]">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>{detailWebsiteLabel}</span>
                </span>
              )}

              {detailInstitution.facebookUrl && (
                <a
                  href={detailInstitution.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#1466D1] bg-[#1877F2] px-4.5 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors hover:bg-[#1466D1]"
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
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#D99B00] bg-[#F4B400] px-4.5 py-2.5 text-xs sm:text-sm font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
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
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#D99B00]/70 bg-[#FFFBEB] px-4.5 py-2.5 text-xs sm:text-sm font-bold text-[#4A2E1A] transition-colors hover:bg-[#FFF6D6]"
                >
                  <Bus className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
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
            <div className="ios-card relative overflow-hidden lg:col-span-5 rounded-[24px] p-5 sm:p-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-2.5 opacity-30"
              >
                <JotaroBadgeIcon className="h-5 w-5" />
              </span>
              <div className="flex items-center gap-2 border-b border-[#5C3A21]/10 pb-3.5">
                <Phone className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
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
                        <Phone className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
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
                        <Mail className="h-3.5 w-3.5 text-[#9A6B00] shrink-0" aria-hidden="true" />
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
            <div className="ios-card lg:col-span-7 rounded-[24px] p-5 sm:p-6">
              <div className="flex items-center gap-2 border-b border-[#5C3A21]/10 pb-3.5">
                <GraduationCap className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#231710]">
                  How to Get In &amp; Requirements
                </h3>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-[#D99B00]/35 bg-[#FFFBEB] p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-[#9A6B00]">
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
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                        aria-hidden="true"
                      />
                      <span className="leading-snug">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-xl border border-[#E5D9C5] bg-[#FAF7F2] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-[#5C3A21]">
                    Tuition &amp; Financial Assistance ({detailSupport.tuitionBadge})
                  </p>
                  <span className="font-bold text-[#3B2312]">
                    {detailSupport.tuitionEstimate}
                  </span>
                </div>
                <p className="mt-1.5 leading-relaxed text-[#433227]">
                  {detailSupport.tuitionNote}
                </p>
                {detailSupport.admissionsNotes && (
                  <p className="mt-1.5 leading-relaxed font-medium text-[#5C3A21]">
                    <strong>Admissions Tip:</strong> {detailSupport.admissionsNotes}
                  </p>
                )}
                {detailSupport.usefulInfo.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-[#D99B00]/25 pt-2 text-[#231710]">
                    {detailSupport.usefulInfo.map((info) => (
                      <li key={info} className="flex items-start gap-1.5">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                          aria-hidden="true"
                        />
                        <span className="leading-snug">{info}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {detailSupport.scholarshipTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {detailSupport.scholarshipTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D99B00]/45 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#9A6B00]"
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
            <div className="ios-card rounded-[24px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5C3A21]/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <Bus className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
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
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D99B00] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#4A2E1A] hover:bg-[#FFF6D6]"
                  >
                    <span>Change Starting Town / GPS</span>
                  </button>

                  <a
                    href={detailCommute.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D99B00] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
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
                    <Wallet className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                    <span>One-Way Student Fare (20% Off)</span>
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[#231710] tabular-nums">
                    {detailCommute.studentFareRange}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#9A6B00] tabular-nums">
                    Round-Trip: {detailCommute.roundTripStudentFareRange}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5C4738] tabular-nums">
                    Regular One-Way: {detailCommute.regularFareRange}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#756153]">
                    <Clock className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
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
                    <span className="mt-1.5 inline-flex rounded-lg border border-[#D99B00]/45 bg-[#FFFBEB] px-2.5 py-0.5 text-xs font-bold text-[#9A6B00]">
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
          <div className="ios-card rounded-[24px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5C3A21]/10 pb-3.5">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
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
                      className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-4 text-left transition-colors hover:border-[#D99B00] hover:bg-white"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#9A6B00]">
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
          <div className="ios-card mt-6 rounded-2xl p-5">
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
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      activeTab === 'offerings'
                        ? 'Search university, city/campus, course, or dentistry...'
                        : 'Search school name, city/municipality, tuition, or note...'
                    }
                    className="block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/16 bg-[#FAF4E8] py-2 pr-11 pl-10 text-sm text-[#231710] placeholder:text-[#756153]"
                  />
                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#FAF4E8] text-[#5C3A21] hover:bg-[#F4B400] hover:text-[#231710]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleReset}
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-bold whitespace-nowrap transition-colors ${
                    hasActiveFilters
                      ? 'border-[#D99B00] bg-[#F4B400] text-[#231710] hover:bg-[#FFC41C]'
                      : 'border-[#E5D9C5] bg-[#FAF4E8] text-[#4A2E1A] hover:border-[#D99B00] hover:bg-[#FFFBEB]'
                  }`}
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{hasActiveFilters ? 'Clear All Filters' : 'Reset Filters'}</span>
                </motion.button>
              </div>
            </div>
          </div>

          {activeTab === 'offerings' && activeInstitutionObj && (
            <div className="ios-glass-soft mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#3B2312]">
                <Building2 className="h-4 w-4 shrink-0 text-[#9A6B00]" aria-hidden="true" />
                <span>
                  Filtered by school:{' '}
                  <strong>{activeInstitutionObj.name}</strong> ({activeInstitutionObj.province} · {activeInstitutionObj.sector})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenSchoolDetail(activeInstitutionObj.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D99B00] bg-[#F4B400] px-3.5 py-2 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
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
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#5C3A21] border border-[#5C3A21]/15 hover:bg-[#FAF7F2]"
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
                    className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#D99B00] bg-[#F4B400] px-5 py-2.5 text-sm font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
                  >
                    Reset Directory Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-4 grid gap-5 md:grid-cols-2">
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
                          className="ios-card flex flex-col justify-between overflow-hidden rounded-2xl transition-colors duration-150 hover:border-[#D99B00]"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1 w-full shrink-0 ${
                              isPublic
                                ? 'bg-[#F4B400]'
                                : 'bg-[#5C3A21]/55'
                            }`}
                          />
                          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                          <div>
                            {/* Full-width single-line metadata kicker (zero crushed columns) */}
                            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#9A6B00]">
                              <span>{strand.code} · {entry.province} · {entry.sector}</span>
                              <span className="text-[#C7B39B]" aria-hidden="true">·</span>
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
                                    : 'Verified Listing'}
                              </span>
                              {instObj?.ladderizedTrack?.isLadderized && (
                                <>
                                  <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 text-[#166534]">
                                    <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    <span>Ladderized</span>
                                  </span>
                                </>
                              )}
                            </p>

                            <p className="mt-1.5 font-sans text-xs font-semibold text-[#5C4738]">
                              {program.name}
                            </p>

                            <h2 className="mt-1 w-full font-display text-lg sm:text-xl font-extrabold leading-snug tracking-[-0.02em] text-[#231710]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenSchoolDetail(
                                    entry.institutionId,
                                    entry.branchIds?.[0],
                                  )
                                }
                                className="text-left hover:text-[#9A6B00] hover:underline cursor-pointer"
                              >
                                {entry.universityName}
                              </button>
                            </h2>

                            <dl className="mt-4 space-y-3 text-sm">
                              <div className="flex items-start gap-2 rounded-xl bg-[#FAF4E8] p-3">
                                <MapPin
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]"
                                  aria-hidden="true"
                                />
                                <div className="min-w-0 flex-1">
                                  <dt className="text-xs font-semibold text-[#756153]">
                                    Campus / Location
                                  </dt>
                                  <dd className="text-xs text-[#231710] mt-0.5 leading-relaxed">
                                    {entry.location}
                                  </dd>
                                </div>
                              </div>

                              {support && (
                                <div className="rounded-xl border border-[#5C3A21]/10 bg-[#FAF7F2] px-3 py-2.5 text-xs space-y-1">
                                  <p className="font-bold text-[#231710]">
                                    <span className="text-[#9A6B00]">Tuition / Fees:</span>{' '}
                                    {support.tuitionEstimate}
                                  </p>
                                  <p className="flex items-center gap-1.5 text-[#5C4738]">
                                    <Calendar
                                      className="h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      Admissions: {support.applicationWindow}
                                    </span>
                                  </p>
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
                                <div className="min-w-0 flex-1">
                                  <dt className="text-xs font-semibold text-[#756153]">
                                    Official Links, Email &amp; Commute
                                  </dt>
                                  <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                    {entry.officialWebsiteUrl ? (
                                      <a
                                        href={entry.officialWebsiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/18 bg-[#FAF4E8] px-3 py-1.5 font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white"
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
                                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#0F54B5] bg-[#1877F2] px-3 py-1.5 font-bold text-white transition-colors hover:bg-[#1466D1]"
                                        >
                                          <span>Facebook</span>
                                          <ExternalLink
                                            className="h-3 w-3"
                                            aria-hidden="true"
                                          />
                                        </a>
                                      )}

                                    {instObj?.contactInfo?.email && (
                                      <a
                                        href={`mailto:${instObj.contactInfo.email}`}
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-3 py-1.5 font-semibold text-[#5C3A21] hover:border-[#D99B00]"
                                      >
                                        <Mail className="h-3 w-3 text-[#9A6B00]" aria-hidden="true" />
                                        <span>Email</span>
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
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D99B00] bg-[#FFFBEB] px-3 py-1.5 font-bold text-[#5C3A21] hover:bg-[#F4B400]"
                                      >
                                        <Bus
                                          className="h-3.5 w-3.5"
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

                          <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#5C3A21]/[0.1] pt-4 sm:grid-cols-[1fr_auto]">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenSchoolDetail(
                                  entry.institutionId,
                                  entry.branchIds?.[0],
                                )
                              }
                              className="inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-[#D99B00] bg-[#F4B400] px-4 py-2.5 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
                            >
                              <span>School Profile &amp; Apply</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0"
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
                              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E5D9C5] bg-[#FAF4E8] px-4 py-2.5 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white"
                            >
                              <span>Course Guide</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0"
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
                        className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#D99B00] bg-[#FFFBEB] px-6 py-2.5 text-sm font-bold text-[#3B2312] transition-colors hover:bg-[#F4B400]"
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
                    className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#D99B00] bg-[#F4B400] px-5 py-2.5 text-sm font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
                  >
                    Reset Directory Filters
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid gap-5 md:grid-cols-2">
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
                        className="ios-card flex flex-col justify-between overflow-hidden rounded-2xl transition-colors duration-150 hover:border-[#D99B00]"
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1 w-full shrink-0 ${
                            isPublic
                              ? 'bg-[#F4B400]'
                              : 'bg-[#5C3A21]/55'
                          }`}
                        />
                        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          {/* Full-width single metadata line — eliminates narrow squeezed word wrap bug */}
                          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#9A6B00]">
                            <span>{cardProvince} · {inst.sector}</span>
                            <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                            <span
                              className={
                                support.isFreeTuitionEligible
                                  ? 'text-[#166534]'
                                  : 'text-[#5C4738]'
                              }
                            >
                              {support.isFreeTuitionEligible
                                ? 'Possible RA 10931'
                                : 'Private Tuition'}
                            </span>
                            {inst.ladderizedTrack?.isLadderized && (
                              <>
                                <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-[#166534]">
                                  <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>Ladderized Track</span>
                                </span>
                              </>
                            )}
                            <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold normal-case tracking-normal ${
                                isClosedFlag ? 'text-[#B45309]' : 'text-[#5C4738]'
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
                          </p>

                          <h2 className="mt-1.5 w-full font-display text-lg sm:text-xl font-extrabold leading-snug tracking-[-0.02em] text-[#231710]">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenSchoolDetail(inst.id, activeBranch?.id)
                              }
                              className="text-left hover:text-[#9A6B00] hover:underline cursor-pointer"
                            >
                              {inst.name}
                            </button>
                          </h2>

                          <dl className="mt-4 space-y-3 text-sm">
                            <div className="rounded-xl bg-[#FAF4E8] p-3 space-y-2.5">
                              {campuses.length > 1 && (
                                <div className="space-y-1.5 border-b border-[#5C3A21]/[0.08] pb-2.5">
                                  <label
                                    htmlFor={`card-branch-${inst.id}`}
                                    className="block text-[11px] font-bold uppercase tracking-wider text-[#9A6B00] tabular-nums"
                                  >
                                    Select Campus ({campuses.length} branches)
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
                                    className="block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/18 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#231710]"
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
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]"
                                  aria-hidden="true"
                                />
                                <div className="min-w-0 flex-1">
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

                            {/* Tuition Estimate + Admissions Window + Public Perks */}
                            <div className="rounded-xl border border-[#EDE3D4] bg-[#FAF7F2] p-3 text-xs space-y-1.5">
                              <div className="flex items-start gap-1.5">
                                <Wallet
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                                  aria-hidden="true"
                                />
                                <p className="font-bold text-[#3B2312]">
                                  <span className="text-[#9A6B00]">Tuition / Cost:</span>{' '}
                                  {support.tuitionEstimate}
                                </p>
                              </div>
                              <p className="flex items-start gap-1.5 text-[#5C4738]">
                                <Calendar
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Admissions: {support.applicationWindow}
                                </span>
                              </p>
                              {support.usefulInfo.length > 0 && (
                                <p className="flex items-start gap-1.5 text-[#433227]">
                                  <Sparkles
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                                    aria-hidden="true"
                                  />
                                  <span className="leading-snug">{support.usefulInfo[0]}</span>
                                </p>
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
                              <div className="min-w-0 flex-1">
                                <dt className="text-xs font-semibold text-[#756153]">
                                  Official Links, Contact &amp; Commute
                                </dt>
                                <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                  {cardWebsiteUrl ? (
                                    <a
                                      href={cardWebsiteUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/18 bg-[#FAF4E8] px-3 py-1.5 font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white"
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
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#0F54B5] bg-[#1877F2] px-3 py-1.5 font-bold text-white transition-colors hover:bg-[#1466D1]"
                                      >
                                        <span>Facebook</span>
                                        <ExternalLink
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                      </a>
                                    )}

                                  {(activeBranch?.contactInfo?.email ?? inst.contactInfo?.email) && (
                                    <a
                                      href={`mailto:${activeBranch?.contactInfo?.email ?? inst.contactInfo?.email}`}
                                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-3 py-1.5 font-semibold text-[#5C3A21] hover:border-[#D99B00]"
                                    >
                                      <Mail className="h-3 w-3 text-[#9A6B00]" aria-hidden="true" />
                                      <span>Email</span>
                                    </a>
                                  )}

                                  {(activeBranch?.contactInfo?.phone ?? inst.contactInfo?.phone) && (
                                    <a
                                      href={`tel:${(activeBranch?.contactInfo?.phone ?? inst.contactInfo?.phone ?? '').replace(/[^+\d]/g, '')}`}
                                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-3 py-1.5 font-semibold text-[#5C3A21] hover:border-[#D99B00]"
                                    >
                                      <Phone className="h-3 w-3 text-[#9A6B00]" aria-hidden="true" />
                                      <span>Call</span>
                                    </a>
                                  )}

                                  {!isClosedFlag && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenCommute(inst.id, activeBranch?.id)
                                      }
                                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D99B00] bg-[#FFFBEB] px-3 py-1.5 font-bold text-[#5C3A21] hover:bg-[#F4B400]"
                                    >
                                      <Bus
                                        className="h-3.5 w-3.5"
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

                        <div className="mt-5 border-t border-[#5C3A21]/[0.1] pt-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSchoolDetail(inst.id, activeBranch?.id)
                            }
                            className="inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-[#D99B00] bg-[#F4B400] px-4 py-2.5 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC41C]"
                          >
                            <span>Open School Profile, Contacts &amp; Apply</span>
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              {offeredCount > 0 && (
                                <span className="rounded-md bg-[#4A2E1A]/10 px-2 py-0.5 text-[11px] font-bold text-[#231710] tabular-nums">
                                  {offeredCount} {offeredCount === 1 ? 'course' : 'courses'}
                                </span>
                              )}
                              <ArrowRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </span>
                          </button>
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
