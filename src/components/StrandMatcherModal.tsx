import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS, STEP_VARIANTS } from '../utils/motion';
import { ArrowLeft, ArrowRight, Compass, RotateCcw, X } from 'lucide-react';
import type { AppRoute } from '../types/directory';
import {
  STRAND_QUIZ_QUESTIONS,
  rankStrandsFromQuiz,
} from '../utils/features';

interface StrandMatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function StrandMatcherModal({
  isOpen,
  onClose,
  onNavigate,
}: StrandMatcherModalProps) {
  const [step, setStep] = useState(0);
  const prevStepRef = useRef(step);
  const direction = step >= prevStepRef.current ? 1 : -1;
  useEffect(() => {
    prevStepRef.current = step;
  }, [step]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setAnswers({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const totalQuestions = STRAND_QUIZ_QUESTIONS.length;
  const isResults = step >= totalQuestions;
  const currentQuestion = STRAND_QUIZ_QUESTIONS[step];
  const rankedStrands = isResults ? rankStrandsFromQuiz(answers) : [];

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setStep((prev) => prev + 1);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="3-Step MMDBCSI Previous-Curriculum Pathway Matcher"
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
            <div className="flex shrink-0 items-center justify-between border-b border-[#5C3A21]/[0.08] px-6 pt-5 pb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#231710]">
                <Compass className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
                <span>Previous-Curriculum Pathway Matcher</span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                aria-label="Close pathway matcher"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C3A21]/15 bg-[#EFE4D2] text-[#231710] hover:bg-[#E2D2BA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                {!isResults && currentQuestion ? (
                  <motion.div
                    key={currentQuestion.id}
                    custom={direction}
                    variants={STEP_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <p className="font-sans text-xs font-semibold text-[#9A6B00] text-center">
                      Question {step + 1} of {totalQuestions}
                    </p>
                    <h3 className="mt-2 text-center font-display text-xl font-bold text-[#231710]">
                      {currentQuestion.prompt}
                    </h3>

                    <div className="mt-5 space-y-2.5">
                      {currentQuestion.options.map((opt) => {
                        const selected = answers[currentQuestion.id] === opt.id;
                        return (
                          <motion.button
                            key={opt.id}
                            type="button"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleSelectOption(currentQuestion.id, opt.id)
                            }
                            className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                              selected
                                ? 'border-[#D99B00] bg-[#FFFBEB] text-[#231710]'
                                : 'border-[#5C3A21]/12 bg-white text-[#231710] hover:border-[#D99B00]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-[#756153]"
                              aria-hidden="true"
                            />
                          </motion.button>
                        );
                      })}
                    </div>

                    {step > 0 && (
                      <div className="mt-4 flex justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setStep((prev) => Math.max(0, prev - 1));
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#5C4738] hover:text-[#231710]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Back</span>
                        </button>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="quiz-results"
                    custom={direction}
                    variants={STEP_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="text-center"
                  >
                    <p className="font-sans text-xs font-semibold text-[#9A6B00]">
                      Suggested directory pathway matches
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#231710]">
                      Your Top Previous-Pathway Matches
                    </h3>

                    <div className="mt-5 space-y-2.5 text-left">
                      {rankedStrands.slice(0, 3).map((item, idx) => (
                        <motion.button
                          key={item.strandId}
                          type="button"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            onClose();
                            onNavigate({
                              view: 'strand-programs',
                              strandId: item.strandId,
                            });
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                            idx === 0
                              ? 'border-[#D99B00] bg-[#FFFBEB]'
                              : 'border-[#5C3A21]/12 bg-white hover:border-[#D99B00]'
                          }`}
                        >
                          <div>
                            <p className="font-sans text-xs font-semibold text-[#9A6B00]">
                              Match #{idx + 1} · {item.code}
                            </p>
                            <p className="mt-0.5 font-display text-sm font-semibold text-[#231710]">
                              {item.name}
                            </p>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 text-[#4A2E1A] shrink-0"
                            aria-hidden="true"
                          />
                        </motion.button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({});
                        setStep(0);
                      }}
                      className="mt-5 inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#5C4738] hover:text-[#231710]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retake Matcher</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
