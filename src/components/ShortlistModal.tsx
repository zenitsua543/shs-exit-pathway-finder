import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS, SPRING } from '../utils/motion';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Bus,
  Check,
  Columns2,
  Copy,
  GraduationCap,
  Printer,
  Store,
  Trash2,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AppRoute,
  StrandId,
} from '../types/directory';
import {
  shortlistModalBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';
import type { ShortlistCompareRow } from '../utils/pathwaysExtras';
import { SaikiKCoffeeJellyIcon } from './FandomMotifs';

type ShortlistBundle = NonNullable<
  ReturnType<typeof shortlistModalBundleLoader.getSync>
>;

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
  onRemove: (entryId: string) => void;
  onClearAll: () => void;
  onNavigate: (route: AppRoute) => void;
}

type ShortlistTab = 'saved' | 'compare' | 'print';

function getKindMeta(row: ShortlistCompareRow) {
  if (row.kind === 'tesda') {
    return {
      badge: 'TESDA · Exit 2',
      className: 'border-[#15803D]/25 bg-[#F0FDF4] text-[#166534]',
      Icon: Wrench,
    };
  }
  if (row.kind === 'work') {
    if (row.workOpportunity?.exitType === 'entrepreneurship') {
      return {
        badge: 'Business · Exit 4',
        className: 'border-[#D99B00]/45 bg-[#FFFBEB] text-[#9A6B00]',
        Icon: Store,
      };
    }
    return {
      badge: 'Work · Exit 3',
      className: 'border-[#0F54B5]/25 bg-[#EFF6FF] text-[#1D4ED8]',
      Icon: Briefcase,
    };
  }
  return {
    badge: 'College · Exit 1',
    className: 'border-[#D99B00]/45 bg-[#FFFBEB] text-[#9A6B00]',
    Icon: GraduationCap,
  };
}

export function ShortlistModal(props: ShortlistModalProps) {
  const mods = useAsyncLoader(shortlistModalBundleLoader, props.isOpen);
  return (
    <AnimatePresence>
      {props.isOpen && mods && (
        <ShortlistContent
          key="shortlist-modal-sheet"
          {...props}
          mods={mods}
        />
      )}
    </AnimatePresence>
  );
}

function ShortlistContent({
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
  mods,
}: ShortlistModalProps & { mods: ShortlistBundle }) {
  const { getAllStrands } = mods.directory;
  const {
    ORIGIN_PRESETS,
    estimateMonthlyFamilyBudget,
    formatFamilyPlanText,
    resolveShortlistCompareRow,
  } = mods.extras;
  const { copyTextSafely } = mods.features;
  const ALL_STRANDS = useMemo(() => getAllStrands(), [getAllStrands]);
  const [activeTab, setActiveTab] = useState<ShortlistTab>('saved');
  const [copied, setCopied] = useState(false);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const resolvedRows = useMemo(
    () =>
      savedIds.length === 0
        ? []
        : savedIds
            .map((entryId) =>
              resolveShortlistCompareRow({
                entryId,
                customOrigin,
                selectedPresetId,
                selectedSchoolByProgram,
                selectedBranchByProgram,
              }),
            )
            .filter((row): row is ShortlistCompareRow => Boolean(row)),
    [
      resolveShortlistCompareRow,
      savedIds,
      customOrigin,
      selectedPresetId,
      selectedSchoolByProgram,
      selectedBranchByProgram,
    ],
  );

  useEffect(() => {
    const validIds = new Set(resolvedRows.map((r) => r.entryId));
    setSelectedCompareIds((prev) => {
      const kept = prev.filter((id) => validIds.has(id)).slice(0, 3);
      if (kept.length >= Math.min(2, resolvedRows.length)) {
        if (
          kept.length === prev.length &&
          kept.every((id, index) => id === prev[index])
        ) {
          return prev;
        }
        return kept;
      }
      const next = [...kept];
      for (const row of resolvedRows) {
        if (next.length >= 3) break;
        if (!next.includes(row.entryId)) {
          next.push(row.entryId);
        }
      }
      if (
        next.length === prev.length &&
        next.every((id, index) => id === prev[index])
      ) {
        return prev;
      }
      return next;
    });
  }, [resolvedRows]);

  const toggleCompareSelection = (entryId: string) => {
    setSelectedCompareIds((prev) => {
      if (prev.includes(entryId)) {
        return prev.filter((id) => id !== entryId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), entryId];
      }
      return [...prev, entryId];
    });
  };

  const comparedRows = useMemo(() => {
    const picked = resolvedRows.filter((r) =>
      selectedCompareIds.includes(r.entryId),
    );
    return picked.length > 0 ? picked.slice(0, 3) : resolvedRows.slice(0, 3);
  }, [resolvedRows, selectedCompareIds]);

  const budgetTargetRows = activeTab === 'compare' ? comparedRows : resolvedRows;
  const familyBudget = useMemo(
    () => estimateMonthlyFamilyBudget(budgetTargetRows),
    [estimateMonthlyFamilyBudget, budgetTargetRows],
  );

  const sampleOriginLabel =
    resolvedRows.find((r) => r.commutePlan)?.commutePlan?.originLabel ||
    ORIGIN_PRESETS.find((p) => p.id === selectedPresetId)?.label ||
    'Bataan / Pampanga';

  const handleCopySummary = async () => {
    const ok = await copyTextSafely(
      formatFamilyPlanText({
        studentTrack,
        originLabel: sampleOriginLabel,
        items: [],
        compareRows: resolvedRows,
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

  const openRowDetail = (row: ShortlistCompareRow) => {
    onClose();
    if (row.kind === 'program' && row.program) {
      onNavigate({ view: 'program-detail', programId: row.program.id });
    } else if (row.kind === 'tesda') {
      onNavigate({ view: 'tesda' });
    } else if (row.kind === 'work' && row.workOpportunity) {
      onNavigate({
        view: 'work-business',
        exitType: row.workOpportunity.exitType,
      });
    }
  };

  return (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Saved pathways shortlist, side-by-side comparison, and monthly family budget estimator"
          variants={BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#231710]/40 p-3 sm:p-4 print:hidden will-change-[opacity]"
        >
          <motion.div
            variants={SHEET_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90svh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] sm:rounded-[32px] ios-glass-strong will-change-[transform,opacity]"
          >
            {/* Header */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#5C3A21]/[0.08] px-4 py-4 sm:px-6">
              <div className="flex items-center gap-2 min-w-0">
                <Bookmark
                  className="h-4 w-4 shrink-0 text-[#9A6B00]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-base sm:text-lg font-bold text-[#231710] truncate">
                  Shortlist, Compare &amp; Family Budget ({resolvedRows.length})
                </h2>
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 opacity-40 transition-[transform,opacity] duration-200 hover:scale-125 hover:opacity-100"
                >
                  <SaikiKCoffeeJellyIcon className="h-4.5 w-4.5" />
                </span>
              </div>

              <div className="flex items-center gap-2">
                {resolvedRows.length > 0 && (
                  <LayoutGroup id="shortlist-tabs">
                    <div
                      role="tablist"
                      aria-label="Shortlist sections"
                      className="ios-tablist-track inline-flex rounded-full p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'saved'}
                        onClick={() => setActiveTab('saved')}
                        className={`relative min-h-[38px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          activeTab === 'saved'
                            ? 'text-[#231710] font-bold'
                            : 'font-semibold text-[#5C4738] hover:text-[#231710]'
                        }`}
                      >
                        {activeTab === 'saved' && (
                          <motion.span
                            layoutId="shortlist-tab-pill"
                            transition={SPRING.tab}
                            className="ios26-btn-gold absolute inset-0 rounded-full"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">Saved ({resolvedRows.length})</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'compare'}
                        onClick={() => setActiveTab('compare')}
                        className={`relative inline-flex min-h-[38px] whitespace-nowrap items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          activeTab === 'compare'
                            ? 'text-[#231710] font-bold'
                            : 'font-semibold text-[#5C4738] hover:text-[#231710]'
                        }`}
                      >
                        {activeTab === 'compare' && (
                          <motion.span
                            layoutId="shortlist-tab-pill"
                            transition={SPRING.tab}
                            className="ios26-btn-gold absolute inset-0 rounded-full"
                            aria-hidden="true"
                          />
                        )}
                        <Columns2 className="relative z-10 h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="relative z-10">Compare ({comparedRows.length})</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'print'}
                        onClick={() => setActiveTab('print')}
                        className={`relative inline-flex min-h-[38px] whitespace-nowrap items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          activeTab === 'print'
                            ? 'text-[#231710] font-bold'
                            : 'font-semibold text-[#5C4738] hover:text-[#231710]'
                        }`}
                      >
                        {activeTab === 'print' && (
                          <motion.span
                            layoutId="shortlist-tab-pill"
                            transition={SPRING.tab}
                            className="ios26-btn-gold absolute inset-0 rounded-full"
                            aria-hidden="true"
                          />
                        )}
                        <Printer className="relative z-10 h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="relative z-10">Family Print</span>
                      </button>
                    </div>
                  </LayoutGroup>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close saved shortlist"
                  className="ios26-btn-stone inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#231710] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {resolvedRows.length > 0 && (
                /* Monthly Family Budget Estimator Summary Bar */
                <div
                  data-testid="monthly-family-budget-bar"
                  className="rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB]/90 p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Wallet
                        className="h-4 w-4 shrink-0 text-[#9A6B00]"
                        aria-hidden="true"
                      />
                      <p className="font-display text-sm font-bold text-[#231710]">
                        Monthly Family Budget Estimator ({budgetTargetRows.length}{' '}
                        {budgetTargetRows.length === 1 ? 'pathway' : 'pathways'})
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#5C4738]">
                      Origin: {sampleOriginLabel}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#D99B00]/30 bg-white/85 px-3 py-2">
                      <p className="text-[11px] font-semibold text-[#756153]">
                        Tuition / Fees (After Free Ed / Aid)
                      </p>
                      <p className="mt-0.5 font-display text-sm font-extrabold text-[#231710] tabular-nums">
                        {familyBudget.tuitionRangeLabel}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#D99B00]/30 bg-white/85 px-3 py-2">
                      <p className="text-[11px] font-semibold text-[#756153]">
                        Estimated 20-Day Commute
                      </p>
                      <p className="mt-0.5 font-display text-sm font-extrabold text-[#231710] tabular-nums">
                        {familyBudget.commuteRangeLabel}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#15803D]/25 bg-[#F0FDF4] px-3 py-2">
                      <p className="text-[11px] font-semibold text-[#166534]">
                        Net Monthly Out-of-Pocket Range
                      </p>
                      <p className="mt-0.5 font-display text-sm font-extrabold text-[#14532D] tabular-nums">
                        {familyBudget.outOfPocketRangeLabel}
                      </p>
                    </div>
                  </div>

                  {(familyBudget.lowestOptionTitle ||
                    familyBudget.earningNotes.length > 0) && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#433227]">
                      {familyBudget.lowestOptionTitle && (
                        <span>
                          <strong>Lowest monthly cost:</strong>{' '}
                          {familyBudget.lowestOptionTitle}
                        </span>
                      )}
                      {familyBudget.earningNotes.length > 0 && (
                        <span className="font-semibold text-[#166534]">
                          Income / Grants: {familyBudget.earningNotes.join(' · ')}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {resolvedRows.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-base font-semibold text-[#231710]">
                    No saved pathways yet
                  </p>
                  <p className="mt-1.5 mx-auto max-w-md text-sm text-[#5C4738]">
                    Tap &ldquo;Save&rdquo; on any College course, TESDA NC/Diploma qualification, or Work &amp; Business hub to compare up to 3 pathways side by side and estimate monthly family expenses.
                  </p>
                </div>
              ) : activeTab === 'saved' ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {resolvedRows.map((row) => {
                    const meta = getKindMeta(row);
                    const Icon = meta.Icon;
                    const isPickedForCompare = selectedCompareIds.includes(row.entryId);

                    return (
                      <div
                        key={row.entryId}
                        className="flex flex-col justify-between rounded-2xl border border-[#5C3A21]/14 bg-white p-4 shadow-[0_2px_10px_rgba(35,23,16,0.04)]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold ${meta.className}`}
                            >
                              <Icon className="h-3 w-3" aria-hidden="true" />
                              <span>{meta.badge}</span>
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleCompareSelection(row.entryId)}
                                aria-pressed={isPickedForCompare}
                                className={`min-h-[34px] rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                                  isPickedForCompare
                                    ? 'ios26-btn-dark text-[#FFFDF9]'
                                    : 'ios26-btn-stone text-[#4A2E1A]'
                                }`}
                              >
                                {isPickedForCompare ? 'In Compare' : '+ Compare'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemove(row.entryId)}
                                aria-label={`Remove ${row.title} from saved`}
                                className="text-[#756153] hover:text-[#B91C1C] p-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <h3 className="mt-2 font-display text-base font-bold text-[#231710]">
                            {row.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#5C4738]">
                            {row.subtitle} · {row.provinceCity}
                          </p>

                          {row.kind === 'program' &&
                            row.program &&
                            row.availableSchools &&
                            row.availableSchools.length > 0 && (
                              <div className="mt-3 rounded-xl bg-[#FAF7F2] p-3 space-y-2">
                                <div>
                                  <label
                                    htmlFor={`shortlist-school-${row.program.id}`}
                                    className="block font-sans text-xs font-semibold text-[#5C4738]"
                                  >
                                    Target School for Compare &amp; Print
                                  </label>
                                  <select
                                    id={`shortlist-school-${row.program.id}`}
                                    value={row.selectedSchool?.id ?? ''}
                                    onChange={(e) =>
                                      onSelectSchoolForProgram(
                                        row.program!.id,
                                        e.target.value,
                                      )
                                    }
                                    className="mt-1 block min-h-[36px] w-full rounded-lg border border-[#5C3A21]/14 bg-white px-2.5 py-1 text-xs font-medium text-[#231710]"
                                  >
                                    {row.availableSchools.map((s) => (
                                      <option key={s.id} value={s.id}>
                                        {s.name} ({s.province})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                {row.selectedSchool?.campuses &&
                                  row.selectedSchool.campuses.length > 1 && (
                                    <div>
                                      <label
                                        htmlFor={`shortlist-branch-${row.program.id}`}
                                        className="block font-sans text-[11px] font-semibold text-[#5C4738]"
                                      >
                                        Campus Branch
                                      </label>
                                      <select
                                        id={`shortlist-branch-${row.program.id}`}
                                        value={row.selectedBranch?.id ?? ''}
                                        onChange={(e) =>
                                          onSelectBranchForProgram(
                                            row.program!.id,
                                            e.target.value,
                                          )
                                        }
                                        className="mt-1 block min-h-[34px] w-full rounded-lg border border-[#5C3A21]/14 bg-white px-2.5 py-1 text-xs font-medium text-[#231710]"
                                      >
                                        {row.selectedSchool.campuses.map((c) => (
                                          <option key={c.id} value={c.id}>
                                            {c.shortName} ({c.province})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}
                              </div>
                            )}

                          <div className="mt-3 rounded-xl border border-[#5C3A21]/10 bg-[#FAF7F2] p-3 text-xs space-y-1">
                            <p className="font-semibold text-[#231710]">
                              {row.estimatedTuitionLabel}
                            </p>
                            <p className="text-[#5C4738]">
                              {row.scholarshipOrSubsidy}
                            </p>
                            <p className="font-bold text-[#9A6B00] tabular-nums">
                              Est. Monthly Out-of-Pocket: {row.monthlyBudgetLabel}
                            </p>
                            {row.earningNote && (
                              <p className="font-semibold text-[#166534]">
                                {row.earningNote}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#5C3A21]/[0.06] pt-3">
                          <button
                            type="button"
                            onClick={() => openRowDetail(row)}
                            className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-[#4A2E1A] hover:text-[#9A6B00] hover:underline"
                          >
                            <span>
                              {row.kind === 'program'
                                ? 'View Course Guide'
                                : row.kind === 'tesda'
                                  ? 'Open TESDA Hub'
                                  : 'Open Work & Biz Hub'}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          {row.commuteTargetId && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenCommute(
                                  row.commuteTargetId!,
                                  row.selectedBranch?.id,
                                );
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#D99B00] bg-[#FFFBEB] px-3 py-1.5 text-xs font-bold text-[#4A2E1A] hover:bg-[#F4B400]"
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
                  {/* Selection Bar for 2-3 items */}
                  <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF7F2] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-display text-sm font-bold text-[#231710]">
                          Side-by-Side Comparison (Pick 2–3 Saved Pathways)
                        </p>
                        <p className="text-xs text-[#5C4738]">
                          Tap items below to swap which 2–3 choices appear in the table.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="compare-track-select"
                          className="text-xs font-semibold text-[#5C4738]"
                        >
                          SHS Track:
                        </label>
                        <select
                          id="compare-track-select"
                          value={studentTrack}
                          onChange={(e) =>
                            onChangeTrack(e.target.value as StrandId)
                          }
                          className="rounded-xl border border-[#5C3A21]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#231710]"
                        >
                          {ALL_STRANDS.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.code}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {resolvedRows.map((row) => {
                        const selected = comparedRows.some(
                          (c) => c.entryId === row.entryId,
                        );
                        return (
                          <button
                            key={row.entryId}
                            type="button"
                            onClick={() => toggleCompareSelection(row.entryId)}
                            aria-pressed={selected}
                            className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                              selected
                                ? 'ios26-btn-dark text-[#FFFDF9]'
                                : 'ios26-btn-light text-[#433227]'
                            }`}
                          >
                            {selected ? '✓ ' : '+ '}
                            {row.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {resolvedRows.length < 2 && (
                    <p className="rounded-xl border border-[#D99B00]/40 bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#9A6B00]">
                      Tip: Save at least 2 College, TESDA, or Work &amp; Business pathways to compare them side by side.
                    </p>
                  )}

                  {/* Desktop Responsive Comparison Table */}
                  <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#5C3A21]/14 bg-white shadow-sm">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#5C3A21]/12 bg-[#FAF7F2]">
                          <th className="w-44 p-3.5 font-display font-bold text-[#5C3A21]">
                            Criteria
                          </th>
                          {comparedRows.map((row) => {
                            const meta = getKindMeta(row);
                            return (
                              <th
                                key={row.entryId}
                                className="min-w-[200px] border-l border-[#5C3A21]/10 p-3.5 align-top"
                              >
                                <span
                                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${meta.className}`}
                                >
                                  {meta.badge}
                                </span>
                                <p className="mt-1.5 font-display text-sm font-bold text-[#231710]">
                                  {row.title}
                                </p>
                                <p className="mt-0.5 font-normal text-[#5C4738]">
                                  {row.commuteTargetName}
                                </p>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#5C3A21]/10">
                        <tr>
                          <th className="bg-[#FAF7F2]/60 p-3 font-semibold text-[#5C3A21]">
                            Province / City
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 font-medium text-[#231710]"
                            >
                              {row.provinceCity}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <th className="bg-[#FAF7F2]/60 p-3 font-semibold text-[#5C3A21]">
                            Pathway Type
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 font-semibold text-[#9A6B00]"
                            >
                              {row.pathwayType}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <th className="bg-[#FAF7F2]/60 p-3 font-semibold text-[#5C3A21]">
                            Estimated Tuition / Fees
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 font-medium text-[#231710]"
                            >
                              {row.estimatedTuitionLabel}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <th className="bg-[#FAF7F2]/60 p-3 font-semibold text-[#5C3A21]">
                            Scholarship / Subsidy / Pay
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 text-[#433227]"
                            >
                              <p>{row.scholarshipOrSubsidy}</p>
                              {row.earningNote && (
                                <p className="mt-1 font-semibold text-[#166534]">
                                  {row.earningNote}
                                </p>
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <th className="bg-[#FAF7F2]/60 p-3 font-semibold text-[#5C3A21]">
                            Estimated Monthly Commute
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 tabular-nums"
                            >
                              {row.commutePlan ? (
                                <>
                                  <p className="font-semibold text-[#231710]">
                                    {row.commutePlan.monthlyStudentFareRange}/mo
                                  </p>
                                  <p className="mt-0.5 text-[#5C4738]">
                                    {row.commutePlan.estimatedTime} ·{' '}
                                    {row.commutePlan.studentFareRange} student
                                  </p>
                                </>
                              ) : (
                                <span className="text-[#5C4738]">
                                  Confirm local hub
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <th className="bg-[#FAF7F2]/60 p-3 font-semibold text-[#5C3A21]">
                            Requirements
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 text-[#433227] leading-relaxed"
                            >
                              {row.requirementsSummary}
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-[#FFFBEB]/65">
                          <th className="p-3 font-bold text-[#231710]">
                            Est. Monthly Out-of-Pocket
                          </th>
                          {comparedRows.map((row) => (
                            <td
                              key={row.entryId}
                              className="border-l border-[#5C3A21]/10 p-3 font-display text-sm font-extrabold text-[#166534] tabular-nums"
                            >
                              {row.monthlyBudgetLabel}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Stacked Comparison Cards */}
                  <div className="grid gap-3 md:hidden">
                    {comparedRows.map((row) => {
                      const meta = getKindMeta(row);
                      return (
                        <div
                          key={row.entryId}
                          className="rounded-2xl border border-[#5C3A21]/14 bg-white p-4 space-y-2.5 text-xs shadow-sm"
                        >
                          <div>
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${meta.className}`}
                            >
                              {meta.badge}
                            </span>
                            <h3 className="mt-1 font-display text-base font-bold text-[#231710]">
                              {row.title}
                            </h3>
                            <p className="text-[#5C4738]">
                              {row.commuteTargetName} ({row.provinceCity})
                            </p>
                          </div>

                          <dl className="grid grid-cols-2 gap-2 border-t border-[#5C3A21]/10 pt-2.5">
                            <div>
                              <dt className="font-semibold text-[#756153]">
                                Pathway Type
                              </dt>
                              <dd className="mt-0.5 font-semibold text-[#9A6B00]">
                                {row.pathwayType}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-semibold text-[#756153]">
                                Out-of-Pocket / mo
                              </dt>
                              <dd className="mt-0.5 font-bold text-[#166534] tabular-nums">
                                {row.monthlyBudgetLabel}
                              </dd>
                            </div>
                            <div className="col-span-2">
                              <dt className="font-semibold text-[#756153]">
                                Tuition / Fees &amp; Aid
                              </dt>
                              <dd className="mt-0.5 text-[#231710]">
                                {row.estimatedTuitionLabel} ·{' '}
                                {row.scholarshipOrSubsidy}
                              </dd>
                            </div>
                            <div className="col-span-2">
                              <dt className="font-semibold text-[#756153]">
                                Commute (20 Days)
                              </dt>
                              <dd className="mt-0.5 text-[#231710] tabular-nums">
                                {row.commutePlan
                                  ? `${row.commutePlan.monthlyStudentFareRange}/mo (${row.commutePlan.estimatedTime})`
                                  : 'Confirm location'}
                              </dd>
                            </div>
                            <div className="col-span-2">
                              <dt className="font-semibold text-[#756153]">
                                Requirements
                              </dt>
                              <dd className="mt-0.5 text-[#433227]">
                                {row.requirementsSummary}
                              </dd>
                            </div>
                          </dl>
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
                        {ALL_STRANDS.map((s) => (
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
                      <p className="text-xs font-bold uppercase tracking-wide text-[#9A6B00]">
                        MMDBCSI · Grade 12 Family Pathway &amp; Budget Plan
                      </p>
                      <p className="mt-1 text-xs text-[#433227]">
                        Previous SHS Pathway:{' '}
                        <strong>{studentTrack.toUpperCase()}</strong> · Home Origin:{' '}
                        <strong>{sampleOriginLabel}</strong>
                      </p>
                    </div>

                    <div className="space-y-3">
                      {resolvedRows.map((row, idx) => (
                        <div
                          key={row.entryId}
                          className="rounded-xl border border-[#5C3A21]/12 bg-[#FAF7F2]/60 p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-display text-sm font-bold text-[#231710]">
                              {idx + 1}. {row.title}
                            </p>
                            <span className="font-semibold text-[#9A6B00]">
                              {row.pathwayType}
                            </span>
                          </div>
                          <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2 text-[#433227]">
                            <p>
                              <strong>Provider:</strong> {row.commuteTargetName} (
                              {row.provinceCity})
                            </p>
                            <p>
                              <strong>Tuition / Fees:</strong>{' '}
                              {row.estimatedTuitionLabel}
                            </p>
                            <p>
                              <strong>Commute (20 days):</strong>{' '}
                              {row.commutePlan
                                ? `${row.commutePlan.estimatedTime} · ${row.commutePlan.monthlyStudentFareRange}/mo`
                                : 'Confirm route'}
                            </p>
                            <p className="font-semibold text-[#166534]">
                              <strong>Monthly Out-of-Pocket:</strong>{' '}
                              {row.monthlyBudgetLabel}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {resolvedRows.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#5C3A21]/[0.08] bg-[#FAF7F2] px-5 py-4 sm:px-6">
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
                    className="ios26-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-semibold text-[#231710] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#166534]"
                          aria-hidden="true"
                        />
                        <span>Copied Summary</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5 text-[#9A6B00]"
                          aria-hidden="true"
                        />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrint}
                    className="ios26-btn-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-[#231710] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print / Save Family PDF</span>
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
  );
}
