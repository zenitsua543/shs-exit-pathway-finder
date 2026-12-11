import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS } from '../utils/motion';
import {
  Bus,
  Clock,
  Crosshair,
  ExternalLink,
  MapPin,
  Navigation,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  commuteModalBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';
import { SteelBallIcon, TeleportWaypointIcon } from './FandomMotifs';

interface CommutePlannerModalProps {
  isOpen: boolean;
  initialInstitutionId?: string | null;
  initialBranchId?: string | null;
  selectedPresetId: string;
  customOrigin: string;
  onChangeOrigin: (presetId: string, customOrigin: string) => void;
  onClose: () => void;
}

type CommuteBundle = NonNullable<
  ReturnType<typeof commuteModalBundleLoader.getSync>
>;

export function CommutePlannerModal(props: CommutePlannerModalProps) {
  const mods = useAsyncLoader(commuteModalBundleLoader, props.isOpen);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'error'>(
    'idle',
  );
  const [gpsMessage, setGpsMessage] = useState<string>('');

  return (
    <AnimatePresence
      onExitComplete={() => {
        setGpsStatus('idle');
        setGpsMessage('');
      }}
    >
      {props.isOpen && mods && (
        <CommutePlannerContent
          key="commute-modal-sheet"
          {...props}
          mods={mods}
          gpsStatus={gpsStatus}
          setGpsStatus={setGpsStatus}
          gpsMessage={gpsMessage}
          setGpsMessage={setGpsMessage}
        />
      )}
    </AnimatePresence>
  );
}

function CommutePlannerContent({
  isOpen,
  initialInstitutionId,
  initialBranchId,
  selectedPresetId,
  customOrigin,
  onChangeOrigin,
  onClose,
  mods,
  gpsStatus,
  setGpsStatus,
  gpsMessage,
  setGpsMessage,
}: CommutePlannerModalProps & {
  mods: CommuteBundle;
  gpsStatus: 'idle' | 'locating' | 'error';
  setGpsStatus: (next: 'idle' | 'locating' | 'error') => void;
  gpsMessage: string;
  setGpsMessage: (next: string) => void;
}) {
  const { resolveInstitutionRef } = mods.institutions;
  const {
    ORIGIN_PRESETS,
    buildCommutePlan,
    getAllCommuteTargets,
    getCommuteTargetById,
  } = mods.extras;
  const { t } = useLanguage();
  const [targetId, setTargetId] = useState<string>(
    initialInstitutionId || 'bpsu',
  );
  const [branchId, setBranchId] = useState<string>(initialBranchId || '');

  const allTargets = useMemo(
    () => getAllCommuteTargets(),
    [getAllCommuteTargets],
  );
  const BATAAN_COLLEGES = useMemo(
    () =>
      allTargets.filter(
        (target) => target.province === 'Bataan' && target.kind === 'college',
      ),
    [allTargets],
  );
  const BATAAN_TESDA = useMemo(
    () =>
      allTargets.filter(
        (target) => target.province === 'Bataan' && target.kind === 'tesda',
      ),
    [allTargets],
  );
  const PAMPANGA_COLLEGES = useMemo(
    () =>
      allTargets.filter(
        (target) => target.province === 'Pampanga' && target.kind === 'college',
      ),
    [allTargets],
  );
  const PAMPANGA_TESDA = useMemo(
    () =>
      allTargets.filter(
        (target) => target.province === 'Pampanga' && target.kind === 'tesda',
      ),
    [allTargets],
  );
  const WORK_HUBS = useMemo(
    () => allTargets.filter((target) => target.kind === 'work'),
    [allTargets],
  );
  useEffect(() => {
    if (!isOpen || !initialInstitutionId) return;
    const resolved = resolveInstitutionRef(
      initialInstitutionId,
      initialBranchId || undefined,
    );
    if (resolved.institution) {
      const nextTargetId = resolved.institution.id;
      const nextBranchId = resolved.branch?.id ?? '';
      setTargetId((prev) => (prev === nextTargetId ? prev : nextTargetId));
      setBranchId((prev) => (prev === nextBranchId ? prev : nextBranchId));
    } else if (getCommuteTargetById(initialInstitutionId)) {
      setTargetId((prev) =>
        prev === initialInstitutionId ? prev : initialInstitutionId,
      );
      setBranchId((prev) => (prev === '' ? prev : ''));
    }
  }, [isOpen, initialInstitutionId, initialBranchId, getCommuteTargetById, resolveInstitutionRef]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const resolvedSchool = useMemo(
    () => resolveInstitutionRef(targetId, branchId || undefined),
    [resolveInstitutionRef, targetId, branchId],
  );
  const availableBranches = resolvedSchool.institution?.campuses ?? [];
  const targetDestination = useMemo(
    () =>
      getCommuteTargetById(targetId, branchId || undefined) ?? allTargets[0],
    [getCommuteTargetById, allTargets, targetId, branchId],
  );
  const plan = useMemo(
    () => buildCommutePlan(customOrigin, targetDestination, selectedPresetId),
    [buildCommutePlan, customOrigin, targetDestination, selectedPresetId],
  );

  const handleUseMyGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      setGpsMessage(
        'GPS location is not supported in this browser—type your barangay/landmark or select your town below.',
      );
      return;
    }

    setGpsStatus('locating');
    setGpsMessage('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsText = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
        onChangeOrigin(selectedPresetId, coordsText);
        setGpsStatus('idle');
        setGpsMessage('Using your current GPS pin for Google Maps & fare estimate.');
      },
      () => {
        setGpsStatus('error');
        setGpsMessage(
          'Location permission unavailable—type your barangay or landmark above, or pick your town below.',
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 },
    );
  };

  const verdictStyle =
    plan.commuteVerdict === 'Daily Commute Friendly'
      ? 'border-[#15803D]/25 bg-[#F0FDF4] text-[#166534]'
      : plan.commuteVerdict === 'Moderate Commute'
        ? 'border-[#D99B00]/45 bg-[#FFFBEB] text-[#9A6B00]'
        : 'border-[#5C3A21]/20 bg-[#FAF7F2] text-[#4A2E1A]';

  return (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Commute route and fare planner"
          variants={BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#231710]/40 p-4 will-change-[opacity]"
        >
          <motion.div
            variants={SHEET_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88svh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px] ios-glass-strong will-change-[transform,opacity]"
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#5C3A21]/[0.08] px-5 py-4 sm:px-6">
              <div className="flex items-start gap-2.5 min-w-0">
                <Bus className="mt-1 h-5 w-5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold leading-snug text-[#231710]">
                    {t.commute.title}
                  </h2>
                  <p className="mt-0.5 font-sans text-xs leading-relaxed text-[#5C4738]">
                    {t.commute.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  aria-hidden="true"
                  className="inline-flex opacity-40 transition-[transform,opacity] duration-200 hover:scale-125 hover:rotate-90 hover:opacity-100"
                >
                  <SteelBallIcon className="h-5 w-5" />
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close commute planner"
                  className="ios26-btn-stone inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#231710] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Step 1: Prominent Current Location Input + GPS + Quick Town Dropdown */}
              <div className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF7F2] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="commute-custom-origin"
                    className="block font-sans text-xs font-bold text-[#231710]"
                  >
                    {t.commute.originTitle}
                  </label>
                  <button
                    type="button"
                    onClick={handleUseMyGps}
                    disabled={gpsStatus === 'locating'}
                    className="ios26-btn-amber-soft inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#4A2E1A] disabled:opacity-60 cursor-pointer"
                  >
                    <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {gpsStatus === 'locating'
                        ? t.commute.gpsLocating
                        : t.commute.gpsBtn}
                    </span>
                  </button>
                </div>

                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9A6B00]"
                    aria-hidden="true"
                  />
                  <input
                    id="commute-custom-origin"
                    type="text"
                    value={customOrigin}
                    onChange={(e) => {
                      setGpsMessage('');
                      onChangeOrigin(selectedPresetId, e.target.value);
                    }}
                    placeholder={t.commute.originPlaceholder}
                    className="block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/15 bg-white py-2 pr-9 pl-10 font-sans text-sm text-[#231710] placeholder:text-[#756153]"
                  />
                  {customOrigin && (
                    <button
                      type="button"
                      onClick={() => {
                        setGpsMessage('');
                        onChangeOrigin(selectedPresetId, '');
                      }}
                      aria-label="Clear typed current location"
                      className="ios26-btn-stone absolute top-1/2 right-2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C4738] hover:text-[#231710] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {gpsMessage && (
                  <p
                    className={`text-xs ${
                      gpsStatus === 'error' ? 'text-[#B45309]' : 'text-[#166534]'
                    }`}
                  >
                    {gpsMessage}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="commute-origin-preset"
                    className="block font-sans text-xs font-medium text-[#5C4738]"
                  >
                    {t.commute.presetLabel}
                  </label>
                  <select
                    id="commute-origin-preset"
                    value={selectedPresetId}
                    onChange={(e) => {
                      setGpsMessage('');
                      onChangeOrigin(e.target.value, '');
                    }}
                    className="mt-1.5 block min-h-[42px] w-full rounded-2xl border border-[#5C3A21]/15 bg-white px-3 py-2 font-sans text-sm text-[#231710]"
                  >
                    <optgroup label="Bataan Towns &amp; Landmarks">
                      {ORIGIN_PRESETS.filter((p) => p.province === 'Bataan').map(
                        (preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ),
                      )}
                    </optgroup>
                    <optgroup label="Pampanga Hubs">
                      {ORIGIN_PRESETS.filter((p) => p.province === 'Pampanga').map(
                        (preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ),
                      )}
                    </optgroup>
                  </select>
                </div>
              </div>

              {/* Step 2: Target College OR TESDA Center + Branch Picker */}
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="commute-target-school"
                    className="block font-sans text-xs font-bold text-[#231710]"
                  >
                    {t.commute.destinationTitle}
                  </label>
                  <select
                    id="commute-target-school"
                    value={targetId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setTargetId(nextId);
                      const nextResolved = resolveInstitutionRef(nextId);
                      setBranchId(nextResolved.branch?.id ?? '');
                    }}
                    className="mt-1.5 block min-h-[44px] w-full rounded-2xl border border-[#5C3A21]/15 bg-white px-3 py-2 font-sans text-sm text-[#231710]"
                  >
                    <optgroup label="Bataan TESDA Training Centers">
                      {BATAAN_TESDA.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Bataan Colleges &amp; Universities">
                      {BATAAN_COLLEGES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Pampanga TESDA Training Centers">
                      {PAMPANGA_TESDA.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Pampanga Colleges &amp; Universities">
                      {PAMPANGA_COLLEGES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Work &amp; Business Hubs (Bataan &amp; Pampanga)">
                      {WORK_HUBS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {availableBranches.length > 1 && (
                  <div className="rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB]/85 p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="commute-target-branch"
                        className="font-sans text-xs font-bold text-[#4A2E1A] tabular-nums"
                      >
                        Select Campus / Branch ({availableBranches.length} campuses)
                      </label>
                      <span className="font-sans text-[11px] font-medium text-[#9A6B00]">
                        {targetDestination.province}
                      </span>
                    </div>
                    <select
                      id="commute-target-branch"
                      value={resolvedSchool.branch?.id ?? ''}
                      onChange={(e) => setBranchId(e.target.value)}
                      className="block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/18 bg-white px-3 py-1.5 font-sans text-xs font-semibold text-[#231710]"
                    >
                      {availableBranches.map((campus) => (
                        <option key={campus.id} value={campus.id}>
                          {campus.name} — {campus.location}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* At-a-Glance Predicted Fare & Time Summary */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#5C3A21]/12 bg-white p-4">
                  <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-[#756153]">
                    <Wallet className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                    <span>{t.commute.fareLabel}</span>
                  </div>
                  <p className="mt-1 font-display text-lg font-bold text-[#231710] tabular-nums">
                    {plan.studentFareRange}
                  </p>
                  <p className="mt-0.5 font-sans text-xs font-semibold text-[#9A6B00] tabular-nums">
                    {t.commute.roundTripPrefix} {plan.roundTripStudentFareRange}
                  </p>
                  <p className="mt-0.5 font-sans text-xs font-semibold text-[#4A2E1A] tabular-nums">
                    {t.commute.monthlyPrefix} {plan.monthlyStudentFareRange}
                  </p>
                  <p className="mt-0.5 font-sans text-[11px] text-[#5C4738] tabular-nums">
                    {t.commute.regularOneWayPrefix} {plan.regularFareRange}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C3A21]/12 bg-white p-4">
                  <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-[#756153]">
                    <Clock className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                    <span>{t.commute.timeLabel}</span>
                  </div>
                  <p className="mt-1 font-display text-lg font-bold text-[#231710] tabular-nums">
                    {plan.estimatedTime}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-[#5C4738]">
                    {t.commute.oneWayEstimateSub}
                  </p>
                  <p className="mt-1 font-sans text-[11px] font-medium text-[#9A6B00] tabular-nums">
                    {t.commute.dormEstimatePrefix} {plan.nearbyDormEstimate}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#5C3A21]/12 bg-white p-4 flex flex-col justify-between">
                  <div>
                    <span className="font-sans text-xs font-medium text-[#756153]">
                      {t.commute.commuteTypeLabel}
                    </span>
                    <div className="mt-1.5">
                      <span
                        className={`inline-flex w-fit items-center rounded-lg border px-2.5 py-1 font-sans text-xs font-semibold ${verdictStyle}`}
                      >
                        {plan.commuteVerdict}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 font-sans text-[11px] font-semibold text-[#9A6B00]">
                    {targetDestination.badgeLabel}
                  </p>
                </div>
              </div>

              {/* Step-by-Step Transit Guide */}
              <div className="group rounded-2xl border border-[#5C3A21]/12 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#5C3A21]/[0.08]">
                  <div className="flex items-center gap-2">
                    <TeleportWaypointIcon className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110" />
                    <h3 className="font-display text-base font-bold text-[#231710]">
                      {t.commute.routeTitle}
                    </h3>
                  </div>
                  <span className="font-sans text-xs font-medium text-[#5C4738]">
                    {targetDestination.province}
                  </span>
                </div>
                <ol className="mt-3 space-y-2.5 font-sans text-sm text-[#231710]">
                  {plan.steps.map((step, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFFBEB] border border-[#D99B00]/45 text-xs font-bold text-[#9A6B00]">
                        {index + 1}
                      </span>
                      <span className="leading-relaxed text-[#433227]">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 rounded-xl bg-[#FAF7F2] px-3 py-2.5 font-sans text-xs leading-relaxed text-[#5C4738]">
                  {plan.costTip}
                </p>
              </div>
            </div>

            {/* Footer with Direct Google Maps Route Redirect */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#5C3A21]/[0.08] bg-[#FAF7F2] px-5 py-3.5 sm:px-6 sm:py-4">
              <p className="font-sans text-xs text-[#5C4738]">
                Route from <strong className="text-[#231710]">{plan.originLabel}</strong> to{' '}
                <strong className="text-[#231710]">{targetDestination.name}</strong>
              </p>
              <a
                href={plan.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ios26-btn-bronze inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-semibold text-white"
              >
                <Navigation className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                <span>{t.commute.openMapsBtn}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
  );
}
