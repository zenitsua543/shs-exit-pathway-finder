import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Compass, GraduationCap, Info, Search, Wrench } from 'lucide-react';
import type { AppRoute, StrandId } from '../types/directory';
import { SHS_CLUSTERS, SHS_TRACKS } from '../data/curriculum';
import { SPRING, STAGGER_CONTAINER, STAGGER_ITEM } from '../utils/motion';
import { Breadcrumbs } from './Breadcrumbs';
import { useLanguage } from '../i18n/LanguageContext';

interface TrackSelectionPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenQuickSearch: () => void;
  onOpenTutorial: () => void;
}

const clusterPathwayLabel: Record<StrandId, string> = {
  abm: 'ABM', humss: 'HUMSS', stem: 'STEM', he: 'Home Economics (HE)', ict: 'ICT', sports: 'Sports',
};

export function TrackSelectionPage({ onNavigate, onOpenQuickSearch, onOpenTutorial }: TrackSelectionPageProps) {
  const { lang, t } = useLanguage();
  const fil = lang === 'fil';

  return (
    <section className="mx-auto flex min-h-[calc(100svh-112px)] w-full max-w-6xl flex-col px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <Breadcrumbs items={[{ label: fil ? 'Mga SHS Track' : 'SHS Tracks' }]} backLabel={fil ? 'Balik sa Home' : 'Back to Home'} backRoute={{ view: 'home' }} onNavigate={onNavigate} />

      <motion.div variants={STAGGER_CONTAINER} initial="hidden" animate="visible" className="mt-5">
        <motion.p variants={STAGGER_ITEM} className="text-xs font-semibold uppercase tracking-[0.13em] text-[#8A5300]">
          {fil ? 'Strengthened Senior High School Curriculum' : 'Strengthened Senior High School Curriculum'}
        </motion.p>
        <motion.h1 variants={STAGGER_ITEM} className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#231710] sm:text-4xl">
          {fil ? 'Dalawang Track. Mas Malawak na Pagpili.' : 'Two Tracks. More Flexible Choices.'}
        </motion.h1>
        <motion.p variants={STAGGER_ITEM} className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
          {fil
            ? 'Sa pinatibay na SHS curriculum, may Academic at Technical-Professional (TechPro) tracks. Ang mga elective ay nakaayos sa clusters, hindi sa mga bagong strand.'
            : 'The strengthened SHS curriculum has an Academic Track and a Technical-Professional (TechPro) Track. Electives are organized into clusters—not new strands.'}
        </motion.p>
        <motion.div variants={STAGGER_ITEM} className="mt-4 flex flex-wrap gap-2">
          <button onClick={onOpenQuickSearch} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#5C3A21]/15 bg-white/70 px-3.5 text-sm font-semibold text-[#5C3A21] transition hover:bg-white">
            <Search className="h-4 w-4" />{fil ? 'Maghanap ng kurso at paaralan' : 'Search courses and schools'}
          </button>
          <button onClick={onOpenTutorial} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#5C3A21]/15 bg-white/70 px-3.5 text-sm font-semibold text-[#5C3A21] transition hover:bg-white">
            <Compass className="h-4 w-4" />{fil ? 'Paano gamitin' : 'How it works'}
          </button>
        </motion.div>
      </motion.div>

      <section aria-labelledby="previous-curriculum-title" className="mt-5 flex flex-col gap-3 rounded-[24px] border border-[#D99B00]/35 bg-[#FFF8E5] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400]/20 text-[#8A5300]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="previous-curriculum-title" className="font-display text-xl font-bold text-[#231710]">{t.strands.breadcrumbCurrent}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5C4738]">{t.strands.cohort}</p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-[#5C3A21]">
              {fil ? 'ABM, HUMSS, STEM, HE, ICT, at Sports' : 'ABM, HUMSS, STEM, HE, ICT, and Sports'}
            </p>
          </div>
        </div>
        <button type="button" onClick={() => onNavigate({ view: 'strands' })} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5C3A21] px-4 text-sm font-bold text-white transition hover:bg-[#432815]">
          {t.strands.browse}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      <motion.div variants={STAGGER_CONTAINER} initial="hidden" animate="visible" className="mt-7 grid gap-4 lg:grid-cols-2">
        {SHS_TRACKS.map((track, index) => {
          const clusters = SHS_CLUSTERS.filter((cluster) => cluster.trackId === track.id);
          const TrackIcon = track.id === 'academic' ? GraduationCap : Wrench;
          return (
            <motion.article key={track.id} variants={STAGGER_ITEM} whileHover={{ y: -3 }} whileTap={{ scale: 0.99 }} transition={SPRING.gentle}
              className="overflow-hidden rounded-[26px] border border-[#5C3A21]/12 bg-[#FFFDF9] shadow-[0_12px_30px_-18px_rgba(35,23,16,0.28)]">
              <div className="flex items-start gap-3 bg-[#5C3A21] px-5 py-5 text-white sm:px-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F4B400] text-[#231710]"><TrackIcon className="h-5 w-5" /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#F4B400]">{fil ? `Track ${index + 1}` : `Track ${index + 1}`}</p>
                  <h2 className="mt-0.5 font-display text-xl font-bold">{track.name}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-white/80">{fil
                    ? (track.id === 'academic' ? 'Nakatuon sa akademikong pag-aaral at paghahanda para sa mas mataas na edukasyon.' : 'Nakatuon sa mga praktikal at teknikal na kasanayang iniuugnay sa trabaho at industriya.')
                    : track.description}</p>
                </div>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
                {clusters.map((cluster) => (
                  <div key={cluster.id} className="rounded-2xl border border-[#5C3A21]/10 bg-[#FAF7F2] p-3.5">
                    <h3 className="text-sm font-bold leading-snug text-[#352316]">{cluster.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B5748]">{fil ? 'Pumili ng mga elective ayon sa interes, layunin, at aktuwal na alok ng paaralan.' : cluster.summary}</p>
                    {cluster.relatedPreviousPathways.length > 0 && (
                      <>
                        <p className="mt-2 text-[10px] font-semibold text-[#8A5300]">
                          {fil ? 'Kaugnay na dating pathway: ' : 'Related previous pathway labels: '}
                          {cluster.relatedPreviousPathways.map((id) => clusterPathwayLabel[id]).join(', ')}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {cluster.relatedPreviousPathways.map((id) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => onNavigate({ view: 'strand-programs', strandId: id })}
                              className="inline-flex min-h-8 items-center rounded-full border border-[#5C3A21]/15 bg-white px-2.5 text-[10px] font-semibold text-[#5C3A21] transition-colors hover:border-[#D99B00]/60 hover:bg-[#FFF8E5]"
                            >
                              {fil ? `Tingnan ang ${clusterPathwayLabel[id]}` : `Explore ${clusterPathwayLabel[id]} courses`}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    {cluster.relatedPreviousPathways.length === 0 && (
                      <p className="mt-2 text-[10px] leading-relaxed text-[#756153]">
                        {fil ? 'Kumpirmahin sa paaralan ang mga aktuwal na field-experience option.' : 'Ask your SHS office which field-experience options are actually offered.'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </motion.article>
          );
        })}
      </motion.div>

      <div className="mt-5 rounded-[24px] border border-[#5C3A21]/12 bg-white/80 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#8A5300]" />
          <div>
            <h2 className="text-sm font-bold text-[#4A2E1A]">{fil ? 'Kailan ipinatutupad ang bagong curriculum?' : 'When does the new curriculum apply?'}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5C4738]">
              {fil
                ? 'Ayon sa DepEd Order No. 017, s. 2026, nagsimula ang strengthened SHS para sa Grade 11 sa SY 2026–2027. Susunod ang Grade 12 sa SY 2027–2028; ang Grade 12 pilot schools lamang ang naunang nagpatupad nito sa SY 2026–2027. Kumpirmahin sa SHS office kung aling curriculum ang sakop ng inyong batch.'
                : 'Under DepEd Order No. 017, s. 2026, the strengthened SHS curriculum begins for Grade 11 in SY 2026–2027. Grade 12 follows in SY 2027–2028, with the designated pilot schools implementing it for Grade 12 earlier in SY 2026–2027. Confirm with your SHS office which curriculum applies to your cohort.'}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-[#8A5300]">
              <a href="https://www.deped.gov.ph/wp-content/uploads/DO_s2026_017r.pdf" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">DepEd Order No. 017, s. 2026</a>
              <a href="https://sites.google.com/deped.gov.ph/deped-lrportal/senior-high-school/strengthened-shs-program-you-are-herecurrentstrengthened-shs-program" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Official curriculum guides</a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 rounded-[24px] border border-[#D99B00]/25 bg-[#FFF8E5] p-4 sm:grid-cols-[auto_1fr] sm:items-start sm:p-5">
        <Info className="mt-0.5 h-5 w-5 text-[#8A5300]" />
        <div>
          <h2 className="text-sm font-bold text-[#4A2E1A]">{fil ? 'Mahalagang paalala tungkol sa mga cluster' : 'Important note about clusters'}</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#5C4738]">
            {fil
              ? 'Ang cluster ay pang-organisa ng SHS electives, hindi listahan ng college degree at hindi awtomatikong requirement sa pagpasok sa kolehiyo. Sa doorway option, maaaring kumuha ng dalawang elective mula sa kabilang track, depende sa mga aprubadong alok ng paaralan. Ang mga link sa dating pathway ay gabay lamang sa paghahanap ng kaugnay na kurso.'
              : 'Clusters organize SHS electives; they are not college-degree categories or automatic admission requirements. Through the doorway option, learners may take two electives from the other track, subject to their school’s approved offerings. Links to previous pathways are browsing aids only.'}
          </p>
        </div>
      </div>

      <p className="mt-5 text-[11px] leading-relaxed text-[#756153]">
        {fil ? 'Batayan: DepEd Order No. 017, s. 2026; DepEd Memorandum No. 012, s. 2026; at opisyal na curriculum guides.' : 'Basis: DepEd Order No. 017, s. 2026; DepEd Memorandum No. 012, s. 2026; and the official curriculum guides.'}
      </p>
    </section>
  );
}
