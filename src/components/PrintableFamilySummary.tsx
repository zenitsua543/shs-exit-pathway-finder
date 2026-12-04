import {
  getDefaultBranch,
  getInstitutionById,
  getProgramAvailabilitySummary,
  getStrandById,
} from '../utils/directory';
import type {
  CampusBranch,
  CollegeProgram,
  InstitutionProfile,
  StrandId,
} from '../types/directory';
import {
  buildCommutePlanForBranch,
  getInstitutionSupportProfile,
} from '../utils/pathwaysExtras';

interface PrintableFamilySummaryProps {
  programs: CollegeProgram[];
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
  studentTrack,
  selectedPresetId,
  customOrigin,
  selectedSchoolByProgram,
  selectedBranchByProgram = {},
}: PrintableFamilySummaryProps) {
  const trackObj = getStrandById(studentTrack);
  const sampleSchool = programs[0]
    ? resolvePreferredSchool(programs[0], selectedSchoolByProgram)
    : undefined;
  const sampleBranch = programs[0]
    ? resolvePreferredBranch(programs[0], sampleSchool, selectedBranchByProgram)
    : undefined;
  const originSample = sampleSchool
    ? buildCommutePlanForBranch(
        customOrigin,
        sampleSchool,
        sampleBranch,
        selectedPresetId,
      ).originLabel
    : customOrigin.trim() || 'Bataan / Pampanga';

  return (
    <div className="hidden print:block bg-white text-[#1A1410] p-6">
      <div className="border-b-2 border-[#5C3A21] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#8A5300]">
          SHS Exit · Mother Margherita De Brincat Catholic School, Inc. (MMDBCSI)
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#231710]">
          Grade 12 College Pathways — Family Discussion Summary
        </h1>
        <p className="mt-1 text-sm text-[#433227]">
          Previous SHS Pathway Category:{' '}
          <strong>{trackObj ? `${trackObj.code} (${trackObj.name})` : studentTrack.toUpperCase()}</strong>
          {' · '}
          Starting Location: <strong>{originSample}</strong>
        </p>
      </div>

      {programs.length === 0 ? (
        <p className="mt-6 text-sm text-[#5C4738]">
          No courses saved yet. Save 1–3 college courses on SHS Exit to print a personalized summary for your family.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {programs.map((program, idx) => {
            const school = resolvePreferredSchool(
              program,
              selectedSchoolByProgram,
            );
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

            return (
              <div
                key={program.id}
                className="rounded-xl border border-[#5C3A21]/25 p-4 break-inside-avoid"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-lg font-bold text-[#231710]">
                    {idx + 1}. {program.name}
                  </h2>
                  <span className="text-xs font-semibold text-[#8A5300]">
                    Previous {program.strandId.toUpperCase()} pathway · {program.category}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#433227]">
                  {program.shortDescription}
                </p>

                {school && support && commute ? (
                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#5C3A21]/15 pt-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#5C3A21]">
                        Target School
                      </p>
                      <p className="mt-0.5 font-medium text-[#231710]">
                        {school.name}
                        {branch ? ` — ${branch.shortName}` : ''} (
                        {branch?.province ?? school.province} · {school.sector})
                      </p>
                      <p className="text-[#5C4738]">
                        {branch?.location ?? school.location}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#5C3A21]">
                        Tuition &amp; Scholarships
                      </p>
                      <p className="mt-0.5 font-medium text-[#231710]">
                        {support.tuitionBadge}
                      </p>
                      <p className="text-[#5C4738]">
                        {support.scholarshipTags.join(' · ')}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#5C3A21]">
                        Commute Estimate ({commute.originLabel})
                      </p>
                      <p className="mt-0.5 text-[#231710]">
                        {commute.estimatedTime} · Student Fare:{' '}
                        {commute.studentFareRange} (Regular:{' '}
                        {commute.regularFareRange})
                      </p>
                      <p className="text-[#5C4738]">{commute.steps[0]}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#5C3A21]">
                        Admissions Window
                      </p>
                      <p className="mt-0.5 text-[#231710]">
                        {support.applicationWindow}
                      </p>
                      <p className="text-[#5C4738]">
                        {support.entranceRequirement}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#5C4738]">
                    {getProgramAvailabilitySummary(program)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-[#5C3A21]/20 bg-[#FAF7F2] p-4 text-xs break-inside-avoid">
        <p className="font-bold text-[#231710]">
          Application Document Checklist for Grade 12
        </p>
        <p className="mt-1 text-[#433227]">
          Prepare: (1) Form 138 / Report Card, (2) Certificate of Good Moral Character from MMDBCSI, (3) PSA Birth Certificate photocopy, (4) 2x2 ID photos, and (5) Online admission portal account or printed Letter of Intent. Confirm CET schedules and tuition discounts directly with each school before applying.
        </p>
      </div>
    </div>
  );
}
