import { useState } from 'react';
import { motion } from 'motion/react';
import { SPRING } from '../utils/motion';
import {
  Briefcase,
  ArrowRight,
  Bookmark,
  BookOpen,
  Building2,
  Bus,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Info,
  MapPin,
  Share2,
  Sparkles,
} from 'lucide-react';
import { RESEARCH_PROJECT_INFO } from '../data/projectInfo';
import { copyTextSafely } from '../utils/lightHelpers';
import { showToast } from '../utils/toast';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  AppRoute,
  CollegeProgram,
  InstitutionSector,
  Province,
  StrandId,
} from '../types/directory';
import type { ResolvedProgramOffering } from '../utils/directory';
import {
  programDetailBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';
import { Breadcrumbs } from './Breadcrumbs';
import { BlueMoonWeedIcon } from './FandomMotifs';
import { RouteLoadingSkeleton } from './RouteLoadingSkeleton';

interface ProgramDetailPageProps {
  programId: string;
  isSaved: boolean;
  onToggleSaved: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: (institutionId: string, branchId?: string) => void;
  onOpenAdmissionGuide: (opts: {
    trackId?: StrandId;
    programName?: string;
    schoolName?: string;
  }) => void;
}

type ProgramDetailBundle = NonNullable<
  ReturnType<typeof programDetailBundleLoader.getSync>
>;

const IOS_SPRING = SPRING.snappy;

function OfferingList({
  provinceLabel,
  program,
  items,
  emptyMessage,
  formatBranchAvailabilityLabel,
  getInstitutionSupportProfile,
  onSelectInstitution,
  onOpenCommute,
}: {
  provinceLabel: string;
  program: CollegeProgram;
  items: ResolvedProgramOffering[];
  emptyMessage: string;
  formatBranchAvailabilityLabel: ProgramDetailBundle['directory']['formatBranchAvailabilityLabel'];
  getInstitutionSupportProfile: ProgramDetailBundle['extras']['getInstitutionSupportProfile'];
  onSelectInstitution: (institutionId: string, branchId?: string) => void;
  onOpenCommute: (institutionId: string, branchId?: string) => void;
}) {
  const [selectedBranches, setSelectedBranches] = useState<
    Record<string, string>
  >({});
  return (
    <div className="pt-6">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#5C3A21]/[0.1]">
        <h3 className="font-display text-base font-bold text-[#231710]">
          {provinceLabel}
        </h3>
        <span className="font-sans text-xs font-semibold text-[#5C4738] tabular-nums">
          {items.length} {items.length === 1 ? 'school' : 'schools'}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-[#5C3A21]/10 bg-white/80 p-4 text-sm text-[#5C4738]">
          {emptyMessage}
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {items.map((item) => {
            const activeBranchId =
              selectedBranches[item.id] ?? item.branches[0]?.id;
            const activeBranch =
              item.institution.campuses?.find((c) => c.id === activeBranchId) ??
              item.branches[0];
            const branchNoteText = formatBranchAvailabilityLabel(
              item.institution,
              item.branchIds,
              item.needsCampusConfirmation,
            );
            const locationText = activeBranch
              ? `${activeBranch.shortName}: ${activeBranch.location}`
              : item.campusNote
                ? `${item.campusNote} · ${item.institution.location}`
                : item.institution.location;
            const isPublic = item.sector === 'Public';
            const support = getInstitutionSupportProfile(
              item.institution,
              program,
            );
            const isClosed =
              item.institution.verificationStatus ===
              'Reported Closed / Unverified';

            return (
              <article
                key={item.id}
                className="ios-card overflow-hidden rounded-2xl p-5 transition-colors duration-150 hover:border-[#D99B00]"
              >
                <div className="w-full">
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#9A6B00]">
                    <span>{item.sector} · {item.province}</span>
                    <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                    <span
                      className={
                        support.isFreeTuitionEligible
                          ? 'text-[#166534]'
                          : 'text-[#5C4738]'
                      }
                    >
                      {support.isFreeTuitionEligible
                        ? 'Possible RA 10931 Coverage'
                        : 'Private Tuition'}
                    </span>
                    {item.institution.ladderizedTrack?.isLadderized && (
                      <>
                        <span className="text-[#C7B39B]" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#166534]">
                          <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Ladderized Track</span>
                        </span>
                      </>
                    )}
                  </p>
                  <h4 className="mt-1 font-display text-base sm:text-lg font-extrabold leading-snug text-[#231710]">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectInstitution(item.institution.id, activeBranch?.id)
                      }
                      className="text-left hover:text-[#9A6B00] hover:underline cursor-pointer"
                    >
                      {item.institution.name}
                    </button>
                  </h4>
                </div>

                <div className="mt-3 rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs text-[#433227]">
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="leading-relaxed">{locationText}</span>
                      {branchNoteText && (
                        <p className="mt-1 font-medium text-[#9A6B00]">
                          {branchNoteText}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.branches.length > 1 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#5C3A21]/[0.08] pt-2.5">
                      <span className="font-semibold text-[#756153]">
                        Campus:
                      </span>
                      {item.branches.map((branch) => {
                        const isSelected = activeBranch?.id === branch.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            onClick={() =>
                              setSelectedBranches((prev) => ({
                                ...prev,
                                [item.id]: branch.id,
                              }))
                            }
                            aria-pressed={isSelected}
                            className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'ios26-btn-dark text-[#FFFDF9] font-bold'
                                : 'ios26-btn-light text-[#433227] font-semibold'
                            }`}
                          >
                            {branch.shortName}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5C4738]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#231710]">
                    <span className="text-[#9A6B00]">Fees:</span>
                    <span>{support.tuitionEstimate}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
                      aria-hidden="true"
                    />
                    <span>Admissions: {support.applicationWindow}</span>
                  </span>
                  {support.scholarshipTags.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#9A6B00] font-medium">
                      <Sparkles
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{support.scholarshipTags[0]}</span>
                    </span>
                  )}
                </div>

                {item.institution.summary && (
                  <p className="mt-3 text-xs leading-relaxed text-[#5C4738]">
                    {item.institution.summary}
                  </p>
                )}

                <div className="mt-4 flex flex-col gap-3 border-t border-[#5C3A21]/[0.08] pt-3.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <Globe
                      className="h-3.5 w-3.5 shrink-0 text-[#756153]"
                      aria-hidden="true"
                    />
                    {item.institution.websiteUrl ? (
                      <a
                        href={item.institution.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ios26-btn-stone inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold text-[#5C3A21] hover:text-[#9A6B00] cursor-pointer"
                      >
                        <span className="truncate max-w-[180px] sm:max-w-[220px]">
                          {item.institution.websiteLabel}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-sans text-xs text-[#5C4738]">
                        {item.institution.websiteLabel}
                      </span>
                    )}

                    {item.institution.facebookUrl &&
                      item.institution.facebookUrl !== item.institution.websiteUrl && (
                        <a
                          href={item.institution.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${item.institution.name} on Facebook`}
                          className="ios26-btn-blue inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold text-white cursor-pointer"
                        >
                          <span>Facebook</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      )}

                    {!isClosed && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCommute(item.institution.id, activeBranch?.id)
                        }
                        className="ios26-btn-amber-soft inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold text-[#5C3A21] cursor-pointer"
                      >
                        <Bus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Commute &amp; Fare</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectInstitution(item.institution.id, activeBranch?.id)
                    }
                    className="ios26-btn-gold inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
                  >
                    <span>School Profile, Contacts &amp; Apply</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ProgramDetailPage(props: ProgramDetailPageProps) {
  const mods = useAsyncLoader(programDetailBundleLoader);
  if (!mods) {
    return <RouteLoadingSkeleton />;
  }
  return <ProgramDetailContent {...props} mods={mods} />;
}

function ProgramDetailContent({
  programId,
  isSaved,
  onToggleSaved,
  onNavigate,
  onOpenCommute,
  onOpenAdmissionGuide,
  mods,
}: ProgramDetailPageProps & { mods: ProgramDetailBundle }) {
  const {
    formatBranchAvailabilityLabel,
    getProgramById,
    getProgramAvailabilitySummary,
    getProgramOfferingCounts,
    getProgramOfferingsGrouped,
    getRelatedPrograms,
    getStrandById,
  } = mods.directory;
  const { getInstitutionSupportProfile, getProgramCareerAndLicenseNote } =
    mods.extras;
  const { lang, t } = useLanguage();
  const [provinceFilter, setProvinceFilter] = useState<'All' | Province>('All');
  const [sectorFilter, setSectorFilter] = useState<'All' | InstitutionSector>('All');

  const program = getProgramById(programId);

  if (!program) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <p className="text-base text-[#231710]">We couldn’t find that course.</p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'strands' })}
          className="ios26-btn-dark mt-4 inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-sm font-medium text-white cursor-pointer"
        >
          {t.programDetail.backToAllTracks}
        </button>
      </section>
    );
  }

  const strand = getStrandById(program.strandId);
  const grouped = getProgramOfferingsGrouped(program.id);
  const counts = getProgramOfferingCounts(program);
  const relatedPrograms = getRelatedPrograms(program.id, 3);
  const careerGuide = getProgramCareerAndLicenseNote(program);

  const filterBySector = (items: ResolvedProgramOffering[]) =>
    sectorFilter === 'All'
      ? items
      : items.filter((item) => item.sector === sectorFilter);

  const bataanItems = filterBySector(grouped.bataan);
  const pampangaItems = filterBySector(grouped.pampanga);

  const freeTuitionCount = [...grouped.bataan, ...grouped.pampanga].filter(
    (item) => getInstitutionSupportProfile(item.institution, program).isFreeTuitionEligible,
  ).length;
  const ladderizedPartners = [...grouped.bataan, ...grouped.pampanga].filter(
    (item) => item.institution.ladderizedTrack?.isLadderized,
  );

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'Previous Curriculum Pathways', route: { view: 'strands' } },
          {
            label: strand ? strand.code : program.strandId.toUpperCase(),
            route: { view: 'strand-programs', strandId: program.strandId },
          },
          { label: program.name },
        ]}
        backLabel={
          strand ? `Back to ${strand.code} Courses` : 'Back to Previous Pathway Courses'
        }
        backRoute={{ view: 'strand-programs', strandId: program.strandId }}
        onNavigate={onNavigate}
      />

      {/* Centered Course Header */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#9A6B00]">
          {strand ? strand.code : program.strandId.toUpperCase()} (previous pathway) ·{' '}
          {program.category}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#231710] sm:text-4xl">
          {program.name}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={IOS_SPRING}
            onClick={onToggleSaved}
            aria-pressed={isSaved}
            className={`inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold cursor-pointer ${
              isSaved
                ? 'ios26-btn-dark text-[#FFFDF9]'
                : 'ios26-btn-light text-[#3B2312]'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isSaved ? 'text-[#FFFDF9] fill-[#FFFDF9]' : 'text-[#9A6B00]'}`}
              aria-hidden="true"
            />
            <span>{isSaved ? t.programDetail.savedCourse : t.programDetail.saveCourse}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={IOS_SPRING}
            onClick={() =>
              onOpenAdmissionGuide({
                trackId: program.strandId,
                programName: program.name,
                schoolName:
                  bataanItems[0]?.institution.name ||
                  pampangaItems[0]?.institution.name,
              })
            }
            className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-[#231710]" aria-hidden="true" />
            <span>{t.programDetail.applyAndLetter}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={IOS_SPRING}
            onClick={() =>
              onNavigate({
                view: 'universities',
                programId: program.id,
                strandId: program.strandId,
              })
            }
            className="ios26-btn-light inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#3B2312] cursor-pointer"
          >
            <Building2 className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
            <span>{t.programDetail.fullDirectory}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={IOS_SPRING}
            onClick={async () => {
              const url =
                typeof window !== 'undefined' ? window.location.href : '';
              if (
                typeof navigator !== 'undefined' &&
                typeof navigator.share === 'function'
              ) {
                try {
                  await navigator.share({
                    title: `${program.name} — SHS Exit`,
                    text: `${program.name} pathway & colleges on SHS Exit (MMDBCSI)`,
                    url,
                  });
                  showToast(
                    lang === 'fil'
                      ? 'Naibahagi na ang kurso!'
                      : 'Shared course guide!',
                  );
                  return;
                } catch (err) {
                  if (err instanceof DOMException && err.name === 'AbortError')
                    return;
                }
              }
              const ok = await copyTextSafely(url);
              if (ok) {
                showToast(
                  lang === 'fil'
                    ? 'Nakopya ang link ng kurso!'
                    : 'Course link copied!',
                );
              }
            }}
            className="ios26-btn-stone inline-flex min-h-[46px] items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-[#4A2E1A] cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
            <span>{lang === 'fil' ? 'Ibahagi' : 'Share'}</span>
          </motion.button>
        </div>
      </div>

      {/* Grade 12 At-a-Glance Summary Bar */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] p-4 text-center">
          <p className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#756153]">
            {t.programDetail.statTrack}
          </p>
          <p className="mt-1 font-display text-sm font-extrabold text-[#3B2312]">
            {strand ? strand.code : program.strandId.toUpperCase()}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C4738]">Previous pathway</p>
        </div>
        <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] p-4 text-center flex flex-col justify-center">
          <p className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#756153]">
            {t.programDetail.statFreeTuition}
          </p>
          <p className="mt-1 font-display text-sm font-extrabold text-[#166534] tabular-nums">
            {freeTuitionCount} {freeTuitionCount === 1 ? 'campus' : 'campuses'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C4738]">Check RA 10931 eligibility</p>
        </div>
        <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] p-4 text-center">
          <p className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#756153]">
            {t.programDetail.statBataan}
          </p>
          <p className="mt-1 font-display text-sm font-extrabold text-[#3B2312] tabular-nums">
            {counts.bataan} {counts.bataan === 1 ? 'school' : 'schools'}
          </p>
          {counts.bataan > 0 && (
            <p className="mt-0.5 text-[11px] text-[#5C4738] tabular-nums">
              {counts.bataanPublic} Public · {counts.bataanPrivate} Private
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-[#E5D9C5] bg-[#FFFDF9] p-4 text-center">
          <p className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#756153]">
            {t.programDetail.statPampanga}
          </p>
          <p className="mt-1 font-display text-sm font-extrabold text-[#3B2312] tabular-nums">
            {counts.pampanga} {counts.pampanga === 1 ? 'school' : 'schools'}
          </p>
          {counts.pampanga > 0 && (
            <p className="mt-0.5 text-[11px] text-[#5C4738] tabular-nums">
              {counts.pampangaPublic} Public · {counts.pampangaPrivate} Private
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Course Overview + Licensure & Career Guide + Checklist */}
        <div className="lg:col-span-5 space-y-5">
          <div className="ios-card rounded-2xl p-6 sm:p-7">
            <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
              <BookOpen className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
                {t.programDetail.courseGuideTitle}
              </h2>
            </div>

            <dl className="mt-5 space-y-4">
              <div>
                <dt className="font-sans text-xs font-semibold text-[#756153]">
                  {t.programDetail.courseNameLabel}
                </dt>
                <dd className="mt-1 text-base font-semibold text-[#231710]">
                  {program.name}
                </dd>
              </div>

              <div className="border-t border-[#5C3A21]/[0.06] pt-4">
                <dt className="font-sans text-xs font-semibold text-[#756153]">
                  {t.programDetail.aboutCourseLabel}
                </dt>
                <dd
                  className={`mt-1 text-sm leading-relaxed text-[#433227] ${
                    program.isDescriptionPending ? 'italic' : ''
                  }`}
                >
                  {program.shortDescription}
                </dd>
              </div>

              <div className="border-t border-[#5C3A21]/[0.06] pt-4">
                <dt className="font-sans text-xs font-semibold text-[#756153]">
                  {t.programDetail.topicsLabel}
                </dt>
                <dd
                  className={`mt-1 text-sm leading-relaxed text-[#433227] ${
                    program.isDescriptionPending ? 'italic' : ''
                  }`}
                >
                  {program.generalOverview}
                </dd>
              </div>

              <div className="border-t border-[#5C3A21]/[0.06] pt-4">
                <dt className="font-sans text-xs font-semibold text-[#756153]">
                  {t.programDetail.availabilityLabel}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#231710]">
                  {getProgramAvailabilitySummary(program)}
                </dd>
              </div>
            </dl>

            <p className="mt-5 border-t border-[#5C3A21]/[0.06] pt-4 text-xs leading-relaxed text-[#756153]">
              {RESEARCH_PROJECT_INFO.preliminaryListDisclaimer}
            </p>
          </div>

          {/* Licensure, Career & Allowance Guide */}
          <div className="ios-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#5C3A21]/[0.08] pb-3.5">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#231710]">
                  {t.programDetail.licenseCardTitle}
                </h3>
              </div>
              <span
                className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                  careerGuide.hasBoardExam
                    ? 'border-[#D99B00]/45 bg-[#FFFBEB] text-[#9A6B00]'
                    : 'border-[#15803D]/25 bg-[#F0FDF4] text-[#166534]'
                }`}
              >
                {careerGuide.hasBoardExam ? 'PRC Board Exam' : 'Non-Board'}
              </span>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <p className="font-semibold text-[#756153]">
                  {t.programDetail.boardStatusLabel}
                </p>
                <p className="mt-1 font-medium leading-relaxed text-[#231710]">
                  {lang === 'fil' ? careerGuide.boardExamFil : careerGuide.boardExamEn}
                </p>
              </div>

              <div className="border-t border-[#5C3A21]/[0.06] pt-3">
                <p className="flex items-center gap-1.5 font-semibold text-[#756153]">
                  <Briefcase className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                  <span>{t.programDetail.sampleCareersLabel}</span>
                </p>
                <ul className="mt-1.5 space-y-1 text-[#433227]">
                  {(lang === 'fil' ? careerGuide.careersFil : careerGuide.careersEn).map(
                    (career) => (
                      <li key={career} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D99B00]" aria-hidden="true" />
                        <span className="font-medium text-[#231710]">{career}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div className="rounded-xl bg-[#FAF4E8] px-3.5 py-2.5 border border-[#5C3A21]/10">
                <p className="font-semibold text-[#9A6B00]">
                  {t.programDetail.budgetTipLabel}
                </p>
                <p className="mt-0.5 leading-relaxed text-[#433227]">
                  {lang === 'fil' ? careerGuide.prepTipFil : careerGuide.prepTipEn}
                </p>
              </div>
            </div>
          </div>

          {ladderizedPartners.length > 0 && (
            <div className="rounded-2xl border border-[#15803D]/25 bg-[#F0FDF4]/85 p-5 sm:p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#166534]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#14532D]">
                  {lang === 'fil'
                    ? 'Ladderized Pathway (NC II / Diploma → Degree)'
                    : 'Ladderized Pathway (TESDA NC II / Diploma → Degree)'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#14532D]">
                {lang === 'fil'
                  ? 'Maaari kang magsimula sa TESDA NC II/III o PQF Level 5 Diploma at magtanong sa registrar ng mga partner school (tulad ng '
                  : 'You can earn a TESDA NC II/III or PQF Level 5 Diploma first, earn early skills or part-time income, and ask the registrar at partner schools (such as '}
                <strong>
                  {ladderizedPartners
                    .slice(0, 3)
                    .map((p) => p.institution.name.split(' (')[0])
                    .join(', ')}
                </strong>
                {lang === 'fil'
                  ? ') para sa credit evaluation patungong Bachelor’s degree.'
                  : ') for official subject-credit evaluation into this Bachelor’s degree.'}
              </p>
            </div>
          )}

          {/* Grade 12 Next-Step Checklist + Admission Letter Trigger */}
          <div className="ios-glass-soft relative overflow-hidden rounded-2xl p-5 sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3.5 right-3.5 opacity-35"
            >
              <BlueMoonWeedIcon className="h-5.5 w-5.5" />
            </span>
            <h3 className="font-display text-base font-bold text-[#3B2312] pr-7">
              {t.programDetail.checklistTitle}
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#433227]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
                <span>
                  {lang === 'fil'
                    ? 'I-check ang petsa ng College Entrance Test (CET) at Form 138 grade cutoff sa opisyal na website ng paaralan.'
                    : "Check college admission test (CET) dates and Form 138 grade cutoffs on the school's official website."}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
                <span>
                  {lang === 'fil'
                    ? 'Kumpirmahin ang saklaw at eligibility ng RA 10931 sa pampublikong kolehiyo; magtanong din tungkol sa CHED / UniFAST / Iskolar ng Bataan scholarships.'
                    : 'Check RA 10931 coverage and eligibility at public colleges, and ask about CHED / UniFAST / Iskolar ng Bataan scholarships.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
                <span>
                  {lang === 'fil'
                    ? 'Ihanda ang Good Moral Certificate, PSA Birth Certificate copy, at 2x2 ID photo bago magpasa.'
                    : 'Prepare your Certificate of Good Moral Character, PSA Birth Certificate copy, and 2x2 ID photos early.'}
                </span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() =>
                onOpenAdmissionGuide({
                  trackId: program.strandId,
                  programName: program.name,
                  schoolName:
                    bataanItems[0]?.institution.name ||
                    pampangaItems[0]?.institution.name,
                })
              }
              className="ios26-btn-gold mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.programDetail.checklistCta}</span>
            </button>
          </div>
        </div>

        {/* Right: University Directory for Selected Course */}
        <div className="lg:col-span-7">
          <div className="ios-glass-soft rounded-2xl p-5 sm:p-7">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#5C3A21]/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
                  {t.programDetail.schoolsHeading}
                </h2>
              </div>
              <span className="font-sans text-xs font-semibold text-[#5C4738] tabular-nums">
                {counts.total}{' '}
                {counts.total === 1 ? 'listed institution' : 'listed institutions'}
              </span>
            </div>

            {counts.total === 0 ? (
              <div className="mt-5 rounded-2xl border border-[#5C3A21]/10 bg-white/85 p-5">
                <div className="flex items-start gap-3">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#231710]">
                      No Bataan or Pampanga schools listed for this course yet
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#433227]">
                      {getProgramAvailabilitySummary(program)}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          view: 'universities',
                          tab: 'institutions',
                        })
                      }
                      className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#4A2E1A] hover:text-[#9A6B00] hover:underline"
                    >
                      <span>Browse All Bataan &amp; Pampanga Institutions</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Quick Province & Sector Filter Controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="ios-tablist-track inline-flex gap-1 rounded-full p-1">
                    {(['All', 'Bataan', 'Pampanga'] as const).map((prov) => (
                      <button
                        key={prov}
                        type="button"
                        aria-pressed={provinceFilter === prov}
                        onClick={() => setProvinceFilter(prov)}
                        className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs cursor-pointer ${
                          provinceFilter === prov
                            ? 'ios26-btn-gold text-[#231710] font-bold'
                            : 'ios26-btn-light font-semibold text-[#433227]'
                        }`}
                      >
                        {prov}
                      </button>
                    ))}
                  </div>

                  <div className="ios-tablist-track inline-flex gap-1 rounded-full p-1">
                    {(['All', 'Public', 'Private'] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        aria-pressed={sectorFilter === sec}
                        onClick={() => setSectorFilter(sec)}
                        className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs cursor-pointer ${
                          sectorFilter === sec
                            ? 'ios26-btn-gold text-[#231710] font-bold'
                            : 'ios26-btn-light font-semibold text-[#433227]'
                        }`}
                      >
                        {sec}
                      </button>
                    ))}
                  </div>
                </div>

                {(provinceFilter === 'All' || provinceFilter === 'Bataan') && (
                  <OfferingList
                    provinceLabel="Bataan"
                    program={program}
                    items={bataanItems}
                    emptyMessage={`No Bataan school is listed for ${program.name} yet.`}
                    formatBranchAvailabilityLabel={formatBranchAvailabilityLabel}
                    getInstitutionSupportProfile={getInstitutionSupportProfile}
                    onSelectInstitution={(institutionId, branchId) =>
                      onNavigate({
                        view: 'universities',
                        institutionId,
                        branchId,
                        tab: 'school-detail',
                      })
                    }
                    onOpenCommute={onOpenCommute}
                  />
                )}

                {(provinceFilter === 'All' || provinceFilter === 'Pampanga') && (
                  <OfferingList
                    provinceLabel="Pampanga"
                    program={program}
                    items={pampangaItems}
                    emptyMessage={`No Pampanga school is listed for ${program.name} yet.`}
                    formatBranchAvailabilityLabel={formatBranchAvailabilityLabel}
                    getInstitutionSupportProfile={getInstitutionSupportProfile}
                    onSelectInstitution={(institutionId, branchId) =>
                      onNavigate({
                        view: 'universities',
                        institutionId,
                        branchId,
                        tab: 'school-detail',
                      })
                    }
                    onOpenCommute={onOpenCommute}
                  />
                )}
              </div>
            )}

            <div className="mt-6 border-t border-[#5C3A21]/[0.08] pt-5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.96 }}
                transition={IOS_SPRING}
                onClick={() =>
                  onNavigate({
                    view: 'universities',
                    programId: program.id,
                    strandId: program.strandId,
                  })
                }
                className="ios26-btn-gold inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer"
              >
                <span>Open Full University Directory (Filtered)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Courses You Might Also Like */}
      {relatedPrograms.length > 0 && (
        <div className="mt-10">
          <div className="text-center">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.1em] text-[#9A6B00]">
              Keep Exploring
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-[#3B2312]">
              Other Courses Listed Under This Previous Pathway
            </h2>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {relatedPrograms.map((rel) => {
              const relCounts = getProgramOfferingCounts(rel);
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'program-detail', programId: rel.id })
                  }
                  className="ios-card flex flex-col justify-between rounded-2xl p-5 text-left transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#D99B00]"
                >
                  <div>
                    <p className="font-sans text-xs font-bold text-[#9A6B00]">
                      {rel.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-[#231710]">
                      {rel.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5C4738] line-clamp-2">
                      {rel.shortDescription}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#5C3A21]/[0.06] pt-3 text-xs font-semibold text-[#5C3A21]">
                    <span className="font-sans tabular-nums">
                      {relCounts.total} {relCounts.total === 1 ? 'school' : 'schools'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
