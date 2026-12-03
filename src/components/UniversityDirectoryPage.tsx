import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Bus,
  Calendar,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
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
  getAllPrograms,
  getAllStrands,
  getInstitutionById,
  getInstitutionProgramCount,
  getProgramById,
  getProgramAvailabilitySummary,
  getProgramsByStrand,
} from '../utils/directory';
import { getInstitutionSupportProfile } from '../utils/pathwaysExtras';
import { Breadcrumbs } from './Breadcrumbs';

interface UniversityDirectoryPageProps {
  initialProgramId?: string;
  initialStrandId?: StrandId;
  initialInstitutionId?: string;
  initialTab?: 'offerings' | 'institutions';
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: (institutionId: string) => void;
  onOpenAdmissionGuide: (opts: { schoolName?: string }) => void;
}

const OFFERINGS_PAGE_SIZE = 24;

export function UniversityDirectoryPage({
  initialProgramId,
  initialStrandId,
  initialInstitutionId,
  initialTab,
  onNavigate,
  onOpenCommute,
  onOpenAdmissionGuide,
}: UniversityDirectoryPageProps) {
  const [activeTab, setActiveTab] = useState<'offerings' | 'institutions'>(
    initialTab ?? 'offerings',
  );
  const [selectedStrand, setSelectedStrand] = useState<StrandId | ''>(
    initialStrandId ?? '',
  );
  const [selectedProgram, setSelectedProgram] = useState<string>(
    initialProgramId ?? '',
  );
  const [selectedInstitution, setSelectedInstitution] = useState<string>(
    initialInstitutionId ?? '',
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
    setActiveTab(initialTab ?? 'offerings');
    setVisibleOfferingsCount(OFFERINGS_PAGE_SIZE);
  }, [initialProgramId, initialStrandId, initialInstitutionId, initialTab]);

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

  const handleTabSwitch = (nextTab: 'offerings' | 'institutions') => {
    setActiveTab(nextTab);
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

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'University Directory' },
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
          Nearby University Directory
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5C4738]">
          Filter college offerings by previous SHS pathway, course, province, or sector, or browse all Bataan &amp; Pampanga schools.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenCommute(selectedInstitution || 'bpsu')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-[#D99B00]/45 bg-[#FEF7E0] px-4 py-2 text-xs font-semibold text-[#8A5300] hover:bg-[#F4B400]/25"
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
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl ios-card px-4 py-2 text-xs font-semibold text-[#231710] hover:border-[#D99B00]"
          >
            <FileText className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
            <span>How to Apply &amp; Letter</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'tesda',
                strandId: selectedStrand || undefined,
              })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl ios-card px-4 py-2 text-xs font-semibold text-[#231710] hover:border-[#D99B00]"
          >
            <span>TESDA NC II / III Directory</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Centered Segmented View Switcher */}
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
                ? 'bg-[#F4B400]/35 border border-[#D99B00]/50 text-[#231710] shadow-sm'
                : 'text-[#5C4738] hover:text-[#231710] border border-transparent'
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
                ? 'bg-[#F4B400]/35 border border-[#D99B00]/50 text-[#231710] shadow-sm'
                : 'text-[#5C4738] hover:text-[#231710] border border-transparent'
            }`}
          >
            Bataan &amp; Pampanga Institutions
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 rounded-[26px] ios-glass p-5">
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
                  className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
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
                  className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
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
                className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
              >
                <option value="">All Institutional Records</option>
                <option value="Collected Program Listing">
                  Collected Program Listing (course listing collected)
                </option>
                <option value="Official Program Page Verified">Official Program Page Verified</option>
                <option value="CHED Region III Registry Listed">
                  CHED Region III Registry Listed (institutional listing confirmed; course details may still need checking)
                </option>
                <option value="CHED HEI Directory Listed">
                  CHED HEI Directory Listed (institution listed; degree programs not yet confirmed)
                </option>
                <option value="Supplemental Lead (Verify Before Publishing)">
                  Supplemental Lead (Verify Before Publishing)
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
              className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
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
              className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm text-[#231710]"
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
                className="block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/14 bg-white py-2 pr-3 pl-10 text-sm text-[#231710] placeholder:text-[#756153]"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={handleReset}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#5C3A21]/14 bg-white px-3 py-2 text-sm font-semibold text-[#231710] whitespace-nowrap transition-colors hover:bg-[#FAF7F2]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </motion.button>
          </div>
        </div>
      </div>

      {activeTab === 'offerings' && activeInstitutionObj && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D99B00]/35 bg-[#FEF7E0] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#231710]">
            <Building2 className="h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
            <span>
              Filtered by school:{' '}
              <strong>{activeInstitutionObj.name}</strong> ({activeInstitutionObj.province} · {activeInstitutionObj.sector})
            </span>
          </div>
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
            className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#5C3A21] border border-[#5C3A21]/12 hover:bg-[#FAF7F2]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show All Schools</span>
          </button>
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
            <div className="mt-6 rounded-[26px] ios-glass p-10 text-center">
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
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#5C3A21] px-4 py-2 text-sm font-medium text-white"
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
                    instObj?.verificationStatus === 'Reported Closed / Unverified';

                  return (
                    <article
                      key={entry.id}
                      className="flex flex-col justify-between rounded-[24px] border border-[#5C3A21]/14 bg-white p-6 shadow-[0_10px_26px_-14px_rgba(35,23,16,0.14)] transition-colors hover:border-[#D99B00]/65"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-sans font-semibold text-[#8A5300]">
                            {strand.code} · {program.name}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {support && (
                              <span
                                className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold border ${
                                  support.isFreeTuitionEligible
                                    ? 'border-[#15803D]/25 bg-[#F0FDF4] text-[#166534]'
                                    : 'border-[#5C3A21]/15 bg-[#FAF7F2] text-[#5C3A21]'
                                }`}
                              >
                                {support.isFreeTuitionEligible
                                  ? 'Potential RA 10931 Coverage — Verify'
                                  : 'Scholarships'}
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${
                                isPublic
                                  ? 'border-[#D99B00]/40 bg-[#FEF7E0] text-[#8A5300]'
                                  : 'border-[#5C3A21]/15 bg-[#FAF7F2] text-[#5C3A21]'
                              }`}
                            >
                              {entry.province} · {entry.sector}
                            </span>
                            <span className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[10px] font-semibold border ${entry.isPendingVerification ? 'border-[#B45309]/20 bg-[#FFF7ED] text-[#9A3412]' : 'border-[#15803D]/20 bg-[#F0FDF4] text-[#166534]'}`}>
                              {entry.isPendingVerification ? 'Confirm campus offering' : 'Official program page checked'}
                            </span>
                          </div>
                        </div>

                        <h2 className="mt-3 font-display text-xl font-bold tracking-[-0.02em] text-[#231710]">
                          {entry.universityName}
                        </h2>

                        <dl className="mt-4 space-y-3 text-sm">
                          <div className="flex items-start gap-2 rounded-xl bg-[#FAF7F2] p-3">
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
                                <span>Admissions: {support.applicationWindow}</span>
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
                                Official Website &amp; Commute
                              </dt>
                              <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                {entry.officialWebsiteUrl ? (
                                  <a
                                    href={entry.officialWebsiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#5C3A21]/14 bg-[#FAF7F2] px-2.5 py-1 font-semibold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white hover:text-[#8A5300]"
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

                                {(() => {
                                  const owner = getInstitutionById(entry.institutionId);
                                  const fb = owner?.facebookUrl;
                                  if (!fb || fb === entry.officialWebsiteUrl) return null;
                                  return (
                                    <a
                                      href={fb}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`${owner.name} on Facebook`}
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#1877F2]/25 bg-[#1877F2]/[0.08] px-2.5 py-1 font-semibold text-[#1458B8] transition-colors hover:bg-[#1877F2]/15"
                                    >
                                      <span>Facebook</span>
                                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                  );
                                })()}

                                {!isClosed && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenCommute(entry.institutionId)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#D99B00]/45 bg-[#FEF7E0] px-2.5 py-1 font-semibold text-[#8A5300] hover:bg-[#F4B400]/25"
                                  >
                                    <Bus className="h-3 w-3" aria-hidden="true" />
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
                            onNavigate({
                              view: 'program-detail',
                              programId: program.id,
                            })
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#5C3A21] hover:text-[#8A5300] hover:underline"
                        >
                          <span>View {program.name} Course Guide</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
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
                      setVisibleOfferingsCount((prev) => prev + OFFERINGS_PAGE_SIZE)
                    }
                    className="inline-flex min-h-[44px] items-center justify-center rounded-2xl ios-card px-5 py-2.5 text-sm font-semibold text-[#231710] hover:border-[#D99B00]"
                  >
                    Show More Offerings (
                    {filteredEntries.length - visibleEntries.length} remaining)
                  </motion.button>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4738]">
            <span>
              Institutions in Bataan &amp; Pampanga (collected listings &amp; supplemental leads)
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
            <div className="mt-6 rounded-[26px] ios-glass p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#231710]">
                No matching institutions found
              </p>
              <p className="mt-2 text-sm text-[#5C4738]">
                Try clearing your search keyword or resetting the filters.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#5C3A21] px-4 py-2 text-sm font-medium text-white"
              >
                Reset Directory Filters
              </button>
            </div>
          ) : (
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {filteredInstitutions.map((inst) => {
                const isClosedFlag =
                  inst.verificationStatus === 'Reported Closed / Unverified';
                const offeredCount = getInstitutionProgramCount(inst.id);
                const isPublic = inst.sector === 'Public';
                const support = getInstitutionSupportProfile(inst);

                return (
                  <article
                    key={inst.id}
                    className="flex flex-col justify-between rounded-[24px] border border-[#5C3A21]/14 bg-white p-6 shadow-[0_10px_26px_-14px_rgba(35,23,16,0.14)] transition-colors hover:border-[#D99B00]/65"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${
                              isPublic
                                ? 'border-[#D99B00]/40 bg-[#FEF7E0] text-[#8A5300]'
                                : 'border-[#5C3A21]/15 bg-[#FAF7F2] text-[#5C3A21]'
                            }`}
                          >
                            {inst.province} · {inst.sector}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold border ${
                              support.isFreeTuitionEligible
                                ? 'border-[#15803D]/25 bg-[#F0FDF4] text-[#166534]'
                                : 'border-[#5C3A21]/15 bg-[#FAF7F2] text-[#5C3A21]'
                            }`}
                          >
                            {support.isFreeTuitionEligible
                              ? 'Potential RA 10931 Coverage — Verify'
                              : support.tuitionBadge}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            isClosedFlag ? 'text-[#B45309]' : 'text-[#5C4738]'
                          }`}
                        >
                          {isClosedFlag && (
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>{inst.verificationStatus}</span>
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-xl font-bold tracking-[-0.02em] text-[#231710]">
                        {inst.name}
                      </h2>

                      <dl className="mt-4 space-y-3 text-sm">
                        <div className="flex items-start gap-2 rounded-xl bg-[#FAF7F2] p-3">
                          <MapPin
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="text-xs font-semibold text-[#756153]">
                              Location
                            </dt>
                            <dd className="text-xs text-[#231710] mt-0.5 leading-relaxed">
                              {inst.location}
                            </dd>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C4738]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="h-3.5 w-3.5 shrink-0 text-[#8A5300]"
                              aria-hidden="true"
                            />
                            <span>Admissions: {support.applicationWindow}</span>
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

                        {inst.summary && (
                          <div className="pt-1">
                            <dt className="text-xs font-semibold text-[#756153]">
                              School Overview &amp; Verified Notes
                            </dt>
                            <dd className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                              {inst.summary}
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
                              Official Website &amp; Commute
                            </dt>
                            <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                              {inst.websiteUrl ? (
                                <a
                                  href={inst.websiteUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#5C3A21]/14 bg-[#FAF7F2] px-2.5 py-1 font-semibold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-white hover:text-[#8A5300]"
                                >
                                  <span>{inst.websiteLabel}</span>
                                  <ExternalLink
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : (
                                <span className="font-sans text-xs text-[#5C4738]">
                                  {inst.websiteLabel}
                                </span>
                              )}

                              {inst.facebookUrl && inst.facebookUrl !== inst.websiteUrl && (
                                <a
                                  href={inst.facebookUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${inst.name} on Facebook`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#1877F2]/25 bg-[#1877F2]/[0.08] px-2.5 py-1 font-semibold text-[#1458B8] transition-colors hover:bg-[#1877F2]/15"
                                >
                                  <span>Facebook</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              )}

                              {!isClosedFlag && (
                                <button
                                  type="button"
                                  onClick={() => onOpenCommute(inst.id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#D99B00]/45 bg-[#FEF7E0] px-2.5 py-1 font-semibold text-[#8A5300] hover:bg-[#F4B400]/25"
                                >
                                  <Bus className="h-3 w-3" aria-hidden="true" />
                                  <span>Commute &amp; Fare</span>
                                </button>
                              )}
                            </dd>
                          </div>
                        </div>
                      </dl>
                    </div>

                    {offeredCount > 0 && (
                      <div className="mt-5 flex items-center justify-between border-t border-[#5C3A21]/[0.1] pt-4">
                        <span className="font-sans text-xs font-semibold text-[#5C4738] tabular-nums">
                          Offers {offeredCount} listed {offeredCount === 1 ? 'course' : 'courses'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({
                              view: 'universities',
                              institutionId: inst.id,
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C3A21] hover:text-[#8A5300] hover:underline"
                        >
                          <span>View Courses Offered Here</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
