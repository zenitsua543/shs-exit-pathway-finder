import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { SPRING } from '../utils/motion';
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
import { RESEARCH_PROJECT_INFO } from '../data/directory';
import { PEAC_OVERVIEW } from '../data/peac';
import type { AppRoute } from '../types/directory';
import {
  DEVELOPER_CREDITS,
  TEAM_CREDITS,
  buildDeveloperMailto,
  computeFeedbackSummary,
  loadFeedbackEntries,
  saveUserFeedbackEntry,
} from '../utils/feedback';
import {
  downloadProjectSourceZip,
  getExportableFilePaths,
  type ProjectZipResult,
} from '../utils/projectExport';
import { copyTextSafely } from '../utils/features';
import { Breadcrumbs } from './Breadcrumbs';

interface AboutProjectPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenTutorial: () => void;
  onOpenQrPoster: () => void;
}

const IOS_SPRING = SPRING.snappy;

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
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [summary, setSummary] = useState(() =>
    computeFeedbackSummary(loadFeedbackEntries()),
  );
  const sourceFiles = getExportableFilePaths();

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

  const handleAboutFeedbackSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!comment.trim()) {
      setSubmittedNote('Please enter a brief feedback message first.');
      return;
    }
    const updated = saveUserFeedbackEntry({
      author,
      sectionOrRole,
      rating,
      comment,
    });
    setSummary(computeFeedbackSummary(updated));
    setAuthor('');
    setSectionOrRole('');
    setComment('');
    setRating(5);
    setSubmittedNote(
      'Feedback saved! Your star rating is now featured at the bottom of the homepage.',
    );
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

      <div className="mx-auto max-w-2xl text-center">
        <p className="font-sans text-xs font-semibold text-[#8A5300]">
          Research Project · {RESEARCH_PROJECT_INFO.schoolAbbreviation}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.028em] text-[#231710] sm:text-4xl">
          About {RESEARCH_PROJECT_INFO.projectName}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#433227]">
          {RESEARCH_PROJECT_INFO.officialTitle}
        </p>
      </div>

      {/* MMDBCSI Campus & Official Facebook Showcase (kept strictly off Homepage Hero) */}
      <article className="mt-9 overflow-hidden rounded-[28px] border border-[#5C3A21]/14 bg-[#FFFDF9] shadow-[0_14px_34px_-16px_rgba(35,23,16,0.16)]">
        <div className="grid md:grid-cols-12">
          <div className="relative min-h-[220px] bg-[#3A2312] md:col-span-5">
            <img
              src="/assets/aistudio/Messenger_creation_8DDFCFCF-FE29-47BC-B3B7-0F899D8E2E2E_647714ad.jpeg"
              alt="Mother Margherita De Brincat Catholic School, Inc. campus facade in Tucop, Dinalupihan, Bataan"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#231710]/80 via-[#231710]/20 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-white">
              <img
                src="/assets/aistudio/received_4648486112095613_047fcebd.webp"
                alt="MMDBCSI official seal"
                className="h-12 w-12 shrink-0 rounded-full bg-white p-0.5 ring-2 ring-[#F4B400]"
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold leading-tight">
                  Mother Margherita De Brincat Catholic School, Inc.
                </p>
                <p className="mt-0.5 text-[11px] text-[#F4B400] font-semibold">
                  “Peace and Good through Quality Education”
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#8A5300]">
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
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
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
                className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl bg-[#5C3A21] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432815]"
              >
                <span>Visit MMDBCSI Official Facebook Page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenQrPoster}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC21A]"
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print School QR Poster</span>
              </button>
              <button
                type="button"
                onClick={onOpenTutorial}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-4 py-2 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-[#FEF7E0]"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
                <span>Open Tutorial</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* PEAC & E-GASTPE Voucher Information Section */}
      <article
        id="peac-guide"
        className="mt-7 rounded-[28px] border border-[#D99B00]/45 bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_14px_34px_-16px_rgba(35,23,16,0.14)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#5C3A21]/[0.1] pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400] text-[#231710]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#8A5300]">
                {PEAC_OVERVIEW.fullName}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#231710]">
                {PEAC_OVERVIEW.headline}
              </h2>
            </div>
          </div>
          <span className="rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-3 py-1.5 text-xs font-semibold text-[#5C3A21]">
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
              <span className="inline-flex rounded-lg bg-[#5C3A21] px-2.5 py-0.5 text-xs font-bold text-[#F4B400]">
                {item.acronym}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-[#231710]">
                {item.name}
              </h3>
              <p className="mt-1 text-[11px] font-semibold text-[#8A5300]">
                {item.scope}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#433227]">
                {item.summary}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-[#D99B00]/40 bg-[#FEF7E0] p-4">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5300]" aria-hidden="true" />
            <div className="space-y-1.5 text-xs leading-relaxed text-[#433227]">
              <p className="font-bold text-[#231710]">
                {PEAC_OVERVIEW.grade12GuidanceTitle}
              </p>
              <p>{PEAC_OVERVIEW.grade12Guidance}</p>
              <p className="font-medium text-[#5C3A21]">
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
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-3.5 py-2 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-[#FEF7E0]"
              >
                <span>{link.label}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </article>

      <div className="mt-7 grid gap-6 md:grid-cols-2">
        <article className="rounded-[24px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)]">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <GraduationCap className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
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

        <article className="rounded-[24px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)]">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <Route className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Guided Navigation Flow
            </h2>
          </div>
          <ol className="mt-5 space-y-3 text-sm text-[#433227]">
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#8A5300] pt-0.5 tabular-nums">
                01
              </span>
              <span>
                <strong className="text-[#231710]">Homepage:</strong> Overview showcase and strengthened SHS track entry points.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#8A5300] pt-0.5 tabular-nums">
                02
              </span>
              <span>
                <strong className="text-[#231710]">Strengthened SHS:</strong> Explore the Academic and Technical-Professional (TechPro) tracks and click any elective cluster for aligned college and TESDA choices. Previous pathway labels remain available separately.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#8A5300] pt-0.5 tabular-nums">
                03
              </span>
              <span>
                <strong className="text-[#231710]">College Courses:</strong> Read and bookmark degrees aligned with your cluster or previous pathway.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#8A5300] pt-0.5 tabular-nums">
                04
              </span>
              <span>
                <strong className="text-[#231710]">School Details, TESDA &amp; Fares:</strong> Click any school for contacts, requirements, official links, commute fares, and offered degrees.
              </span>
            </li>
          </ol>
        </article>

        <article className="rounded-[24px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)]">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <HelpCircle className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Interactive Step-by-Step Tutorial
            </h2>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#433227]">
            New to SHS Exit? Walk through a quick 4-slide guide made for {RESEARCH_PROJECT_INFO.schoolAbbreviation} Grade 12 students on picking your track, saving courses, checking TESDA options, and planning your commute.
          </p>
          <div className="mt-5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              transition={IOS_SPRING}
              onClick={onOpenTutorial}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#F4B400] px-4 py-2.5 text-sm font-bold text-[#231710] border border-[#B88200] hover:bg-[#FFC21A]"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Open Interactive Tutorial</span>
            </motion.button>
          </div>
        </article>

        <article className="rounded-[24px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_3px_0_#D8C8B4,0_12px_26px_-16px_rgba(35,23,16,0.14)]">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <FolderGit2 className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Complete Source &amp; Publishing Export
            </h2>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#433227]">
            Includes all <span className="font-sans font-semibold tabular-nums">{sourceFiles.length}</span>{' '}
            project files, <code className="font-mono text-xs text-[#231710]">public/</code> logos &amp; assets, plus{' '}
            <code className="font-mono text-xs text-[#231710]">vercel.json</code>,{' '}
            <code className="font-mono text-xs text-[#231710]">netlify.toml</code>, and{' '}
            <code className="font-mono text-xs text-[#231710]">_redirects</code> so you can deploy straight to Vercel, Netlify, or Cloudflare Pages.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="/downloads/shs-exit-website-source.zip"
              download="shs-exit-website-source.zip"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#3A2312] bg-[#5C3A21] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#432815]"
            >
              <Download className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
              <span>Download Website Files (.zip)</span>
            </a>

            <motion.button
              type="button"
              disabled={downloading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              transition={IOS_SPRING}
              onClick={handleDownloadSource}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#B88200] bg-[#F4B400] px-4 py-2.5 text-sm font-bold text-[#231710] transition-colors hover:bg-[#FFC21A] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {downloading
                  ? 'Preparing ZIP...'
                  : 'Rebuild ZIP'}
              </span>
            </motion.button>

            {zipResult && (
              <a
                href={zipResult.downloadUrl}
                download={zipResult.filename}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#B88200] bg-[#FEF7E0] px-3.5 py-2 text-xs font-bold text-[#231710] hover:bg-[#F4B400]"
              >
                <Check className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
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
        className="mt-7 rounded-[28px] border border-[#D99B00]/45 bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_14px_34px_-16px_rgba(35,23,16,0.16)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#5C3A21]/10 pb-5">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#5C3A21] text-[#F4B400]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#8A5300]">
                Project Credits &amp; Support
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#231710]">
                Meet the MMDBCSI Team Behind SHS Exit
              </h2>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#5C3A21] tabular-nums">
            {summary.average.toFixed(1)} / 5.0 avg · {summary.total}{' '}
            {summary.total === 1 ? 'rating' : 'ratings'}
          </span>
        </div>

        {/* Full Team Roster Grid */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_CREDITS.map((member) => (
            <div
              key={member.name}
              className="rounded-2xl border border-[#5C3A21]/14 bg-[#FAF4E8] p-4"
            >
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A5300]">
                {member.role}
              </p>
              <h3 className="mt-1 font-display text-base font-extrabold text-[#231710]">
                {member.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#433227]">
                {member.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Grade 12 Sections & Contact Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5C3A21]/14 bg-[#FEF7E0] px-5 py-4 text-xs text-[#433227]">
          <div>
            <p className="font-display text-sm font-bold text-[#231710]">
              Grade 12 St. Stephen (TVL) &amp; Grade 12 St. Roch (Sports)
            </p>
            <p className="mt-0.5">
              With gratitude to all classmates and contributors of {DEVELOPER_CREDITS.school} ({DEVELOPER_CREDITS.schoolShort}).
            </p>
          </div>
          <a
            href={`mailto:${DEVELOPER_CREDITS.email}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#432815]"
          >
            <Mail className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
            <span>{DEVELOPER_CREDITS.email}</span>
          </a>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Support Us & School QR Banner Card */}
          <div className="rounded-2xl border border-[#D99B00]/35 bg-[#FEF7E0] p-5 lg:col-span-6">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] text-[#231710]">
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
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#432815]"
                  >
                    <QrCode className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                    <span>Print School QR Poster</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPortalLink}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-1.5 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC21A]"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Share SHS Exit</span>
                      </>
                    )}
                  </button>
                  <a
                    href={buildDeveloperMailto({ subject: 'Support & Feedback for SHS Exit' })}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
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
              Ratings submitted here also appear in the feedback showcase at the bottom of the homepage.
            </p>

            <div className="mt-3 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} out of 5 stars`}
                  aria-pressed={rating === value}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                    value <= rating
                      ? 'border-[#B88200] bg-[#FEF7E0]'
                      : 'border-[#5C3A21]/15 bg-[#FFFDF9]'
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
              <span className="ml-1.5 text-xs font-bold text-[#5C3A21] tabular-nums">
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
                className="w-full rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
              />
              <input
                type="text"
                maxLength={60}
                value={sectionOrRole}
                onChange={(e) => setSectionOrRole(e.target.value)}
                placeholder="Section / Role (e.g., Gr. 12 St. Roch)"
                aria-label="Section or Role"
                className="w-full rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
              />
            </div>

            <textarea
              rows={3}
              maxLength={280}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your feedback or suggestions for the MMDBCSI team..."
              aria-label="Feedback message"
              className="mt-2.5 w-full resize-none rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-3 py-2 text-xs text-[#231710] placeholder:text-[#8B7765] focus:border-[#D99B00] focus:outline-none"
            />

            {submittedNote && (
              <p className="mt-2 text-xs font-semibold text-[#8A5300]">
                {submittedNote}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432815]"
              >
                <Send className="h-3.5 w-3.5 text-[#F4B400]" aria-hidden="true" />
                <span>Submit Rating</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' })}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#5C3A21] transition-colors hover:border-[#D99B00] hover:bg-[#FEF7E0]"
              >
                <span>View on Homepage</span>
              </button>
            </div>
          </form>
        </div>
      </article>
    </section>
  );
}
