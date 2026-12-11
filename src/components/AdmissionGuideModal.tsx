import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS } from '../utils/motion';
import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  GraduationCap,
  X,
} from 'lucide-react';
import type { StrandId } from '../types/directory';
import {
  admissionModalBundleLoader,
  useAsyncLoader,
} from '../utils/asyncData';

type AdmissionBundle = NonNullable<
  ReturnType<typeof admissionModalBundleLoader.getSync>
>;

interface AdmissionGuideModalProps {
  isOpen: boolean;
  defaultTrack: StrandId;
  defaultProgramName?: string;
  defaultSchoolName?: string;
  onClose: () => void;
}

const REQUIRED_DOCUMENTS = [
  {
    title: 'Form 138 (Grade 11 & Latest Grade 12 Report Card)',
    detail:
      'Schools check your GWA and subject grades. Request a certified copy early if your final report card is not out yet.',
  },
  {
    title: 'Certificate of Good Moral Character',
    detail:
      'Issued by the MMDBCSI Guidance Office or Principal’s Office—needed for both CET applications and enrollment.',
  },
  {
    title: 'PSA Birth Certificate (Photocopy) & 2x2 ID Photos',
    detail:
      'Keep 4–6 recent 2x2 ID pictures with a white background and nametag ready when filing applications.',
  },
  {
    title: 'Application Form / Letter of Intent (or Online Portal)',
    detail:
      'State universities (BPSU, PSU, PUP) open online portals from Nov–Mar; private colleges often accept walk-in or email intent letters.',
  },
];

export function AdmissionGuideModal(props: AdmissionGuideModalProps) {
  const mods = useAsyncLoader(admissionModalBundleLoader, props.isOpen);
  return (
    <AnimatePresence>
      {props.isOpen && mods && (
        <AdmissionGuideContent
          key="admission-modal-sheet"
          {...props}
          mods={mods}
        />
      )}
    </AnimatePresence>
  );
}

function AdmissionGuideContent({
  isOpen,
  defaultTrack,
  defaultProgramName,
  defaultSchoolName,
  onClose,
  mods,
}: AdmissionGuideModalProps & { mods: AdmissionBundle }) {
  const { getAllStrands } = mods.directory;
  const { copyTextSafely } = mods.features;
  const { generateAdmissionLetterTemplate } = mods.extras;
  const ALL_STRANDS = useMemo(() => getAllStrands(), [getAllStrands]);
  const [studentName, setStudentName] = useState('');
  const [studentTrack, setStudentTrack] = useState<StrandId>(defaultTrack);
  const [programName, setProgramName] = useState(
    defaultProgramName || 'BS Information Technology',
  );
  const [schoolName, setSchoolName] = useState(
    defaultSchoolName || 'Bataan Peninsula State University (BPSU)',
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStudentTrack((prev) => (prev === defaultTrack ? prev : defaultTrack));
    if (defaultProgramName) {
      setProgramName((prev) =>
        prev === defaultProgramName ? prev : defaultProgramName,
      );
    }
    if (defaultSchoolName) {
      setSchoolName((prev) =>
        prev === defaultSchoolName ? prev : defaultSchoolName,
      );
    }
  }, [isOpen, defaultTrack, defaultProgramName, defaultSchoolName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const letterText = useMemo(
    () =>
      generateAdmissionLetterTemplate({
        studentName,
        studentTrack,
        programName,
        schoolName,
      }),
    [
      generateAdmissionLetterTemplate,
      studentName,
      studentTrack,
      programName,
      schoolName,
    ],
  );

  const handleCopyLetter = async () => {
    const ok = await copyTextSafely(letterText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="How to submit college application and admissions letter"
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
            className="flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px] ios-glass-strong will-change-[transform,opacity]"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#5C3A21]/[0.08] px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4B400]/35 border border-[#D99B00]/30 text-[#9A6B00]">
                  <GraduationCap
                    className="h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-bold leading-snug text-[#231710]">
                    How to Submit an Admissions Application &amp; Letter
                  </h2>
                  <p className="font-sans text-xs text-[#5C4738]">
                    Step-by-step guide + ready-to-copy Letter of Intent for MMDBCSI Grade 12 seniors.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admission guide"
                className="ios26-btn-stone inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#231710] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* 4-Step Document & Filing Checklist */}
              <div>
                <h3 className="font-display text-base font-bold text-[#231710]">
                  Step-by-Step Application Checklist
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {REQUIRED_DOCUMENTS.map((doc, idx) => (
                    <div
                      key={doc.title}
                      className="rounded-2xl border border-[#5C3A21]/12 bg-white p-4"
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B00]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-sans text-xs font-bold text-[#231710]">
                            {idx + 1}. {doc.title}
                          </p>
                          <p className="mt-1 font-sans text-xs leading-relaxed text-[#5C4738]">
                            {doc.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#433227]">
                  <strong className="text-[#231710]">PEAC SHS Voucher vs. College Assistance:</strong>{' '}
                  PEAC’s Senior High School Voucher Program (SHS VP) supports incoming Grade 11 learners at participating private SHSs (not college degrees). For Grade 12 graduates entering college, check RA 10931 Free Higher Education in SUCs/LUCs and CHED–UniFAST Tertiary Education Subsidy (TES).{' '}
                  <a
                    href="https://peac.org.ph/shsvp/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#9A6B00] underline underline-offset-2"
                  >
                    Visit PEAC SHS VP Portal
                  </a>
                </div>

                <div className="mt-3 rounded-2xl border border-[#15803D]/25 bg-[#F0FDF4] p-3.5 text-xs leading-relaxed text-[#14532D]">
                  <strong className="text-[#14532D]">
                    Ladderized Education Program (TESDA NC II / PQF 5 → Bachelor’s Degree):
                  </strong>{' '}
                  Completed a TESDA NC II/III certificate or the 3-year Diploma in Electrical Engineering Technology first? Ask the admissions registrar at{' '}
                  <strong>BPSU, PSU, MCC, PWU-CDCEC Bataan, or Eastwoods</strong> for official credit evaluation of matching technical units before enrolling in related BS degrees.
                </div>
              </div>

              {/* Interactive Letter of Intent Builder */}
              <div className="rounded-2xl border border-[#D99B00]/45 bg-[#FFFBEB]/70 p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <FileText
                    className="h-4 w-4 text-[#9A6B00]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-base font-bold text-[#231710]">
                    Letter of Intent Builder
                  </h3>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="letter-student-name"
                      className="block font-sans text-xs font-semibold text-[#5C4738]"
                    >
                      Your Full Name (optional)
                    </label>
                    <input
                      id="letter-student-name"
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Juan Dela Cruz"
                      className="mt-1 block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-3 py-1.5 font-sans text-sm text-[#231710]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="letter-student-track"
                      className="block font-sans text-xs font-semibold text-[#5C4738]"
                    >
                      Your Previous SHS Pathway
                    </label>
                    <select
                      id="letter-student-track"
                      value={studentTrack}
                      onChange={(e) =>
                        setStudentTrack(e.target.value as StrandId)
                      }
                      className="mt-1 block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-3 py-1.5 font-sans text-sm text-[#231710]"
                    >
                      {ALL_STRANDS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="letter-program-name"
                      className="block font-sans text-xs font-semibold text-[#5C4738]"
                    >
                      Target Course
                    </label>
                    <input
                      id="letter-program-name"
                      type="text"
                      value={programName}
                      onChange={(e) => setProgramName(e.target.value)}
                      className="mt-1 block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-3 py-1.5 font-sans text-sm text-[#231710]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="letter-school-name"
                      className="block font-sans text-xs font-semibold text-[#5C4738]"
                    >
                      Target University / College
                    </label>
                    <input
                      id="letter-school-name"
                      type="text"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      className="mt-1 block min-h-[40px] w-full rounded-xl border border-[#5C3A21]/15 bg-white px-3 py-1.5 font-sans text-sm text-[#231710]"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#5C3A21]/12 bg-white p-4">
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#231710]">
                    {letterText}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#5C3A21]/[0.08] bg-[#FAF7F2] px-6 py-4">
              <p className="font-sans text-xs text-[#5C4738]">
                Replace bracketed fields before printing or emailing to the admissions office.
              </p>
              <button
                type="button"
                onClick={handleCopyLetter}
                className="ios26-btn-gold inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-5 py-2.5 font-sans text-xs font-bold text-[#231710] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Letter Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Letter of Intent</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
  );
}
