import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import QRCode from 'qrcode';
import {
  Check,
  Download,
  Printer,
  QrCode,
  RotateCcw,
  X,
} from 'lucide-react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS, SPRING } from '../utils/motion';
import { DEVELOPER_CREDITS } from '../utils/feedback';
import { getAllPrograms } from '../utils/directory';

export interface QrPosterDesignProps {
  targetUrl: string;
  tagline: string;
  qrDataUrl: string;
}

const DEFAULT_TAGLINE =
  'Scan to Visit the SHS Exit Website for Tracks, Courses & Schools';

export function QrPosterSheet({
  targetUrl,
  tagline,
  qrDataUrl,
  posterMode = 'official',
  forPrint = false,
}: QrPosterDesignProps & { posterMode?: 'official' | 'custom'; forPrint?: boolean }) {
  const courseCount = getAllPrograms().length;

  if (posterMode === 'official') {
    return (
      <div
        className={`overflow-hidden bg-white text-[#231710] ${
          forPrint
            ? 'mx-auto max-w-[740px] border-2 border-[#5C3A21] rounded-none shadow-none'
            : 'rounded-[22px] border-2 border-[#5C3A21] shadow-[0_18px_42px_-18px_rgba(35,23,16,0.22)]'
        }`}
      >
        <img
          src="/assets/aistudio/print-poster-qr_11ac49b3.png"
          alt="SHS Exit MMDBCSI Official School Poster"
          className="mx-auto block h-auto w-full object-contain bg-white"
        />
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden bg-white text-[#231710] ${
        forPrint
          ? 'mx-auto max-w-[740px] border-2 border-[#5C3A21] rounded-none shadow-none'
          : 'rounded-[22px] border-2 border-[#5C3A21] shadow-[0_18px_42px_-18px_rgba(35,23,16,0.22)]'
      }`}
    >
      {/* Thin Top Accent Stripe (Yellow + Brown Theme, Ink-Saving) */}
      <div className="h-2.5 w-full bg-[#F4B400]" />
      <div className="h-1 w-full bg-[#5C3A21]" />

      {/* Clean White Ink-Saving Header with MMDBCSI Seal */}
      <div className="border-b border-[#5C3A21]/25 bg-white px-6 py-5 sm:px-8">
        <div className="flex flex-col items-center gap-3.5 text-center sm:flex-row sm:text-left">
          <img
            src="/assets/aistudio/received_4648486112095613_047fcebd.webp"
            alt="MMDBCSI Official Seal"
            className="h-16 w-16 shrink-0 rounded-full border-2 border-[#5C3A21] bg-white p-0.5 sm:h-20 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A5300]">
              Mother Margherita De Brincat Catholic School, Inc.
            </p>
            <h2 className="mt-0.5 font-display text-3xl font-extrabold tracking-tight text-[#3A2312] sm:text-4xl">
              SHS EXIT WEBSITE
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#5C4738] sm:text-sm">
              College Pathways, TESDA &amp; University Guide for Grade 12
            </p>
          </div>
        </div>
      </div>

      {/* Crisp Yellow-Accented Callout Strip (White background to save ink) */}
      <div className="border-b-2 border-[#F4B400] bg-white px-5 py-2.5 text-center font-display text-xs font-extrabold uppercase tracking-[0.1em] text-[#5C3A21] sm:text-sm">
        {tagline || DEFAULT_TAGLINE}
      </div>

      {/* Center White Stage with Standard Black QR Code */}
      <div className="bg-white px-6 py-6 text-center sm:px-8">
        <div className="mx-auto inline-flex flex-col items-center rounded-2xl border-2 border-[#5C3A21] bg-white p-4 sm:p-5">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Black and white QR code linking to the SHS Exit website"
              className="h-48 w-48 sm:h-56 sm:w-56"
            />
          ) : (
            <div className="flex h-48 w-48 items-center justify-center bg-white text-xs text-[#756153] sm:h-56 sm:w-56">
              Generating QR...
            </div>
          )}
          <span className="mt-2 font-display text-xs font-extrabold uppercase tracking-wider text-[#231710]">
            Point Phone Camera to Open Website
          </span>
        </div>

        <p className="mx-auto mt-3 max-w-md break-all rounded-lg border border-[#5C3A21]/25 bg-white px-3 py-1.5 font-mono text-[11px] font-semibold text-[#231710]">
          {targetUrl}
        </p>

        {/* Simple 3-Item Highlights Row (White Ink-Saving Outline Cards) */}
        <div className="mt-5 grid gap-2.5 text-left sm:grid-cols-3">
          <div className="rounded-xl border border-[#5C3A21]/25 bg-white px-3.5 py-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21]">
              SHS Tracks &amp; Clusters
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Academic (5) &amp; TechPro (10) + legacy pathways
            </p>
          </div>
          <div className="rounded-xl border border-[#5C3A21]/25 bg-white px-3.5 py-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21] tabular-nums">
              {courseCount}+ College Courses
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Bataan &amp; Pampanga colleges, TESDA &amp; PEAC info
            </p>
          </div>
          <div className="rounded-xl border border-[#5C3A21]/25 bg-white px-3.5 py-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21]">
              Commute Fare Planner
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Local jeep &amp; bus estimates with 20% student discount
            </p>
          </div>
        </div>
      </div>

      {/* Simple White Footer Credits */}
      <div className="border-t-2 border-[#5C3A21]/25 bg-white px-6 py-4 text-left sm:px-8">
        <p className="font-display text-[11px] font-extrabold uppercase tracking-wider text-[#8A5300]">
          About This Student Website
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#433227]">
          Created by <strong className="text-[#231710]">Grade 12 St. Stephen (TVL) &amp; Grade 12 St. Roch (Sports)</strong> of MMDBCSI · Adviser: <strong className="text-[#231710]">{DEVELOPER_CREDITS.classAdviser}</strong>. Team: King Castilla (Development), Danielle Reyes (Data), Berny David (Publishing), Allan Ignacio (Photography), and Cjay Carmesis (Funding).
        </p>
      </div>

      {/* Thin Bottom Theme Rule */}
      <div className="h-1.5 w-full bg-[#F4B400]" />
    </div>
  );
}

interface QrPosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUrl: string;
  tagline: string;
  onChangeTargetUrl: (url: string) => void;
  onChangeTagline: (tagline: string) => void;
  onPrintPoster: () => void;
}

async function generateA4WhiteBannerPng(
  targetUrl: string,
  tagline: string,
  courseCount: number,
): Promise<string> {
  // Exact A4 portrait proportion (210mm x 297mm @ 150 DPI)
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Pure ink-saving white A4 paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Subtle A4 outer border frame (brown + thin yellow accent bar)
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Thin top yellow + brown accent lines (saves ink)
  ctx.fillStyle = '#F4B400';
  ctx.fillRect(36, 36, width - 72, 18);
  ctx.fillStyle = '#5C3A21';
  ctx.fillRect(36, 54, width - 72, 6);

  // MMDBCSI seal on white header
  try {
    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      logoImg.onload = () => resolve();
      logoImg.onerror = () => reject();
      logoImg.src = '/assets/aistudio/received_4648486112095613_047fcebd.webp';
    });
    ctx.save();
    ctx.beginPath();
    ctx.arc(170, 175, 76, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#5C3A21';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(170, 175, 72, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, 98, 103, 144, 144);
    ctx.restore();
  } catch {
    // Proceed cleanly even if seal image fails
  }

  // Header Typography on white
  ctx.fillStyle = '#8A5300';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('MOTHER MARGHERITA DE BRINCAT CATHOLIC SCHOOL, INC.', 276, 128);

  ctx.fillStyle = '#3A2312';
  ctx.font = '800 74px system-ui, -apple-system, sans-serif';
  ctx.fillText('SHS EXIT WEBSITE', 276, 206);

  ctx.fillStyle = '#5C4738';
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('College Pathways, TESDA & University Guide for Grade 12', 276, 250);

  // Thin divider + crisp callout bar (white bg, gold underline)
  ctx.fillStyle = '#5C3A21';
  ctx.fillRect(72, 290, width - 144, 2);

  ctx.fillStyle = '#5C3A21';
  ctx.font = '800 25px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((tagline || DEFAULT_TAGLINE).toUpperCase(), width / 2, 344);

  ctx.fillStyle = '#F4B400';
  ctx.fillRect(72, 368, width - 144, 5);

  // Center QR Box Frame (Pure White + Standard Black QR Code)
  const qrBoxSize = 620;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 428;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 5;
  ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize + 64);
  ctx.strokeRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize + 64);

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, targetUrl, {
    width: 540,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' },
    errorCorrectionLevel: 'M',
  });
  ctx.drawImage(qrCanvas, qrBoxX + 40, qrBoxY + 28, 540, 540);

  ctx.fillStyle = '#231710';
  ctx.font = '800 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('POINT PHONE CAMERA TO OPEN WEBSITE', width / 2, qrBoxY + qrBoxSize + 36);

  // Website URL printed below QR
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 2;
  ctx.fillRect(140, 1146, width - 280, 56);
  ctx.strokeRect(140, 1146, width - 280, 56);
  ctx.fillStyle = '#231710';
  ctx.font = '600 22px monospace';
  const trimmedUrl = targetUrl.length > 64 ? targetUrl.slice(0, 61) + '...' : targetUrl;
  ctx.fillText(trimmedUrl, width / 2, 1182);

  // 3 Simple Feature Outline Cards (White background, brown outline)
  const cards = [
    ['SHS Tracks & Clusters', 'Academic (5) & TechPro (10)'],
    [`${courseCount}+ College Courses`, 'Bataan, Pampanga & TESDA'],
    ['Commute Fare Planner', 'Routes & 20% student off'],
  ];
  const cardW = 344;
  const gap = 30;
  const startX = (width - (cardW * 3 + gap * 2)) / 2;
  ctx.textAlign = 'left';
  cards.forEach(([title, sub], i) => {
    const cx = startX + i * (cardW + gap);
    const cy = 1244;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#5C3A21';
    ctx.lineWidth = 2.5;
    ctx.fillRect(cx, cy, cardW, 134);
    ctx.strokeRect(cx, cy, cardW, 134);
    ctx.fillStyle = '#5C3A21';
    ctx.font = '800 23px system-ui, -apple-system, sans-serif';
    ctx.fillText(title, cx + 22, cy + 52);
    ctx.fillStyle = '#433227';
    ctx.font = '500 19px system-ui, -apple-system, sans-serif';
    ctx.fillText(sub, cx + 22, cy + 92);
  });

  // Clean White Footer About Us Section
  ctx.fillStyle = '#5C3A21';
  ctx.fillRect(72, 1430, width - 144, 3);

  ctx.fillStyle = '#8A5300';
  ctx.font = '800 21px system-ui, -apple-system, sans-serif';
  ctx.fillText('ABOUT THIS STUDENT WEBSITE', 72, 1478);

  ctx.fillStyle = '#231710';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Developed by Grade 12 St. Stephen (TVL) & Grade 12 St. Roch (Sports) of MMDBCSI',
    72,
    1524,
  );
  ctx.fillStyle = '#433227';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Class Adviser: ${DEVELOPER_CREDITS.classAdviser}`, 72, 1564);
  ctx.fillText(
    'Team: King Castilla (Dev) · Danielle Reyes (Data) · Berny David (Publishing)',
    72,
    1604,
  );
  ctx.fillText(
    'Allan Ignacio (Photography) · Cjay Carmesis (Funding)',
    72,
    1640,
  );

  // Thin bottom gold stripe
  ctx.fillStyle = '#F4B400';
  ctx.fillRect(36, height - 54, width - 72, 18);

  return canvas.toDataURL('image/png');
}

export function QrPosterModal({
  isOpen,
  onClose,
  targetUrl,
  tagline,
  onChangeTargetUrl,
  onChangeTagline,
  onPrintPoster,
}: QrPosterModalProps) {
  const [posterMode, setPosterMode] = useState<'official' | 'custom'>('official');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [pngDownloading, setPngDownloading] = useState(false);
  const [pngSaved, setPngSaved] = useState(false);
  const courseCount = getAllPrograms().length;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toDataURL(targetUrl || 'https://shs-exit.vercel.app', {
      width: 640,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, targetUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleDownloadPng = async () => {
    if (posterMode === 'official') {
      const link = document.createElement('a');
      link.href = '/assets/aistudio/print-poster-qr_11ac49b3.png';
      link.download = 'shs-exit-mmdbcsi-official-poster.png';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => link.remove(), 300);
      setPngSaved(true);
      window.setTimeout(() => setPngSaved(false), 2600);
      return;
    }

    setPngDownloading(true);
    try {
      const dataUrl = await generateA4WhiteBannerPng(
        targetUrl,
        tagline,
        courseCount,
      );
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'shs-exit-a4-qr-poster.png';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => link.remove(), 300);
      setPngSaved(true);
      window.setTimeout(() => setPngSaved(false), 2600);
    } finally {
      setPngDownloading(false);
    }
  };

  const resetDefaults = () => {
    if (typeof window !== 'undefined') {
      onChangeTargetUrl(window.location.origin + window.location.pathname);
    }
    onChangeTagline(DEFAULT_TAGLINE);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-poster-modal-title"
          variants={BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 sm:p-5 print:hidden"
          onClick={onClose}
        >
          <motion.div
            variants={SHEET_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={SPRING.sheet}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#5C3A21]/20 bg-[#FAF4E8] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#5C3A21]/12 bg-[#FFFDF9] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4B400] text-[#231710]">
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="qr-poster-modal-title"
                    className="font-display text-lg font-bold text-[#231710]"
                  >
                    Printable A4 School QR Poster (Ink-Saving White)
                  </h2>
                  <p className="text-xs text-[#5C4738]">
                    Pure white bondpaper design with black QR code and changeable website link
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close QR poster designer"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] text-[#5C3A21] hover:bg-[#FEF7E0]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* Poster Mode Switcher Tabs */}
              <div className="mb-4 flex items-center gap-1.5 rounded-2xl border border-[#5C3A21]/15 bg-[#FFFDF9] p-1.5">
                <button
                  type="button"
                  onClick={() => setPosterMode('official')}
                  className={`flex-1 rounded-xl py-2 px-3 text-xs font-bold transition-all ${
                    posterMode === 'official'
                      ? 'bg-[#F4B400] text-[#231710] shadow-sm'
                      : 'text-[#5C3A21] hover:bg-[#FAF4E8]'
                  }`}
                >
                  Official School Poster (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setPosterMode('custom')}
                  className={`flex-1 rounded-xl py-2 px-3 text-xs font-bold transition-all ${
                    posterMode === 'custom'
                      ? 'bg-[#F4B400] text-[#231710] shadow-sm'
                      : 'text-[#5C3A21] hover:bg-[#FAF4E8]'
                  }`}
                >
                  Custom Printable QR (Editable URL)
                </button>
              </div>

              {/* Customization Controls (shown in custom mode) */}
              {posterMode === 'custom' && (
                <div className="mb-5 grid gap-3 rounded-2xl border border-[#5C3A21]/12 bg-[#FFFDF9] p-4 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label
                      htmlFor="qr-target-url"
                      className="block text-[11px] font-bold uppercase tracking-wide text-[#5C3A21]"
                    >
                      Website Link to Encode in QR
                    </label>
                    <input
                      id="qr-target-url"
                      type="url"
                      value={targetUrl}
                      onChange={(e) => onChangeTargetUrl(e.target.value)}
                      placeholder="https://your-website.vercel.app/"
                      className="mt-1 w-full rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-3 py-2 font-mono text-xs text-[#231710] focus:border-[#D99B00] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="qr-banner-tagline"
                      className="block text-[11px] font-bold uppercase tracking-wide text-[#5C3A21]"
                    >
                      Poster Headline Callout
                    </label>
                    <input
                      id="qr-banner-tagline"
                      type="text"
                      maxLength={85}
                      value={tagline}
                      onChange={(e) => onChangeTagline(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-3 py-2 text-xs text-[#231710] focus:border-[#D99B00] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={resetDefaults}
                      title="Reset to default website URL and headline"
                      aria-label="Reset poster URL and headline"
                      className="flex h-[36px] w-full items-center justify-center rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] text-[#5C3A21] hover:bg-[#FEF7E0]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* Live A4 Poster Preview */}
              <QrPosterSheet
                targetUrl={targetUrl}
                tagline={tagline}
                qrDataUrl={qrDataUrl}
                posterMode={posterMode}
              />
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#5C3A21]/12 bg-[#FFFDF9] px-5 py-3.5">
              <p className="text-xs text-[#5C4738]">
                Formatted for A4 bondpaper with pure white background to save printer ink.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={pngDownloading}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#3A2312] bg-[#5C3A21] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432815] disabled:opacity-60"
                >
                  {pngSaved ? (
                    <>
                      <Check className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
                      <span>{posterMode === 'official' ? 'Official Poster PNG Saved!' : 'A4 Poster PNG Saved!'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
                      <span>
                        {pngDownloading
                          ? 'Rendering PNG...'
                          : posterMode === 'official'
                            ? 'Download Official Poster PNG'
                            : 'Download A4 PNG'}
                      </span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onPrintPoster}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC21A]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Print A4 Poster</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
