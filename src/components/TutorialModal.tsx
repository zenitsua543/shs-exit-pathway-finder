'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS, STEP_VARIANTS } from '../utils/motion';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  HelpCircle,
  X,
} from 'lucide-react';
import type { AppRoute } from '../types/directory';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

interface TutorialSlide {
  stepLabel: string;
  title: string;
  summary: string;
  tipLabel: string;
  tipText: string;
  highlights: string[];
  icon: 'compass' | 'book' | 'building' | 'bookmark';
}

const TUTORIAL_SLIDES: readonly TutorialSlide[] = [
  {
    stepLabel: 'Step 01 · Understand the new SHS structure',
    title: 'Start with the two strengthened SHS tracks',
    summary:
      'The strengthened curriculum has an Academic Track and a Technical-Professional (TechPro) Track. Electives are organized into five Academic clusters and ten TechPro clusters. The previous ABM, HUMSS, STEM, HE, ICT, and Sports pathway categories remain available in this directory for learners covered by the earlier curriculum. Sports was a previous track, while ABM/HUMSS/STEM were strands and HE/ICT were TVL specializations.',
    tipLabel: 'Not sure which curriculum applies to you?',
    tipText:
      'Check with your school SHS office. The Grade 11 and Grade 12 rollout years differ, and only designated pilot schools implemented the strengthened curriculum for Grade 12 in SY 2026–2027.',
    highlights: [
      'Academic Track — 5 elective clusters',
      'Technical-Professional (TechPro) — 10 elective clusters',
      'Previous-curriculum pathways still available',
      'Choose courses based on your cohort and interests',
    ],
    icon: 'compass',
  },
  {
    stepLabel: 'Step 02 · Read & Save Courses',
    title: 'Explore courses made easy to read',
    summary:
      'Filter courses by focus area or keyword. Open any degree to see what you will study, at-a-glance Bataan & Pampanga school counts, and related courses.',
    tipLabel: 'Shortlist as you browse',
    tipText:
      'Tap the Bookmark icon on any course card to save up to 8 courses, then compare your top 3 side by side.',
    highlights: [
      'Plain-English course summaries',
      'Public vs. Private school breakdown',
      'Before You Apply Grade 12 checklist',
      'Related courses in the same field',
    ],
    icon: 'book',
  },
  {
    stepLabel: 'Step 03 · Colleges, TESDA & Commute',
    title: 'Check Bataan & Pampanga schools + TESDA',
    summary:
      'Compare public and private colleges, check possible RA 10931 coverage and scholarship information, and explore TESDA NC II/III options. You can also enter your location for estimated fares and a Google Maps commute link.',
    tipLabel: 'Looking for skills training and possible support?',
    tipText:
      'Open the TESDA tab anytime for Bataan & Pampanga training centers and possible scholarships (UAQTEA, TWSP, STEP), and requirements.',
    highlights: [
      'Filter by Province (Bataan / Pampanga)',
      'RA 10931 eligibility checks & TESDA tabs',
      'Commute Route & Fare Planner',
      'Direct official school website links',
    ],
    icon: 'building',
  },
  {
    stepLabel: 'Step 04 · Compare & Prepare',
    title: 'Compare side by side & print for family',
    summary:
      'Save courses to your shortlist to compare course information, listed schools, possible financial support, and commute estimates. You can also build a Letter of Intent or print a one-page plan.',
    tipLabel: 'Important Grade 12 reminder',
    tipText:
      'Always confirm application deadlines, entrance exams, and scholarship openings directly on each school or TESDA center’s official site.',
    highlights: [
      'Saved courses stay in your browser',
      'Letter of Intent builder & checklist',
      'Quick Search (Ctrl/Cmd + K) anytime',
      'One-tap Family Print / PDF summary',
    ],
    icon: 'bookmark',
  },
];

function SlideIcon({ type }: { type: TutorialSlide['icon'] }) {
  const cls = 'h-6 w-6 text-[#4A2E1A]';
  switch (type) {
    case 'compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'building':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'bookmark':
      return <Bookmark className={cls} aria-hidden="true" />;
  }
}

export function TutorialModal({
  isOpen,
  onClose,
  onNavigate,
}: TutorialModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const prevSlideRef = useRef(slideIndex);
  const direction = slideIndex >= prevSlideRef.current ? 1 : -1;
  useEffect(() => {
    prevSlideRef.current = slideIndex;
  }, [slideIndex]);

  useEffect(() => {
    if (isOpen) {
      setSlideIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => Math.min(TUTORIAL_SLIDES.length - 1, prev + 1));
      }
      if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const current = TUTORIAL_SLIDES[slideIndex];
  const isFirst = slideIndex === 0;
  const isLast = slideIndex === TUTORIAL_SLIDES.length - 1;

  const goTo = (nextIdx: number) => {
    setSlideIndex(nextIdx);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="How to use SHS Exit tutorial"
          variants={BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#231710]/40 p-4"
        >
          <motion.div
            variants={SHEET_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90svh] w-full max-w-xl flex-col overflow-hidden rounded-[32px] ios-glass-strong"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#5C3A21]/[0.08] px-6 pt-5 pb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#231710]">
                <HelpCircle className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
                <span>How to Use SHS Exit (Grade 12 Guide)</span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 580, damping: 35, mass: 0.65 }}
                onClick={onClose}
                aria-label="Close tutorial"
                className="ios26-btn-stone inline-flex h-10 w-10 items-center justify-center rounded-full text-[#231710] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Slide Content */}
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={slideIndex}
                  custom={direction}
                  variants={STEP_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <div className="flex items-center justify-center gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4B400]/35 border border-[#D99B00]/40">
                      <SlideIcon type={current.icon} />
                    </div>
                  </div>

                  <p className="mt-3 text-center font-sans text-xs font-semibold text-[#9A6B00]">
                    {current.stepLabel}
                  </p>
                  <h3 className="mt-1.5 text-center font-display text-xl font-bold tracking-[-0.02em] text-[#231710] sm:text-2xl">
                    {current.title}
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-md text-center text-sm leading-relaxed text-[#433227]">
                    {current.summary}
                  </p>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {current.highlights.map((point) => (
                      <div
                        key={point}
                        className="rounded-xl border border-[#5C3A21]/10 bg-white px-3.5 py-2.5 text-xs font-medium text-[#231710]"
                      >
                        {point}
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-2xl border border-[#D99B00]/40 bg-[#FFFBEB] p-3.5 text-left">
                    <p className="font-sans text-xs font-semibold text-[#9A6B00]">
                      Tip · {current.tipLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#433227]">
                      {current.tipText}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer Controls */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#5C3A21]/[0.08] px-6 pt-4 pb-5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 580, damping: 35, mass: 0.65 }}
                disabled={isFirst}
                onClick={() => goTo(slideIndex - 1)}
                className="ios26-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-bold text-[#3E2716] disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prev</span>
              </motion.button>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Tutorial steps">
                {TUTORIAL_SLIDES.map((_, idx) => {
                  const active = idx === slideIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Tutorial step ${idx + 1}`}
                      onClick={() => goTo(idx)}
                      className="p-1 cursor-pointer"
                    >
                      <motion.span
                        animate={{
                          width: active ? 22 : 8,
                          backgroundColor: active ? '#D99B00' : 'rgba(92,58,33,0.22)',
                        }}
                        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                        className="block h-2 rounded-full"
                      />
                    </button>
                  );
                })}
              </div>

              {isLast ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 580, damping: 35, mass: 0.65 }}
                  onClick={() => {
                    onClose();
                    onNavigate({ view: 'tracks' });
                  }}
                  className="ios26-btn-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-[#231710] cursor-pointer"
                >
                  <span>Explore the Two Tracks</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 580, damping: 35, mass: 0.65 }}
                  onClick={() => goTo(slideIndex + 1)}
                  className="ios26-btn-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-[#231710] cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
