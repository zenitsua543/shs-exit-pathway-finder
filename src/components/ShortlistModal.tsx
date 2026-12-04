import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS } from '../utils/motion';
import {
  ArrowRight,
  Bookmark,
  Bus,
  Check,
  Columns2,
  Copy,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppRoute,
  CollegeProgram,
  InstitutionProfile,
  StrandId,
} from '../types/directory';
import {
  getAllStrands,
  getInstitutionById,
  getProgramById,
  getProgramAvailabilitySummary,
  getProgramOfferingCounts,
} from '../utils/directory';
import {
  ORIGIN_PRESETS,
  buildCommutePlanForBranch,
  formatFamilyPlanText,
  getInstitutionSupportProfile,
  getProgramCareerAndLicenseNote,
} from '../utils/pathwaysExtras';
import { copyTextSafely } from '../utils/features';
import {
  resolvePreferredBranch,
  resolvePreferredSchool,
} from './PrintableFamilySummary';

interface ShortlistModalProps {
  isOpen: boolean;
  savedIds: string[];
  studentTrack: StrandId;
  selectedPresetId: string;
  customOrigin: string;
  selectedSchoolByProgram: Record<string, string>;
  selectedBranchByProgram: Record<string, string>;
  onChangeTrack: (track: StrandId) => void;
  onChangeOrigin: (presetId: string, customOrigin: string) => void;
  onSelectSchoolForProgram: (programId: string, institutionId: string) => void;
  onSelectBranchForProgram: (programId: string, branchId: string) => void;
  onOpenCommute: (institutionId: string, branchId?: string) => void;
  onClose: () => void;
  onRemove: (programId: string) => void;
  onClearAll: () => void;
  onNavigate: (route: AppRoute) => void;
}

type ShortlistTab = 'saved' | 'compare' | 'print';

export function ShortlistModal({
  isOpen,
  savedIds,
  studentTrack,
  selectedPresetId,
  customOrigin,
  selectedSchoolByProgram,
  selectedBranchByProgram,
  onChangeTrack,
  onChangeOrigin,
  onSelectSchoolForProgram,
  onSelectBranchForProgram,
  onOpenCommute,
  onClose,
  onRemove,
  onClearAll,
  onNavigate,
}: ShortlistModalProps) {
  const [activeTab, setActiveTab] = useState<ShortlistTab>('saved');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const strands = getAllStrands();
  const savedPrograms = savedIds
    .map((id) => getProgramById(id))
    .filter((p): p is CollegeProgram => Boolean(p));

  const getActiveSchoolsForProgram = (
    program: CollegeProgram,
  ): InstitutionProfile[] =>
    program.offerings
      .map((o) => getInstitutionById(o.institutionId))
      .filter((inst): inst is InstitutionProfile => Boolean(inst))
      .filter(
        (inst) => inst.verificationStatus !== 'Reported Closed / Unverified',
      );

  const summaryItems = savedPrograms.map((program) => {
    const school = resolvePreferredSchool(program, selectedSchoolByProgram);
    const branch = resolvePreferredBranch(
      program,
      school,
      selectedBranchByProgram,
    );
    const support = school
      ? getInstitutionSupportProfile(school, program)
      : undefined;
    const commute = school
      ? buildCommutePlanForBranch(
          customOrigin,
          school,
          branch,
          selectedPresetId,
        )
      : undefined;
    return { program, school, branch, support, commute };
  });

  const sampleOriginLabel =
    summaryItems.find((i) => i.commute)?.commute?.originLabel ||
    ORIGIN_PRESETS.find((p) => p.id === selectedPresetId)?.label ||
    'Bataan / Pampanga';

  const handleCopySummary = async () => {
    const ok = await copyTextSafely(
      formatFamilyPlanText({
        studentTrack,
        originLabel: sampleOriginLabel,
        items: summaryItems,
      }),
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Saved college pathways shortlist and side-by-side comparison"
          variants={BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#231710]/40 p-4 print:hidden"
        >
          <motion.div
            variants={SHEET_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88svh] w-full max-w-4xl flex-col overflow-hidden rounded-[32px] ios-glass-strong"
          >
            {/* Header */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#5C3A21]/[0.08] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2 min-w-0">
                <Bookmark className="h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
                <h2 className="font-display text-base sm:text-lg font-bold text-[#231710]">
                  Shortlist, Compare &amp; Family Summary ({savedPrograms.length})
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {savedPrograms.length > 0 && (
                  <div
                    role="tablist"
                    aria-label="Shortlist sections"
                    className="inline-flex rounded-xl bg-[#5C3A21]/[0.07] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'saved'}
                      onClick={() => setActiveTab('saved')}
                      className={`whitespace-nowrap rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'saved'
                          ? 'bg-white text-[#231710] shadow-sm'
                          : 'text-[#5C4738] hover:text-[#231710]'
                      }`}
                    >
                      Saved ({savedPrograms.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'compare'}
                      onClick={() => setActiveTab('compare')}
                      className={`inline-flex whitespace-nowrap items-center gap-1 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'compare'
                          ? 'bg-white text-[#231710] shadow-sm'
                          : 'text-[#5C4738] hover:text-[#231710]'
                      }`}
                    >
                      <Columns2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Compare</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'print'}
                      onClick={() => setActiveTab('print')}
                      className={`inline-flex whitespace-nowrap items-center gap-1 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'print'
                          ? 'bg-white text-[#231710] shadow-sm'
                          : 'text-[#5C4738] hover:text-[#231710]'
                      }`}
                    >
                      <Printer className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Family Print</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close saved shortlist"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#5C3A21]/15 bg-[#EFE4D2] text-[#231710] hover:bg-[#E2D2BA]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {savedPrograms.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-base font-semibold text-[#231710]">
                    No saved courses yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#5C4738]">
                    Tap &ldquo;Save Course&rdquo; on any college course to save up to 8 choices, compare them side by side, and print a summary for your family.
                  </p>
                </div>
              ) : activeTab === 'saved' ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {savedPrograms.map((program) => {
                    const counts = getProgramOfferingCounts(program);
                    const schools = getActiveSchoolsForProgram(program);
                    const preferredSchool = resolvePreferredSchool(
                      program,
                      selectedSchoolByProgram,
                    );
                    const preferredBranch = resolvePreferredBranch(
                      program,
                      preferredSchool,
                      selectedBranchByProgram,
                    );
                    const support = preferredSchool
                      ? getInstitutionSupportProfile(preferredSchool, program)
                      : undefined;

                    return (
                      <div
                        key={program.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#5C3A21]/14 bg-white p-4 shadow-[0_2px_10px_rgba(35,23,16,0.04)]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-sans text-xs font-semibold text-[#8A5300]">
                              Previous {program.strandId.toUpperCase()} pathway · {program.category}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(program.id)}
                              aria-label={`Remove ${program.name} from saved`}
                              className="text-[#756153] hover:text-[#B91C1C] p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <h3 className="mt-1 font-display text-base font-semibold text-[#231710]">
                            {program.name}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#433227]">
                            {program.shortDescription}
                          </p>
                          <p className="mt-2 font-sans text-xs text-[#5C4738] tabular-nums">
                            Bataan: {counts.bataan} ({counts.bataanPublic} Public) · Pampanga: {counts.pampanga}
                          </p>

                          {schools.length > 0 && (
                            <div className="mt-3 rounded-xl bg-[#FAF7F2] p-3 space-y-2">
                              <div>
                                <label
                                  htmlFor={`shortlist-school-${program.id}`}
                                  className="block font-sans text-xs font-semibold text-[#5C4738]"
                                >
                                  Target School for Compare &amp; Print
                                </label>
                                <select
                                  id={`shortlist-school-${program.id}`}
                                  value={preferredSchool?.id ?? ''}
                                  onChange={(e) =>
                                    onSelectSchoolForProgram(
                                      program.id,
                                      e.target.value,
                                    )
                                  }
                                  className="mt-1 block min-h-[36px] w-full rounded-lg border border-[#5C3A21]/14 bg-white px-2.5 py-1 text-xs font-medium text-[#231710]"
                                >
                                  {schools.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.name} ({s.province})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              {preferredSchool?.campuses &&
                                preferredSchool.campuses.length > 1 && (
                                  <div>
                                    <label
                                      htmlFor={`shortlist-branch-${program.id}`}
                                      className="block font-sans text-[11px] font-semibold text-[#5C4738]"
                                    >
                                      Campus Branch
                                    </label>
                                    <select
                                      id={`shortlist-branch-${program.id}`}
                                      value={preferredBranch?.id ?? ''}
                                      onChange={(e) =>
                                        onSelectBranchForProgram(
                                          program.id,
                                          e.target.value,
                                        )
                                      }
                                      className="mt-1 block min-h-[34px] w-full rounded-lg border border-[#5C3A21]/14 bg-white px-2.5 py-1 text-xs font-medium text-[#231710]"
                                    >
                                      {preferredSchool.campuses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                          {c.shortName} ({c.province})
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                              {support && (
                                <p className="text-xs font-semibold text-[#8A5300]">
                                  {support.tuitionBadge}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#5C3A21]/[0.06] pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({
                                view: 'program-detail',
                                programId: program.id,
                              });
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C3A21] hover:text-[#8A5300] hover:underline"
                          >
                            <span>View Course Guide</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          {preferredSchool && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenCommute(
                                  preferredSchool.id,
                                  preferredBranch?.id,
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#B88200] bg-[#FEF7E0] px-2.5 py-1 text-xs font-bold text-[#5C3A21] hover:bg-[#F4B400]"
                            >
                              <Bus className="h-3 w-3" aria-hidden="true" />
                              <span>Commute</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : activeTab === 'compare' ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5C3A21]/12 bg-[#FAF7F2] p-4">
                    <div>
                      <p className="font-display text-sm font-bold text-[#231710]">
                        Side-by-Side Comparison (Up to 3 Top Choices)
                      </p>
                      <p className="text-xs text-[#5C4738]">
                        Comparing against your previous SHS pathway category ({studentTrack.toUpperCase()}) and origin ({sampleOriginLabel}).
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="compare-track-select"
                        className="text-xs font-semibold text-[#5C4738]"
                      >
                        Previous SHS Pathway:
                      </label>
                      <select
                        id="compare-track-select"
                        value={studentTrack}
                        onChange={(e) =>
                          onChangeTrack(e.target.value as StrandId)
                        }
                        className="rounded-xl border border-[#5C3A21]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#231710]"
                      >
                        {strands.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.code}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {savedPrograms.length < 2 && (
                    <p className="rounded-xl border border-[#D99B00]/35 bg-[#FEF7E0] px-4 py-2.5 text-xs text-[#8A5300]">
                      Tip: Save at least 2 college courses to compare them side by side.
                    </p>
                  )}

                  <div
                    className={`grid gap-4 ${
                      summaryItems.slice(0, 3).length === 2
                        ? 'md:grid-cols-2'
                        : 'md:grid-cols-3'
                    }`}
                  >
                    {summaryItems.slice(0, 3).map(({ program, school, branch, support, commute }) => {
                      const schools = getActiveSchoolsForProgram(program);
                      const counts = getProgramOfferingCounts(program);
                      const careerInfo = getProgramCareerAndLicenseNote(program);

                      return (
                        <div
                          key={program.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#5C3A21]/14 bg-white p-4 shadow-sm"
                        >
                          <div className="space-y-3">
                            <div>
                              <span className="text-xs font-semibold text-[#8A5300]">
                                Previous {program.strandId.toUpperCase()} pathway · {program.category}
                              </span>
                              <h3 className="mt-1 font-display text-base font-bold text-[#231710]">
                                {program.name}
                              </h3>
                            </div>

                            <div className="border-t border-[#5C3A21]/[0.08] pt-2.5 text-xs">
                              <p className="font-semibold text-[#756153]">
                                Board Exam &amp; Career Path
                              </p>
                              <p className="mt-0.5 font-semibold text-[#231710]">
                                {careerInfo.hasBoardExam
                                  ? 'PRC Board Exam Required'
                                  : 'Non-Board / Portfolio Path'}
                              </p>
                              <p className="mt-0.5 text-[#5C4738]">
                                {careerInfo.careersEn.slice(0, 2).join(' · ')}
                              </p>
                            </div>

                            <div className="border-t border-[#5C3A21]/[0.08] pt-2.5 text-xs space-y-2">
                              <div>
                                <label
                                  htmlFor={`compare-school-${program.id}`}
                                  className="block font-semibold text-[#756153]"
                                >
                                  Target School
                                </label>
                                {schools.length > 0 ? (
                                  <select
                                    id={`compare-school-${program.id}`}
                                    value={school?.id ?? ''}
                                    onChange={(e) =>
                                      onSelectSchoolForProgram(
                                        program.id,
                                        e.target.value,
                                      )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-[#5C3A21]/15 bg-[#FAF7F2] px-2 py-1.5 text-xs font-medium text-[#231710]"
                                  >
                                    {schools.map((s) => (
                                      <option key={s.id} value={s.id}>
                                        {s.name}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <p className="mt-0.5 text-[#5C4738]">
                                    No local school listed
                                  </p>
                                )}
                              </div>

                              {school?.campuses && school.campuses.length > 1 && (
                                <div>
                                  <label
                                    htmlFor={`compare-branch-${program.id}`}
                                    className="block font-semibold text-[#756153]"
                                  >
                                    Campus Branch
                                  </label>
                                  <select
                                    id={`compare-branch-${program.id}`}
                                    value={branch?.id ?? ''}
                                    onChange={(e) =>
                                      onSelectBranchForProgram(
                                        program.id,
                                        e.target.value,
                                      )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-[#5C3A21]/15 bg-[#FAF7F2] px-2 py-1.5 text-xs font-medium text-[#231710]"
                                  >
                                    {school.campuses.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.shortName} ({c.province})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}
                            </div>

                            {support && commute && (
                              <>
                                <div className="border-t border-[#5C3A21]/[0.08] pt-2.5 text-xs">
                                  <p className="font-semibold text-[#756153]">
                                    Tuition &amp; Scholarships
                                  </p>
                                  <p
                                    className={`mt-0.5 font-semibold ${
                                      support.isFreeTuitionEligible
                                        ? 'text-[#166534]'
                                        : 'text-[#231710]'
                                    }`}
                                  >
                                    {support.tuitionBadge}
                                  </p>
                                  <p className="mt-0.5 text-[#5C4738]">
                                    {support.scholarshipTags.join(' · ')}
                                  </p>
                                </div>

                                <div className="border-t border-[#5C3A21]/[0.08] pt-2.5 text-xs">
                                  <p className="font-semibold text-[#756153]">
                                    Commute from Your Area
                                  </p>
                                  <p className="mt-0.5 font-medium text-[#231710] tabular-nums">
                                    {commute.estimatedTime} · Student Fare:{' '}
                                    {commute.studentFareRange}
                                  </p>
                                  <p className="mt-0.5 text-[#8A5300] font-semibold tabular-nums">
                                    Monthly (20 days): {commute.monthlyStudentFareRange}
                                  </p>
                                  <p className="mt-0.5 text-[#5C4738]">
                                    {commute.commuteVerdict} · {commute.nearbyDormEstimate}
                                  </p>
                                </div>

                                <div className="border-t border-[#5C3A21]/[0.08] pt-2.5 text-xs">
                                  <p className="font-semibold text-[#756153]">
                                    Admissions Window
                                  </p>
                                  <p className="mt-0.5 text-[#231710]">
                                    {support.applicationWindow}
                                  </p>
                                </div>
                              </>
                            )}

                            <div className="border-t border-[#5C3A21]/[0.08] pt-2.5 text-xs text-[#5C4738]">
                              Local choices: Bataan ({counts.bataan}) · Pampanga ({counts.pampanga})
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Family Print Setup Controls */}
                  <div className="grid gap-3 rounded-2xl border border-[#5C3A21]/12 bg-[#FAF7F2] p-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="print-track-select"
                        className="block text-xs font-semibold text-[#5C4738]"
                      >
                        Your Previous SHS Pathway
                      </label>
                      <select
                        id="print-track-select"
                        value={studentTrack}
                        onChange={(e) =>
                          onChangeTrack(e.target.value as StrandId)
                        }
                        className="mt-1 block min-h-[38px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#231710]"
                      >
                        {strands.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.code}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="print-origin-preset"
                        className="block text-xs font-semibold text-[#5C4738]"
                      >
                        Home Municipality / Hub
                      </label>
                      <select
                        id="print-origin-preset"
                        value={selectedPresetId}
                        onChange={(e) => onChangeOrigin(e.target.value, '')}
                        className="mt-1 block min-h-[38px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#231710]"
                      >
                        {ORIGIN_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="print-custom-origin"
                        className="block text-xs font-semibold text-[#5C4738]"
                      >
                        Custom Barangay (optional)
                      </label>
                      <input
                        id="print-custom-origin"
                        type="text"
                        value={customOrigin}
                        onChange={(e) =>
                          onChangeOrigin(selectedPresetId, e.target.value)
                        }
                        placeholder="e.g., Brgy. Luacan, Dinalupihan"
                        className="mt-1 block min-h-[38px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-2.5 py-1.5 text-xs text-[#231710]"
                      />
                    </div>
                  </div>

                  {/* Preview Card of Family Summary */}
                  <div className="rounded-2xl border border-[#5C3A21]/15 bg-white p-5 space-y-4">
                    <div className="border-b border-[#5C3A21]/[0.1] pb-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#8A5300]">
                        MMDBCSI · Grade 12 Family College Plan
                      </p>
                      <p className="mt-1 text-xs text-[#433227]">
                        Previous SHS Pathway: <strong>{studentTrack.toUpperCase()}</strong> · Home Origin:{' '}
                        <strong>{sampleOriginLabel}</strong>
                      </p>
                    </div>

                    <div className="space-y-3">
                      {summaryItems.map(({ program, school, branch, support, commute }, idx) => (
                        <div
                          key={program.id}
                          className="rounded-xl border border-[#5C3A21]/12 bg-[#FAF7F2]/60 p-3.5 text-xs"
                        >
                          <p className="font-display text-sm font-bold text-[#231710]">
                            {idx + 1}. {program.name}
                          </p>
                          {school && support && commute ? (
                            <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2 text-[#433227]">
                              <p>
                                <strong>School:</strong> {school.name}
                                {branch ? ` — ${branch.shortName}` : ''} ({school.sector})
                              </p>
                              <p>
                                <strong>Tuition:</strong> {support.tuitionBadge}
                              </p>
                              <p>
                                <strong>Commute:</strong> {commute.estimatedTime} ·{' '}
                                {commute.studentFareRange} student fare
                              </p>
                              <p>
                                <strong>Admissions:</strong> {support.applicationWindow}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-1 text-[#5C4738]">
                              {getProgramAvailabilitySummary(program)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {savedPrograms.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#5C3A21]/[0.08] bg-[#FAF7F2] px-6 py-4">
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs font-medium text-[#5C4738] hover:text-[#231710]"
                >
                  Clear All Saved
                </button>
                <div className="flex flex-wrap items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-[#5C3A21]/15 bg-white px-4 py-2 text-xs font-semibold text-[#231710] hover:border-[#D99B00]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                        <span>Copied Summary</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrint}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-[#5C3A21] px-4 py-2 text-xs font-semibold text-white hover:bg-[#432815]"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print / Save Family PDF</span>
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
