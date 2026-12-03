import { useState } from 'react';
import { motion } from 'motion/react';
import { SPRING } from '../utils/motion';
import {
  Check,
  Download,
  FolderGit2,
  GraduationCap,
  HelpCircle,
  Route,
} from 'lucide-react';
import { RESEARCH_PROJECT_INFO } from '../data/directory';
import type { AppRoute } from '../types/directory';
import {
  downloadProjectSourceZip,
  getExportableFilePaths,
} from '../utils/projectExport';
import { Breadcrumbs } from './Breadcrumbs';

interface AboutProjectPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenTutorial: () => void;
}

const IOS_SPRING = SPRING.snappy;

export function AboutProjectPage({
  onNavigate,
  onOpenTutorial,
}: AboutProjectPageProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadedCount, setDownloadedCount] = useState<number | null>(null);
  const sourceFiles = getExportableFilePaths();

  const handleDownloadSource = async () => {
    setDownloading(true);
    try {
      const totalFiles = await downloadProjectSourceZip();
      setDownloadedCount(totalFiles);
    } finally {
      setDownloading(false);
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

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <article className="rounded-[28px] ios-glass p-6 sm:p-8">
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

        <article className="rounded-[28px] ios-glass p-6 sm:p-8">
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
                <strong className="text-[#231710]">Strengthened SHS:</strong> Explore the Academic and Technical-Professional (TechPro) tracks and their elective clusters. Previous pathway categories (ABM, HUMSS, STEM, HE, ICT, and Sports) remain available for learners under the earlier curriculum.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#8A5300] pt-0.5 tabular-nums">
                03
              </span>
              <span>
                <strong className="text-[#231710]">College Courses:</strong> Read and bookmark degrees related to the previous pathway category you select.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-sans text-xs font-bold text-[#8A5300] pt-0.5 tabular-nums">
                04
              </span>
              <span>
                <strong className="text-[#231710]">Universities &amp; TESDA:</strong> Browse Bataan &amp; Pampanga colleges, TESDA NC II/III centers, and commute fare routes.
              </span>
            </li>
          </ol>
        </article>

        <article className="rounded-[28px] ios-glass p-6 sm:p-8">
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
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#F4B400] px-4 py-2.5 text-sm font-semibold text-[#231710] shadow-[0_6px_18px_rgba(217,155,0,0.24)] hover:bg-[#E0A300]"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Open Interactive Tutorial</span>
            </motion.button>
          </div>
        </article>

        <article className="rounded-[28px] ios-glass p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#5C3A21]/[0.08] pb-4">
            <FolderGit2 className="h-5 w-5 text-[#8A5300]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#231710]">
              Editable Source &amp; GitHub Export
            </h2>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#433227]">
            Edit tracks and courses in{' '}
            <code className="font-mono text-xs text-[#231710]">src/data/directory.ts</code>,{' '}
            universities in{' '}
            <code className="font-mono text-xs text-[#231710]">src/data/institutions.ts</code>,{' '}
            or TESDA data in{' '}
            <code className="font-mono text-xs text-[#231710]">src/data/tesda.ts</code>.
            Download all <span className="font-sans font-semibold tabular-nums">{sourceFiles.length}</span>{' '}
            project files as a ready-to-upload ZIP below.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              disabled={downloading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              transition={IOS_SPRING}
              onClick={handleDownloadSource}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#5C3A21] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(92,58,33,0.24)] transition-colors hover:bg-[#432815] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {downloading
                  ? 'Preparing ZIP Archive...'
                  : 'Download Project Source (.zip)'}
              </span>
            </motion.button>

            {downloadedCount !== null && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A5300]">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Saved {downloadedCount} files to ZIP</span>
              </span>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
