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
import { getProgramsByCluster, getTesdaByCluster } from '../utils/directory';
import { SPRING, STAGGER_CONTAINER, STAGGER_ITEM } from '../utils/motion';
import { Breadcrumbs } from './Breadcrumbs';
import { ElectiveAnimeIcon } from './ElectiveAnimeIcons';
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

  return (
    <section className="mx-auto flex min-h-[calc(100svh-112px)] w-full max-w-6xl flex-col px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <Breadcrumbs
        items={[{ label: fil ? 'Mga SHS Track' : 'SHS Tracks' }]}
        backLabel={fil ? 'Balik sa Home' : 'Back to Home'}
        backRoute={{ view: 'home' }}
        onNavigate={onNavigate}
      />

      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="mt-5"
      >
        <motion.p
          variants={STAGGER_ITEM}
          className="text-xs font-semibold uppercase tracking-[0.13em] text-[#8A5300]"
        >
          Strengthened Senior High School Curriculum
        </motion.p>
        <motion.h1
          variants={STAGGER_ITEM}
          className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#231710] sm:text-4xl"
        >
          {fil
            ? 'Dalawang Track. Mas Malawak na Pagpili.'
            : 'Two Tracks. More Flexible Choices.'}
        </motion.h1>
        <motion.p
          variants={STAGGER_ITEM}
          className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5C4738] sm:text-base"
        >
          {fil
            ? 'Sa pinatibay na SHS curriculum, may Academic at Technical-Professional (TechPro) tracks. Pindutin ang alinmang elective cluster card sa ibaba upang makita ang mga kursong tunay na nakaayon dito.'
            : 'The strengthened SHS curriculum has an Academic Track and a Technical-Professional (TechPro) Track. Tap any elective cluster card below to explore college and TESDA courses aligned directly with that cluster.'}
        </motion.p>

        <motion.div variants={STAGGER_ITEM} className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenQuickSearch}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#5C3A21]/20 bg-[#FFFDF9] px-4 text-sm font-semibold text-[#5C3A21] shadow-[0_2px_0_#D8C8B4] transition hover:border-[#D99B00] hover:bg-white"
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
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 text-sm font-bold text-[#231710] shadow-[0_2px_0_#B88200] transition hover:bg-[#FFC21A]"
          >
            <HelpCircle className="h-4 w-4 text-[#231710]" aria-hidden="true" />
            <span>{fil ? 'Tutorial / Paano gamitin' : 'Tutorial'}</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Optional Previous Curriculum Pathways Callout */}
      <section
        aria-labelledby="previous-curriculum-title"
        className="mt-6 flex flex-col gap-3 rounded-[24px] border border-[#D99B00]/45 bg-[#FFF8E5] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400] text-[#231710]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="previous-curriculum-title"
              className="font-display text-xl font-bold text-[#231710]"
            >
              {t.strands.breadcrumbCurrent}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5C4738]">
              {t.strands.cohort}
            </p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-[#5C3A21]">
              {fil
                ? 'ABM, HUMSS, STEM, HE, ICT, at Sports (kung lumang curriculum ang gamit mo)'
                : 'ABM, HUMSS, STEM, HE, ICT, and Sports (if you prefer the old 6-strand directory)'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'strands' })}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5C3A21] px-4 text-sm font-bold text-white shadow-[0_2px_0_#3A2312] transition hover:bg-[#432815]"
        >
          <span>{t.strands.browse}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      {/* Two Tracks Grid — cleanly separated cluster buttons */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="visible"
        className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-start"
      >
        {SHS_TRACKS.map((track, index) => {
          const clusters = SHS_CLUSTERS.filter(
            (cluster) => cluster.trackId === track.id,
          );
          const TrackIcon = track.id === 'academic' ? GraduationCap : Wrench;

          return (
            <motion.article
              key={track.id}
              variants={STAGGER_ITEM}
              className="overflow-hidden rounded-[28px] border-2 border-[#5C3A21]/15 bg-[#EFE6D7] shadow-[0_14px_34px_-18px_rgba(35,23,16,0.28)]"
            >
              <div className="flex items-start gap-3 bg-[#5C3A21] px-5 py-5 text-white sm:px-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400] text-[#231710]">
                  <TrackIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#F4B400]">
                    Track {index + 1} · {clusters.length}{' '}
                    {fil ? 'Elective Clusters' : 'Elective Clusters'}
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold">
                    {track.name}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#FDF6EC]/85">
                    {fil
                      ? track.id === 'academic'
                        ? 'Nakatuon sa akademikong pag-aaral at paghahanda para sa mas mataas na edukasyon.'
                        : 'Nakatuon sa mga praktikal at teknikal na kasanayang iniuugnay sa trabaho at industriya.'
                      : track.description}
                  </p>
                </div>
              </div>

              {/* Separated Full-Card Cluster Buttons */}
              <div className="grid gap-3.5 p-4 sm:grid-cols-2 sm:p-5">
                {clusters.map((cluster) => {
                  const alignedCount = getProgramsByCluster(cluster.id).length;
                  const tesdaCount = getTesdaByCluster(cluster.id).length;

                  return (
                    <motion.button
                      key={cluster.id}
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING.snappy}
                      onClick={() =>
                        onNavigate({
                          view: 'cluster-programs',
                          clusterId: cluster.id,
                        })
                      }
                      className="tap-card group flex h-full flex-col justify-between rounded-2xl p-4 text-left"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-lg bg-[#F4B400] px-2 py-0.5 text-[10px] font-extrabold text-[#231710] tabular-nums">
                            {alignedCount} {fil ? 'Kurso' : 'Courses'}
                            {tesdaCount > 0 ? ` · ${tesdaCount} TESDA` : ''}
                          </span>
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#5C3A21]/12 bg-[#FAF4E8] p-1 transition-transform duration-200 group-hover:scale-110">
                            <ElectiveAnimeIcon clusterId={cluster.id} className="h-7 w-7" />
                          </span>
                        </div>

                        <h3 className="mt-2.5 font-display text-sm font-bold leading-snug text-[#231710] group-hover:text-[#5C3A21]">
                          {fil ? cluster.nameFil : cluster.name}
                        </h3>

                        <p className="mt-1.5 text-xs leading-relaxed text-[#5C4738]">
                          {fil ? cluster.summaryFil : cluster.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#5C3A21]/12 pt-2.5 text-xs font-bold text-[#5C3A21]">
                        <span>
                          {fil
                            ? 'Tingnan ang mga kaugnay na kurso'
                            : 'Explore aligned courses'}
                        </span>
                        <span className="tap-chip inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5C3A21] text-[#F4B400]">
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
      <div className="mt-12 space-y-4 border-t border-[#5C3A21]/15 pt-8">
        {/* PEAC Voucher Assistance Card */}
        <div className="rounded-[24px] border border-[#D99B00]/45 bg-[#FFFDF9] p-5 shadow-[0_8px_22px_-14px_rgba(35,23,16,0.18)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400] text-[#231710]">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#231710]">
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
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#5C3A21] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#432815]"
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

        <div className="rounded-[24px] border border-[#5C3A21]/14 bg-[#FFFDF9] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5300]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-[#4A2E1A]">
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

        <div className="grid gap-3 rounded-[24px] border border-[#D99B00]/30 bg-[#FFF8E5] p-4 sm:grid-cols-[auto_1fr] sm:items-start sm:p-5">
          <Info className="mt-0.5 h-5 w-5 text-[#8A5300]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-[#4A2E1A]">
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

        <p className="text-[11px] leading-relaxed text-[#756153]">
          {fil
            ? 'Batayan: DepEd Order No. 017, s. 2026; DepEd Memorandum No. 012, s. 2026; DepEd Order No. 011, s. 2026 (PEAC E-GASTPE); at opisyal na curriculum guides.'
            : 'Basis: DepEd Order No. 017, s. 2026; DepEd Memorandum No. 012, s. 2026; DepEd Order No. 011, s. 2026 (PEAC E-GASTPE); and the official curriculum guides.'}
        </p>
      </div>
    </section>
  );
}
