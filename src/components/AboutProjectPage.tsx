import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Award,
  Check,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Heart,
  HelpCircle,
  Info,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  QrCode,
  Route,
  School,
  Send,
  Share2,
  Star,
  Users,
} from 'lucide-react';
import { RESEARCH_PROJECT_INFO } from '../data/projectInfo';
import { PEAC_OVERVIEW } from '../data/peac';
import type { AppRoute } from '../types/directory';
import {
  DEVELOPER_CREDITS,
  TEAM_CREDITS,
  buildDeveloperMailto,
  computeFeedbackSummary,
  loadFeedbackEntries,
  type FeedbackEntry,
} from '../utils/feedback';
import { moderateFeedbackSubmission } from '../utils/feedbackModeration';

type FeedbackRemoteModule = typeof import('../utils/feedbackRemote');
let aboutFeedbackRemotePromise: Promise<FeedbackRemoteModule> | null = null;
function getFeedbackRemote(): Promise<FeedbackRemoteModule> {
  if (!aboutFeedbackRemotePromise) {
    aboutFeedbackRemotePromise = import('../utils/feedbackRemote');
  }
  return aboutFeedbackRemotePromise;
}
import {
  downloadProjectSourceZip,
  getExportableFilePaths,
  type ProjectZipResult,
} from '../utils/projectExport';
import { copyTextSafely } from '../utils/lightHelpers';
import { Breadcrumbs } from './Breadcrumbs';
import {
  BlueMoonWeedIcon,
  DrStoneFlaskIcon,
  FrierenStaffIcon,
  GojoGlassesIcon,
  HaikyuuVolleyballIcon,
  JoestarBirthmarkIcon,
  JotaroBadgeIcon,
  MoraTriquetraIcon,
  NoFaceIcon,
  SaikiKCoffeeJellyIcon,
  SaikiKGlassesIcon,
  SaikiKLimitersIcon,
  SanjiChefIcon,
  StandArrowIcon,
  SteelBallIcon,
  StrawHatIcon,
  WingsOfFreedomIcon,
} from './FandomMotifs';

interface AboutProjectPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenTutorial: () => void;
  onOpenQrPoster: () => void;
}

export function AboutProjectPage({
  onNavigate,
  onOpenTutorial,
  onOpenQrPoster,
}: AboutProjectPageProps) {
  const [downloading, setDownloading] = useState(false);
  const [zipResult, setZipResult] = useState<ProjectZipResult | null>(null);
  const [zipError, setZipError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [sectionOrRole, setSectionOrRole] = useState('');
  const [comment, setComment] = useState('');
  const [submittedNote, setSubmittedNote] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [feedbackEntries, setFeedbackEntries] = useState<FeedbackEntry[]>(() =>
    loadFeedbackEntries(),
  );
  const summary = useMemo(
    () => computeFeedbackSummary(feedbackEntries),
    [feedbackEntries],
  );
  const sourceFiles = useMemo(() => getExportableFilePaths(), []);

  const mountedRef = useRef(true);
  const remoteStartedRef = useRef(false);
  const remoteCleanupRef = useRef<() => void>(() => {});
  const [remoteSyncStarted, setRemoteSyncStarted] = useState(false);

  const ensureRemoteSync = useCallback(() => {
    if (!mountedRef.current || remoteStartedRef.current) return;
    remoteStartedRef.current = true;
    setRemoteSyncStarted(true);
    let unsubAuth = () => {};
    let unsubFeedback = () => {};
    remoteCleanupRef.current = () => {
      unsubAuth();
      unsubFeedback();
    };
    void getFeedbackRemote()
      .then((remote) => {
        if (!mountedRef.current) return;
        unsubAuth = remote.subscribeFeedbackAuth(({ user, ready }) => {
          setAuthUser(user);
          setAuthReady(ready);
          if (user?.displayName) {
            setAuthor((prev) => prev || user.displayName || '');
          }
        });
        unsubFeedback = remote.subscribePublicFeedback((entries) => {
          setFeedbackEntries(entries);
        });
      })
      .catch(() => {
        if (mountedRef.current) setAuthReady(true);
      });
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      remoteCleanupRef.current();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    if (authBusy) return;
    ensureRemoteSync();
    setAuthBusy(true);
    setSubmittedNote(null);
    try {
      const remote = await getFeedbackRemote();
      const signedIn = await remote.signInWithGoogleForFeedback();
      if (signedIn.displayName) {
        setAuthor((prev) => prev || signedIn.displayName || '');
      }
    } catch {
      setSubmittedNote({
        type: 'error',
        text: 'Google Sign-In was cancelled or blocked. Please try again.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const remote = await getFeedbackRemote();
      await remote.signOutFeedbackUser();
      setSubmittedNote(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDownloadSource = async () => {
    setDownloading(true);
    setZipError(null);
    try {
      const result = await downloadProjectSourceZip();
      setZipResult(result);
    } catch (err) {
      setZipError(
        err instanceof Error
          ? err.message
          : 'Could not generate the ZIP archive. Please try again.',
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyPortalLink = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? window.location.origin + window.location.pathname
        : '';
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    }
  };

  const handleAboutFeedbackSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!authUser) {
      setSubmittedNote({
        type: 'error',
        text: 'Please sign in with Google first before posting a review.',
      });
      return;
    }

    if (!authUser.emailVerified) {
      setSubmittedNote({
        type: 'error',
        text: 'Your Google account email must be verified before posting.',
      });
      return;
    }

    const moderation = moderateFeedbackSubmission({
      author,
      sectionOrRole,
      comment,
    });

    if (!moderation.allowed) {
      setSubmittedNote({
        type: 'error',
        text:
          moderation.reason === 'empty'
            ? 'Please enter a brief feedback message first.'
            : moderation.reason === 'inappropriate'
              ? 'Your feedback contains inappropriate language and cannot be posted.'
              : 'Your review exceeds the 280-character limit.',
      });
      return;
    }

    setIsSubmitting(true);
    setSubmittedNote(null);
    try {
      const remote = await getFeedbackRemote();
      const saved = await remote.submitPublicFeedback({
        author,
        sectionOrRole,
        rating,
        comment,
      });
      setFeedbackEntries((prev) => [
        saved,
        ...prev.filter((item) => item.id !== saved.id),
      ]);
      setSectionOrRole('');
      setComment('');
      setRating(5);
      setSubmittedNote({
        type: 'success',
        text: 'Thank you! Your verified star rating and feedback are now live.',
      });
    } catch {
      setSubmittedNote({
        type: 'error',
        text: 'Could not publish your feedback. Make sure you are signed in and keep wording respectful.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', route: { view: 'home' } },
          { label: 'About SHS Exit' },
        ]}
        backLabel="Back to Home"
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Dark Espresso Hero Masthead */}
      <div className="ios-glass-dark relative mt-4 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2D1A0E] via-[#3A2312] to-[#4A2E1A] p-6 sm:p-8 text-center text-[#FFFDF9] shadow-[0_18px_40px_-18px_rgba(35,23,16,0.48)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(253, 230, 138, 0.16) 0%, rgba(202, 138, 4, 0.08) 44%, transparent 74%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#FDE68A]">
            Research Project · {RESEARCH_PROJECT_INFO.schoolAbbreviation}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#FFFDF9] sm:text-4xl">
            About {RESEARCH_PROJECT_INFO.projectName}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#F5E6D3]/90">
            {RESEARCH_PROJECT_INFO.officialTitle}
          </p>
        </div>
      </div>

      {/* MMDBCSI Campus & Official Facebook Showcase (kept strictly off Homepage Hero) */}
      <article className="ios-card mt-9 overflow-hidden rounded-[28px]">
        <div className="grid md:grid-cols-12">
          <div className="relative min-h-[220px] bg-[#4A2E1A] md:col-span-5">
            <img
              src="/assets/aistudio/Messenger_creation_8DDFCFCF-FE29-47BC-B3B7-0F899D8E2E2E_647714ad.jpeg"
              alt="Mother Margherita De Brincat Catholic School, Inc. campus facade in Tucop, Dinalupihan, Bataan"
              loading="eager"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#321E10]/85 via-[#321E10]/20 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-white">
              <img
                src="/assets/aistudio/received_4648486112095613_047fcebd.webp"
                alt="MMDBCSI official seal"
                width={48}
                height={48}
                referrerPolicy="no-referrer"
                className="h-12 w-12 shrink-0 rounded-full bg-white p-0.5 ring-2 ring-[#FDE68A]"
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold leading-tight">
                  Mother Margherita De Brincat Catholic School, Inc.
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#FDE68A]">
                  “Peace and Good through Quality Education”
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#9A6B00]">
                <School className="h-4 w-4" aria-hidden="true" />
                <span>Our School Community · The Brincatians</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#231710]">
                Built for MMDBCSI Grade 12 Seniors &amp; Families
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#433227]">
                SHS Exit helps Senior High School learners in Dinalupihan and nearby Bataan and Pampanga communities compare post-Grade 12 degree pathways, TESDA certifications, and local commute costs in one place.
              </p>
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#5C3A21]/10 bg-[#FAF4E8] px-3.5 py-2.5 text-xs text-[#433227]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]" aria-hidden="true" />
                <span>
                  <strong className="text-[#231710]">Campus Location:</strong> Kamias Road, Brgy. Tucop, Dinalupihan, Bataan
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.facebook.com/share/1EWYbU6Aw7/"
                target="_blank"
                rel="noopener noreferrer"
                className="ios26-btn-blue inline-flex min-h-[46px] items-center gap-2 rounded-full px-4.5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <span>Visit MMDBCSI Official Facebook Page</span>
                <ExternalLink className="h-3.5 w-3.5 text-white/90" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenQrPoster}
                className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-4.5 py-2.5 text-xs font-bold text-[#231710] cursor-pointer"
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print School QR Poster</span>
              </button>
              <button
                type="button"
                onClick={onOpenTutorial}
                className="ios26-btn-amber-soft inline-flex min-h-[46px] items-center gap-2 rounded-full px-4.5 py-2.5 text-xs font-bold text-[#4A2E1A] cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                <span>Open Tutorial</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* PEAC & E-GASTPE Voucher Information Section */}
      <article
        id="peac-guide"
        className="ios-card mt-7 rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#5C3A21]/[0.1] pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400] border border-[#D99B00]/40 text-[#231710]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#9A6B00]">
                {PEAC_OVERVIEW.fullName}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#231710]">
                {PEAC_OVERVIEW.headline}
              </h2>
            </div>
          </div>
          <span className="rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-3 py-1.5 text-xs font-semibold text-[#4A2E1A]">
            {PEAC_OVERVIEW.depEdOrderBasis}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#433227]">
          {PEAC_OVERVIEW.summary}{' '}
          <span className="font-medium text-[#231710]">
            {PEAC_OVERVIEW.statusNote}
          </span>
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {PEAC_OVERVIEW.programs.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-4"
            >
              <span className="inline-flex rounded-lg bg-[#4A2E1A] px-2.5 py-0.5 text-xs font-bold text-[#FDE68A]">
                {item.acronym}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-[#231710]">
                {item.name}
              </h3>
              <p className="mt-1 text-[11px] font-semibold text-[#9A6B00]">
                {item.scope}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#433227]">
                {item.summary}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-[#D99B00]/50 bg-[#FFFBEB] p-4">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]" aria-hidden="true" />
            <div className="space-y-1.5 text-xs leading-relaxed text-[#433227]">
              <p className="font-bold text-[#231710]">
                {PEAC_OVERVIEW.grade12GuidanceTitle}
              </p>
              <p>{PEAC_OVERVIEW.grade12Guidance}</p>
              <p className="font-medium text-[#4A2E1A]">
                {PEAC_OVERVIEW.mmdbcsiConnection}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#756153]">
            Verified PEAC &amp; DepEd Portals
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {PEAC_OVERVIEW.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                title={link.description}
                className="ios26-btn-stone inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#4A2E1A] cursor-pointer"
              >
                <span>{link.label}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </article>

      <div className="mt-7 grid gap-6 md:grid-cols-2">
        <article className="ios-card rounded-[24px] p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <GraduationCap className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Intended Users &amp; Purpose
            </h2>
          </div>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-[#756153]">School</dt>
              <dd className="mt-1 font-semibold text-[#231710]">
                {RESEARCH_PROJECT_INFO.schoolAbbreviation}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#756153]">Target Users</dt>
              <dd className="mt-1 text-[#433227]">
                {RESEARCH_PROJECT_INFO.targetUsers}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#756153]">
                Primary Objective
              </dt>
              <dd className="mt-1 leading-relaxed text-[#433227]">
                {RESEARCH_PROJECT_INFO.primaryPurpose}
              </dd>
            </div>
          </dl>
        </article>

        <article className="ios-card rounded-[24px] p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <Route className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Guided Navigation Flow
            </h2>
          </div>
          <ol className="mt-5 space-y-3 text-sm text-[#433227]">
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#9A6B00] pt-0.5 tabular-nums">
                01
              </span>
              <span>
                <strong className="text-[#231710]">Homepage:</strong> Overview showcase and strengthened SHS track entry points.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#9A6B00] pt-0.5 tabular-nums">
                02
              </span>
              <span>
                <strong className="text-[#231710]">Strengthened SHS:</strong> Explore the Academic and Technical-Professional (TechPro) tracks and click any elective cluster for aligned college and TESDA choices. Previous pathway labels remain available separately.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#9A6B00] pt-0.5 tabular-nums">
                03
              </span>
              <span>
                <strong className="text-[#231710]">College Courses:</strong> Read and bookmark degrees aligned with your cluster or previous pathway.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#9A6B00] pt-0.5 tabular-nums">
                04
              </span>
              <span>
                <strong className="text-[#231710]">School Details, TESDA &amp; Fares:</strong> Click any school for contacts, requirements, official links, commute fares, and offered degrees.
              </span>
            </li>
          </ol>
        </article>

        <article className="ios-card rounded-[24px] p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <HelpCircle className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Interactive Step-by-Step Tutorial
            </h2>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#433227]">
            New to SHS Exit? Walk through a quick 4-slide guide made for {RESEARCH_PROJECT_INFO.schoolAbbreviation} Grade 12 students on picking your track, saving courses, checking TESDA options, and planning your commute.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={onOpenTutorial}
              className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Open Interactive Tutorial</span>
            </button>
          </div>
        </article>

        <article className="ios-card rounded-[24px] p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <FolderGit2 className="h-5 w-5 text-[#9A6B00]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Complete Source &amp; Publishing Export
            </h2>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#433227]">
            Includes all <span className="font-sans font-semibold tabular-nums">{sourceFiles.length}</span>{' '}
            React + Vite CSR source files, <code className="font-mono text-xs text-[#231710]">public/</code> logos &amp; assets, plus{' '}
            <code className="font-mono text-xs text-[#231710]">vite.config.ts</code>,{' '}
            <code className="font-mono text-xs text-[#231710]">vercel.json</code>, and{' '}
            <code className="font-mono text-xs text-[#231710]">netlify.toml</code> so you can deploy straight to Vercel, Netlify, or Node hosting.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="/downloads/shs-exit-website-source.zip"
              download="shs-exit-website-source.zip"
              className="ios26-btn-dark inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
              <span>Download Website Files (.zip)</span>
            </a>

            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadSource}
              className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#231710] cursor-pointer disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {downloading
                  ? 'Preparing ZIP...'
                  : 'Rebuild ZIP'}
              </span>
            </button>

            {zipResult && (
              <a
                href={zipResult.downloadUrl}
                download={zipResult.filename}
                className="ios26-btn-amber-soft inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#231710] cursor-pointer"
              >
                <Check className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
                <span className="tabular-nums">
                  Ready ({zipResult.fileCount} files · {Math.round(zipResult.totalBytes / 1024)} KB) — Save Again
                </span>
              </a>
            )}
          </div>

          {zipError && (
            <p className="mt-3 text-xs font-semibold text-[#B91C1C]">
              {zipError}
            </p>
          )}
          {zipResult && zipResult.skippedPaths.length > 0 && (
            <p className="mt-2 text-[11px] text-[#756153]">
              Note: {zipResult.skippedPaths.length} optional file(s) could not be fetched and were skipped.
            </p>
          )}
        </article>
      </div>

      {/* Team Credits, Contact Info & Support Us Section */}
      <article
        id="developer-credits"
        className="below-fold-section ios-card mt-7 rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#5C3A21]/10 pb-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4A2E1A] text-[#FDE68A]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#9A6B00]">
                Project Credits &amp; Support
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#231710]">
                Meet the MMDBCSI Team Behind SHS Exit
              </h2>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#4A2E1A] tabular-nums">
            {summary.average.toFixed(1)} / 5.0 avg · {summary.total}{' '}
            {summary.total === 1 ? 'rating' : 'ratings'}
          </span>
        </div>

        {/* Full Team Roster Grid */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_CREDITS.map((member, idx) => {
            const MemberMotif = [
              StandArrowIcon,
              BlueMoonWeedIcon,
              WingsOfFreedomIcon,
              GojoGlassesIcon,
              MoraTriquetraIcon,
              FrierenStaffIcon,
            ][idx % 6];
            return (
              <div
                key={member.name}
                className="rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-4"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#9A6B00]">
                  {member.role}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-extrabold text-[#231710]">
                    {member.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#D99B00]/40 bg-[#FFFDF9] p-1 shadow-xs"
                  >
                    <MemberMotif className="h-6 w-6" />
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#433227]">
                  {member.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Grade 12 Sections, Collectible Motif Tribute & Contact Strip */}
        <div className="mt-4 rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB] p-4 sm:px-5 sm:py-4 text-xs text-[#433227]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[#231710]">
                Grade 12 St. Stephen (TVL) &amp; Grade 12 St. Roch (Sports)
              </p>
              <p className="mt-1 leading-relaxed">
                With gratitude to all classmates and contributors of {DEVELOPER_CREDITS.school} ({DEVELOPER_CREDITS.schoolShort}).
              </p>
            </div>
            <a
              href={`mailto:${DEVELOPER_CREDITS.email}`}
              className="ios26-btn-gold inline-flex min-h-[42px] shrink-0 self-start sm:self-center items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#231710] cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{DEVELOPER_CREDITS.email}</span>
            </a>
          </div>

          <div
            aria-hidden="true"
            className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#D99B00]/25 pt-3"
          >
            {[
              SanjiChefIcon,
              DrStoneFlaskIcon,
              SteelBallIcon,
              NoFaceIcon,
              SaikiKGlassesIcon,
              SaikiKLimitersIcon,
              SaikiKCoffeeJellyIcon,
              JoestarBirthmarkIcon,
              JotaroBadgeIcon,
              StrawHatIcon,
              HaikyuuVolleyballIcon,
            ].map((MotifIcon, i) => (
              <span
                key={i}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D99B00]/30 bg-[#FFFDF9]/90 p-1 opacity-85 transition-[transform,opacity] duration-200 hover:scale-125 hover:opacity-100"
              >
                <MotifIcon className="h-5.5 w-5.5" />
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Support Us & School QR Banner Card */}
          <div className="rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB] p-5 lg:col-span-6">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] border border-[#D99B00]/40 text-[#231710]">
                <Heart className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-[#231710]">
                  Support Us &amp; Post Around Campus
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#433227]">
                  Support our student-led portal by sharing SHS Exit with fellow seniors, printing our scannable school QR banner for classrooms and hallways, or emailing suggestions to {DEVELOPER_CREDITS.email}.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onOpenQrPoster}
                    className="ios26-btn-gold inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#231710] cursor-pointer"
                  >
                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Print School QR Poster</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPortalLink}
                    className="ios26-btn-light inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#4A2E1A] cursor-pointer"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                        <span>Share SHS Exit</span>
                      </>
                    )}
                  </button>
                  <a
                    href={buildDeveloperMailto({ subject: 'Support & Feedback for SHS Exit' })}
                    className="ios26-btn-light inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#4A2E1A] cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                    <span>Email the Team</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Form */}
          <form
            onSubmit={handleAboutFeedbackSubmit}
            className="rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-5 lg:col-span-6"
          >
            <h3 className="font-display text-base font-bold text-[#231710]">
              Send Feedback &amp; Star Rating
            </h3>
            <p className="mt-1 text-xs text-[#5C4738]">
              Verified Google Sign-In is required; published ratings sync live with the homepage showcase.
            </p>

            {/* Google Auth Verification Strip */}
            <div className="mt-3 rounded-xl border border-[#5C3A21]/15 bg-[#FFFDF9] p-2.5">
              {remoteSyncStarted && !authReady ? (
                <p className="text-[11px] font-medium text-[#756153]">
                  Checking sign-in status...
                </p>
              ) : authUser ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-[#231710]">
                      Signed in: {authUser.displayName || authUser.email}
                    </p>
                    <p className="text-[10px] font-medium text-[#9A6B00]">
                      Verified Reviewer Account
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignOut()}
                    disabled={authBusy}
                    className="ios26-btn-stone inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold text-[#4A2E1A] cursor-pointer"
                  >
                    <LogOut className="h-3 w-3" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#5C4738]">
                    Sign in to post a review
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    disabled={authBusy}
                    className="ios26-btn-gold inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-bold text-[#231710] cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    ensureRemoteSync();
                    setRating(value);
                  }}
                  aria-label={`Rate ${value} out of 5 stars`}
                  aria-pressed={rating === value}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer ${
                    value <= rating
                      ? 'ios26-btn-amber-soft'
                      : 'ios26-btn-stone'
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${
                      value <= rating
                        ? 'fill-[#F4B400] text-[#D99B00]'
                        : 'fill-transparent text-[#8B7765]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-1.5 text-xs font-bold text-[#4A2E1A] tabular-nums">
                {rating} / 5
              </span>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                maxLength={60}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your Name (optional)"
                aria-label="Your Name"
                className="min-h-[40px] w-full rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
              />
              <input
                type="text"
                maxLength={60}
                value={sectionOrRole}
                onChange={(e) => setSectionOrRole(e.target.value)}
                placeholder="Section / Role (e.g., Gr. 12 St. Roch)"
                aria-label="Section or Role"
                className="min-h-[40px] w-full rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
              />
            </div>

            <textarea
              rows={3}
              maxLength={280}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                authUser
                  ? 'Write your feedback or suggestions for the MMDBCSI team...'
                  : 'Sign in with Google above to share your review...'
              }
              aria-label="Feedback message"
              className="mt-2.5 w-full resize-none rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
            />

            {submittedNote && (
              <p
                role={submittedNote.type === 'error' ? 'alert' : 'status'}
                className={`mt-2 text-xs font-semibold ${
                  submittedNote.type === 'error' ? 'text-[#9A3412]' : 'text-[#9A6B00]'
                }`}
              >
                {submittedNote.text}
              </p>
            )}

            <p className="mt-2.5 text-[11px] leading-relaxed text-[#5C4738]">
              You can edit, delete, filter, or vote helpful on reviews anytime in the{' '}
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' })}
                className="font-bold text-[#9A6B00] underline underline-offset-2 hover:text-[#231710] cursor-pointer"
              >
                Homepage Student Feedback section
              </button>
              .
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={isSubmitting || !authUser}
                className="ios26-btn-gold inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold text-[#231710] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? 'Posting...'
                    : authUser
                      ? 'Submit Rating'
                      : 'Sign in Required'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' })}
                className="ios26-btn-amber-soft inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold text-[#4A2E1A] cursor-pointer"
              >
                <span>View &amp; Manage on Homepage</span>
              </button>
            </div>
          </form>
        </div>
      </article>
    </section>
  );
}
