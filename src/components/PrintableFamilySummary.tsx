'use client';

import {
  getDefaultBranch,
  getInstitutionById,
  getStrandById,
} from '../utils/directory';
import type {
  CampusBranch,
  CollegeProgram,
  InstitutionProfile,
  StrandId,
} from '../types/directory';
import {
  ORIGIN_PRESETS,
  estimateMonthlyFamilyBudget,
  resolveShortlistCompareRow,
  type ShortlistCompareRow,
} from '../utils/pathwaysExtras';

interface PrintableFamilySummaryProps {
  programs: CollegeProgram[];
  savedIds?: readonly string[];
  studentTrack: StrandId;
  selectedPresetId: string;
  customOrigin: string;
  selectedSchoolByProgram: Record<string, string>;
  selectedBranchByProgram?: Record<string, string>;
}

export function resolvePreferredSchool(
  program: CollegeProgram,
  selectedSchoolByProgram: Record<string, string>,
): InstitutionProfile | undefined {
  const chosenId = selectedSchoolByProgram[program.id];
  if (chosenId) {
    const chosen = getInstitutionById(chosenId);
    if (chosen) return chosen;
  }
  const activeOfferings = program.offerings
    .map((o) => getInstitutionById(o.institutionId))
    .filter((inst): inst is InstitutionProfile => Boolean(inst))
    .filter(
      (inst) => inst.verificationStatus !== 'Reported Closed / Unverified',
    );
  const bataanPublic = activeOfferings.find(
    (s) => s.province === 'Bataan' && s.sector === 'Public',
  );
  return bataanPublic ?? activeOfferings[0];
}

export function resolvePreferredBranch(
  program: CollegeProgram,
  school: InstitutionProfile | undefined,
  selectedBranchByProgram: Record<string, string> = {},
): CampusBranch | undefined {
  if (!school?.campuses || school.campuses.length === 0) return undefined;
  const chosenBranchId = selectedBranchByProgram[program.id];
  if (chosenBranchId) {
    const match = school.campuses.find((c) => c.id === chosenBranchId);
    if (match) return match;
  }
  const offering = program.offerings.find((o) => o.institutionId === school.id);
  const firstKnownBranchId = offering?.branchIds?.[0];
  return getDefaultBranch(school, firstKnownBranchId);
}

export function PrintableFamilySummary({
  programs,
  savedIds,
  studentTrack,
  selectedPresetId,
  customOrigin,
  selectedSchoolByProgram,
  selectedBranchByProgram = {},
}: PrintableFamilySummaryProps) {
  const trackObj = getStrandById(studentTrack);
  const activeIds = savedIds && savedIds.length > 0 ? savedIds : programs.map((p) => p.id);

  const rows = activeIds
    .map((entryId) =>
      resolveShortlistCompareRow({
        entryId,
        customOrigin,
        selectedPresetId,
        selectedSchoolByProgram,
        selectedBranchByProgram,
      }),
    )
    .filter((r): r is ShortlistCompareRow => Boolean(r));

  const budget = estimateMonthlyFamilyBudget(rows);

  const originSample =
    rows.find((r) => r.commutePlan)?.commutePlan?.originLabel ??
    (customOrigin.trim() ||
      ORIGIN_PRESETS.find((p) => p.id === selectedPresetId)?.label ||
      'Bataan / Pampanga');

  return (
    <div className="hidden print:block bg-white text-[#1A1410] p-6">
      <div className="border-b-2 border-[#4A2E1A] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A6B00]">
          SHS Exit · Mother Margherita De Brincat Catholic School, Inc. (MMDBCSI)
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#231710]">
          Grade 12 Post-SHS Pathways — Family Decision &amp; Budget Summary
        </h1>
        <p className="mt-1 text-sm text-[#433227]">
          Previous SHS Pathway Category:{' '}
          <strong>
            {trackObj
              ? `${trackObj.code} (${trackObj.name})`
              : studentTrack.toUpperCase()}
          </strong>
          {' · '}
          Starting Location: <strong>{originSample}</strong>
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-[#5C4738]">
          No pathways saved yet. Save College courses, TESDA credentials, or Work &amp; Business hubs on SHS Exit to print a personalized family summary.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Monthly Family Budget Summary */}
          <div className="rounded-xl border border-[#D99B00]/60 bg-[#FFFBEB] p-4 break-inside-avoid">
            <p className="text-xs font-bold uppercase tracking-wide text-[#9A6B00]">
              Estimated Monthly Family Budget Overview ({budget.itemCount}{' '}
              {budget.itemCount === 1 ? 'pathway' : 'pathways'})
            </p>
            <div className="mt-2 grid grid-cols-3 gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#5C4738]">
                  Est. Monthly Tuition / Fees
                </p>
                <p className="mt-0.5 font-bold text-[#231710] tabular-nums">
                  {budget.tuitionRangeLabel}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#5C4738]">
                  20-Day Student Commute
                </p>
                <p className="mt-0.5 font-bold text-[#231710] tabular-nums">
                  {budget.commuteRangeLabel}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#5C4738]">
                  Net Monthly Out-of-Pocket
                </p>
                <p className="mt-0.5 font-bold text-[#166534] tabular-nums">
                  {budget.outOfPocketRangeLabel}
                </p>
              </div>
            </div>
            {budget.earningNotes.length > 0 && (
              <p className="mt-2 border-t border-[#D99B00]/30 pt-2 text-xs text-[#433227]">
                <strong>Potential Earnings / Startup Grants:</strong>{' '}
                {budget.earningNotes.join(' · ')}
              </p>
            )}
          </div>

          {rows.map((row, idx) => (
            <div
              key={row.entryId}
              className="rounded-xl border border-[#5C3A21]/25 p-4 break-inside-avoid"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-lg font-bold text-[#231710]">
                  {idx + 1}. {row.title}
                </h2>
                <span className="text-xs font-semibold text-[#9A6B00]">
                  {row.pathwayType} · {row.provinceCity}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#5C4738]">{row.subtitle}</p>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#5C3A21]/15 pt-3 text-xs">
                <div>
                  <p className="font-semibold text-[#4A2E1A]">
                    School / Center / Partner Hub
                  </p>
                  <p className="mt-0.5 font-medium text-[#231710]">
                    {row.commuteTargetName}
                  </p>
                  <p className="text-[#5C4738]">Location: {row.provinceCity}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#4A2E1A]">
                    Tuition, Grants or Earnings
                  </p>
                  <p className="mt-0.5 font-medium text-[#231710]">
                    {row.estimatedTuitionLabel}
                  </p>
                  <p className="text-[#5C4738]">{row.scholarshipOrSubsidy}</p>
                  {row.earningNote && (
                    <p className="mt-0.5 font-semibold text-[#166534]">
                      {row.earningNote}
                    </p>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-[#4A2E1A]">
                    Commute &amp; Monthly Estimate
                  </p>
                  {row.commutePlan ? (
                    <>
                      <p className="mt-0.5 text-[#231710] tabular-nums">
                        {row.commutePlan.estimatedTime} · Student Fare:{' '}
                        {row.commutePlan.studentFareRange} · 20-Day:{' '}
                        {row.commutePlan.monthlyStudentFareRange}
                      </p>
                      <p className="font-semibold text-[#9A6B00] tabular-nums">
                        Monthly Out-of-Pocket: {row.monthlyBudgetLabel}
                      </p>
                    </>
                  ) : (
                    <p className="mt-0.5 text-[#5C4738]">
                      Monthly Out-of-Pocket: {row.monthlyBudgetLabel}
                    </p>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-[#4A2E1A]">
                    Entry Requirements &amp; Next Step
                  </p>
                  <p className="mt-0.5 text-[#231710]">{row.requirementsSummary}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-[#5C3A21]/20 bg-[#FAF7F2] p-4 text-xs break-inside-avoid">
        <p className="font-bold text-[#231710]">
          Application Document Checklist for Grade 12
        </p>
        <p className="mt-1 text-[#433227]">
          Prepare: (1) Form 138 / Report Card or SHS Diploma, (2) Certificate of Good Moral Character from MMDBCSI, (3) PSA Birth Certificate photocopy, (4) 2x2 ID photos, and (5) Online admission/scholarship account or Barangay Clearance (for TESDA, DOLE JobStart, or DTI registration). Confirm final schedules and tuition rules directly with each office before applying.
        </p>
      </div>
    </div>
  );
}
