import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Info,
  Search,
  Wrench,
} from 'lucide-react';
import type { AppRoute } from '../types/directory';
import { SHS_CLUSTERS, SHS_TRACKS } from '../data/curriculum';
import { PEAC_OVERVIEW } from '../data/peac';
import { TESDA_PROGRAMS } from '../data/tesda';
import {
  getAllPrograms,
  getProgramsByCluster,
  getTesdaByCluster,
} from '../utils/directory';
import { SPRING, STAGGER_CONTAINER, STAGGER_ITEM } from '../utils/motion';
import { Breadcrumbs } from './Breadcrumbs';
import { ElectiveAnimeIcon } from './ElectiveAnimeIcons';
import { DrStoneFlaskIcon } from './FandomMotifs';
import { useLanguage } from '../i18n/LanguageContext';

interface TrackSelectionPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQuickSearch: () => void;
  onOpenTutorial: () => void;
}

export function TrackSelectionPage({
  onNavigate,
  onOpenQuickSearch,
  onOpenTutorial,
}: TrackSelectionPageProps) {
  const { lang, t } = useLanguage();
  const fil = lang === 'fil';
  const totalCourses = getAllPrograms().length;
  const totalTesda = TESDA_PROGRAMS.length;

  return (
    <section className="mx-auto flex min-h-[calc(100svh-112px)] w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
      <Breadcrumbs
        items={[
          { label: t.nav.home, route: { view: 'home' } },
          { label: fil ? 'Strengthened SHS' : 'Strengthened SHS' },
        ]}
        backLabel={fil ? 'Balik sa Home' : 'Back to Home'}
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      {/* Architectural Espresso & Gold Editorial Masthead (Distinct Dual-Orbit Motif) */}
      <motion.header
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="relative mt-5 overflow-hidden rounded-[28px] border border-[#5C3A21] bg-[#2D1A0E] text-[#FFFDF9] shadow-[0_18px_40px_-18px_rgba(35,23,16,0.42)]"
      >
        {/* Warm sunlit bronze aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 86% 24%, rgba(255, 226, 122, 0.2) 0%, rgba(184, 116, 26, 0.09) 42%, transparent 74%)',
          }}
        />

        {/* Intersecting Dual-Track Orbital Ellipses (Academic + TechPro Geometry) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 340 220"
          fill="none"
          className="pointer-events-none absolute right-0 bottom-0 h-56 w-80 text-[#F4B400]/16"
        >
          <ellipse
            cx="248"
            cy="112"
            rx="105"
            ry="44"
            transform="rotate(-24 248 112)"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <ellipse
            cx="248"
            cy="112"
            rx="105"
            ry="44"
            transform="rotate(24 248 112)"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 5"
          />
          <path
            d="M248 84 Q252 108 276 112 Q252 116 248 140 Q244 116 220 112 Q244 108 248 84 Z"
            fill="currentColor"
            fillOpacity="0.45"
          />
        </svg>

        <div className="relative z-10 grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <motion.p
              variants={STAGGER_ITEM}
              className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FFE27A]"
            >
              Strengthened Senior High School Curriculum
            </motion.p>

            <motion.h1
              variants={STAGGER_ITEM}
              className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#FFFDF9] sm:text-4xl"
            >
              {fil
                ? 'Dalawang Track. Mas Malawak na Pagpili.'
                : 'Two Tracks. More Flexible Choices.'}
            </motion.h1>

            <motion.p
              variants={STAGGER_ITEM}
              className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F5E6D3]/90 sm:text-base"
            >
              {fil
                ? 'Sa pinatibay na SHS curriculum, may Academic at Technical-Professional (TechPro) tracks. Pindutin ang alinmang elective cluster card sa ibaba upang makita ang mga kursong tunay na nakaayon dito.'
                : 'The strengthened SHS curriculum offers an Academic Track and a Technical-Professional (TechPro) Track. Tap any elective cluster below to explore aligned college degrees and TESDA programs.'}
            </motion.p>

            <motion.div variants={STAGGER_ITEM} className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenQuickSearch}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#231710] shadow-[0_2px_0_#C9B396] transition hover:bg-[#FEF7E0] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
                <span>
                  {fil
                    ? 'Maghanap ng kurso at paaralan'
                    : 'Search courses and schools'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenTutorial}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-sm font-bold text-[#231710] shadow-[0_2px_0_#966A00] transition hover:bg-[#FFC21A] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <HelpCircle className="h-4 w-4 text-[#231710]" aria-hidden="true" />
                <span>{fil ? 'Tutorial / Paano gamitin' : 'Tutorial'}</span>
              </button>
            </motion.div>
          </div>

          {/* Unboxed Editorial Curriculum Ledger */}
          <motion.dl
            variants={STAGGER_ITEM}
            className="grid grid-cols-3 gap-3 border-t border-[#F4B400]/20 pt-5 lg:col-span-4 lg:grid-cols-1 lg:gap-3.5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7"
          >
            <div>
              <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                {fil ? 'Mga Track' : 'Core Tracks'}
              </dt>
              <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#FFE27A] tabular-nums">
                  02
                </span>
                <span className="text-[11px] font-medium leading-tight text-[#F5E6D3]/85">
                  Academic &amp; TechPro
                </span>
              </dd>
            </div>

            <div className="lg:border-t lg:border-[#F4B400]/15 lg:pt-3">
              <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                {fil ? 'Elective Clusters' : 'Elective Clusters'}
              </dt>
              <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                  {SHS_CLUSTERS.length}
                </span>
                <span className="text-[11px] font-medium leading-tight text-[#F5E6D3]/85">
                  5 Academic · 10 TechPro
                </span>
              </dd>
            </div>

            <div className="lg:border-t lg:border-[#F4B400]/15 lg:pt-3">
              <dt className="text-[11px] font-medium text-[#F5E6D3]/75">
                {fil ? 'Mga Kurso at TESDA' : 'Courses & TESDA'}
              </dt>
              <dd className="mt-0.5 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#FFFDF9] tabular-nums">
                  {totalCourses}
                </span>
                <span className="text-[11px] font-medium leading-tight text-[#F5E6D3]/85">
                  + {totalTesda} TESDA Certs
                </span>
              </dd>
            </div>
          </motion.dl>
        </div>
      </motion.header>

      {/* Subtle Previous Curriculum Cross-Link Strip */}
      <section
        aria-labelledby="previous-curriculum-title"
        className="relative mt-6 flex flex-col gap-3 overflow-hidden rounded-[22px] border border-[#D99B00]/45 bg-[#FEF7E0]/90 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-1 opacity-30"
        >
          <DrStoneFlaskIcon className="h-6 w-6" />
        </span>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] text-[#231710] shadow-xs">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="previous-curriculum-title"
              className="font-display text-base font-extrabold text-[#231710] sm:text-lg"
            >
              {t.strands.breadcrumbCurrent}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#5C4738]">
              {fil
                ? 'ABM, HUMSS, STEM, GAS, TVL (HE, ICT, AFA, IA), Sports, at Arts & Design — para sa Grade 12 na nasa lumang curriculum.'
                : 'ABM, HUMSS, STEM, GAS, TVL (HE, ICT, AFA, IA), Sports, and Arts & Design — open the 10-strand directory for the previous curriculum.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'strands' })}
          className="relative z-10 inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] transition hover:bg-[#FFC21A] whitespace-nowrap cursor-pointer"
        >
          <span>{t.strands.browse}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>

      {/* Two Tracks Showcase — Crisp Architectural Track Folios */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="mt-7 grid gap-6 lg:grid-cols-2 lg:items-start"
      >
        {SHS_TRACKS.map((track, index) => {
          const clusters = SHS_CLUSTERS.filter(
            (cluster) => cluster.trackId === track.id,
          );
          const TrackIcon = track.id === 'academic' ? GraduationCap : Wrench;
          const isAcademic = track.id === 'academic';

          return (
            <motion.article
              key={track.id}
              variants={STAGGER_ITEM}
              className="overflow-hidden rounded-[26px] border-[1.5px] border-[#DFD2BE] bg-[#F5EDE0] shadow-[0_14px_34px_-18px_rgba(35,23,16,0.22)]"
            >
              {/* Signature Accent Hairline */}
              <div
                aria-hidden="true"
                className={`h-1.5 w-full ${
                  isAcademic
                    ? 'bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#B88200]'
                    : 'bg-gradient-to-r from-[#9C4221] via-[#D97706] to-[#8C3B2B]'
                }`}
              />

              {/* Track Folio Header */}
              <div className="relative overflow-hidden bg-[#3A2312] px-5 py-5 text-white sm:px-6">
                <div className="relative z-10 flex items-start gap-3.5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-inner ${
                      isAcademic
                        ? 'bg-[#F4B400] text-[#231710]'
                        : 'bg-[#FFFDF9] text-[#9C4221]'
                    }`}
                  >
                    <TrackIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFE27A]">
                      Track 0{index + 1} · {clusters.length} Elective Clusters
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-extrabold tracking-[-0.02em]">
                      {track.name}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#F5E6D3]/88">
                      {fil
                        ? isAcademic
                          ? 'Nakatuon sa akademikong pag-aaral at paghahanda para sa mas mataas na edukasyon.'
                          : 'Nakatuon sa mga praktikal at teknikal na kasanayang iniuugnay sa trabaho at industriya.'
                        : track.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean Typographic Cluster Folio Buttons */}
              <div className="grid gap-3.5 p-4 sm:grid-cols-2 sm:p-5">
                {clusters.map((cluster) => {
                  const alignedCount = getProgramsByCluster(cluster.id).length;
                  const tesdaCount = getTesdaByCluster(cluster.id).length;

                  return (
                    <motion.button
                      key={cluster.id}
                      type="button"
                      whileHover={{ y: -2.5 }}
                      whileTap={{ scale: 0.975 }}
                      transition={SPRING.snappy}
                      onClick={() =>
                        onNavigate({
                          view: 'cluster-programs',
                          clusterId: cluster.id,
                        })
                      }
                      className="group flex h-full flex-col justify-between rounded-[18px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] p-4 text-left shadow-[0_2px_0_#D8C8B4,0_8px_18px_-14px_rgba(35,23,16,0.18)] transition-[border-color,box-shadow] duration-150 hover:border-[#D99B00] hover:shadow-[0_3px_0_#D99B00,0_14px_26px_-14px_rgba(92,58,33,0.22)] active:border-[#231710] active:shadow-[0_0_0_3px_#F4B400] cursor-pointer"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-bold tracking-wide text-[#8A5300] tabular-nums">
                            {alignedCount} {fil ? 'Kurso' : 'Courses'}
                            {tesdaCount > 0 ? ` · ${tesdaCount} TESDA` : ''}
                          </span>
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#5C3A21]/10 bg-[#FAF4E8] p-1 transition-transform duration-200 group-hover:scale-105">
                            <ElectiveAnimeIcon clusterId={cluster.id} className="h-7 w-7" />
                          </span>
                        </div>

                        <h3 className="mt-2.5 font-display text-sm font-extrabold leading-snug text-[#231710] group-hover:text-[#5C3A21]">
                          {fil ? cluster.nameFil : cluster.name}
                        </h3>

                        <p className="mt-1.5 text-xs leading-relaxed text-[#5C4738]">
                          {fil ? cluster.summaryFil : cluster.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#5C3A21]/10 pt-2.5 text-xs font-bold text-[#5C3A21]">
                        <span>
                          {fil
                            ? 'Tingnan ang mga kurso'
                            : 'Explore aligned courses'}
                        </span>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5C3A21] text-[#F4B400] transition-all duration-150 group-hover:translate-x-0.5 group-hover:bg-[#F4B400] group-hover:text-[#231710]">
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.article>
          );
        })}
      </motion.div>

      {/* Distinct Separation from Bottom Reference Cards */}
      <div className="mt-10 space-y-4 border-t border-[#5C3A21]/14 pt-8">
        {/* PEAC Voucher Assistance Card */}
        <div className="rounded-[22px] border border-[#D99B00]/40 bg-[#FFFDF9] p-5 shadow-[0_8px_22px_-14px_rgba(35,23,16,0.16)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4B400] text-[#231710]">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-[#231710]">
                  {fil
                    ? 'PEAC at Senior High School Voucher Program (E-GASTPE)'
                    : PEAC_OVERVIEW.headline}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#433227]">
                  {PEAC_OVERVIEW.summary} {PEAC_OVERVIEW.grade12Guidance}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'about' })}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-3.5 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#966A00] hover:bg-[#FFC21A] cursor-pointer"
              >
                <span>{fil ? 'Buong Gabay sa PEAC' : 'Read PEAC Guide'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <a
                href="https://peac.org.ph/shsvp/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-3.5 py-2 text-xs font-bold text-[#5C3A21] hover:border-[#D99B00]"
              >
                <span>PEAC SHS VP</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#8A5300]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[22px] border border-[#5C3A21]/12 bg-[#FFFDF9] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5300]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#4A2E1A]">
                  {fil
                    ? 'Kailan ipinatutupad ang bagong curriculum?'
                    : 'When does the new curriculum apply?'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                  {fil
                    ? 'Ayon sa DepEd Order No. 017, s. 2026, nagsimula ang strengthened SHS para sa Grade 11 sa SY 2026–2027. Susunod ang Grade 12 sa SY 2027–2028; ang Grade 12 pilot schools lamang ang naunang nagpatupad nito sa SY 2026–2027. Kumpirmahin sa SHS office kung aling curriculum ang sakop ng inyong batch.'
                    : 'Under DepEd Order No. 017, s. 2026, the strengthened SHS curriculum begins for Grade 11 in SY 2026–2027. Grade 12 follows in SY 2027–2028, with the designated pilot schools implementing it for Grade 12 earlier in SY 2026–2027. Confirm with your SHS office which curriculum applies to your cohort.'}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-[#8A5300]">
                  <a
                    href="https://www.deped.gov.ph/wp-content/uploads/DO_s2026_017r.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    DepEd Order No. 017, s. 2026
                  </a>
                  <a
                    href="https://sites.google.com/deped.gov.ph/deped-lrportal/senior-high-school/strengthened-shs-program-you-are-herecurrentstrengthened-shs-program"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    Official curriculum guides
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[22px] border border-[#D99B00]/30 bg-[#FAF4E8] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5300]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold text-[#4A2E1A]">
                  {fil
                    ? 'Mahalagang paalala tungkol sa mga cluster'
                    : 'Important note about clusters'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5C4738]">
                  {fil
                    ? 'Ang cluster ay pang-organisa ng SHS electives, hindi listahan ng college degree at hindi awtomatikong requirement sa pagpasok sa kolehiyo. Sa doorway option, maaaring kumuha ng dalawang elective mula sa kabilang track, depende sa mga aprubadong alok ng paaralan. Ang listahan ng kurso sa bawat cluster ay direktang nakaayon sa larangan nito.'
                    : 'Clusters organize SHS electives; they are not strict college admission prerequisites. Through the doorway option, learners may take two electives from the other track, subject to their school’s approved offerings. Each cluster page curates college and TESDA courses directly aligned with that cluster.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-[#756153]">
          {fil
            ? 'Batayan: DepEd Order No. 017, s. 2026; DepEd Memorandum No. 012, s. 2026; DepEd Order No. 011, s. 2026 (PEAC E-GASTPE); at opisyal na curriculum guides.'
            : 'Basis: DepEd Order No. 017, s. 2026; DepEd Memorandum No. 012, s. 2026; DepEd Order No. 011, s. 2026 (PEAC E-GASTPE); and the official curriculum guides.'}
        </p>
      </div>
    </section>
  );
}
