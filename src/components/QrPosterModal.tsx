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

export function QrPosterSheet({
  targetUrl,
  tagline,
  qrDataUrl,
  forPrint = false,
}: QrPosterDesignProps & { forPrint?: boolean }) {
  const courseCount = getAllPrograms().length;

  return (
    <div
      className={`overflow-hidden border-2 border-[#3A2312] bg-[#FFFDF9] text-[#231710] ${
        forPrint
          ? 'mx-auto max-w-[740px] rounded-none border-[3px] shadow-none'
          : 'rounded-[24px] shadow-[0_20px_48px_-18px_rgba(35,23,16,0.34)]'
      }`}
    >
      {/* Top School Banner Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#2B1A0E] via-[#4A2E1A] to-[#5C3A21] px-5 py-5 text-[#FFFDF9] sm:px-7 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(244, 180, 0, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 180, 0, 0.25) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <img
            src="/assets/aistudio/received_4648486112095613_047fcebd.webp"
            alt="MMDBCSI Official Seal"
            className="h-16 w-16 shrink-0 rounded-full bg-white p-0.5 ring-[3px] ring-[#F4B400] sm:h-20 sm:w-20"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#F4B400]">
              Mother Margherita De Brincat Catholic School, Inc.
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              SHS EXIT
            </h2>
            <p className="mt-1 text-xs font-medium text-[#FAF4E8]/90 sm:text-sm">
              College Pathways, TESDA Skills &amp; University Directory for Grade 12 Seniors
            </p>
          </div>
        </div>
      </div>

      {/* Gold Callout Ribbon */}
      <div className="border-y-2 border-[#3A2312] bg-[#F4B400] px-4 py-2 text-center font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#231710] sm:text-sm">
        {tagline || 'Scan to Plan Your Post-SHS Track, College Course & Commute'}
      </div>

      {/* Center QR Code Focus Frame */}
      <div
        className="px-5 py-6 text-center sm:px-8"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(92, 58, 33, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(92, 58, 33, 0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div className="mx-auto inline-flex flex-col items-center rounded-[24px] border-[3px] border-[#5C3A21] bg-[#FFFDF9] p-4 shadow-[0_10px_26px_-14px_rgba(35,23,16,0.28)] sm:p-5">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="QR code to open SHS Exit MMDBCSI"
              className="h-44 w-44 sm:h-52 sm:w-52"
            />
          ) : (
            <div className="flex h-44 w-44 items-center justify-center bg-[#FAF4E8] text-xs text-[#756153] sm:h-52 sm:w-52">
              Generating QR...
            </div>
          )}
          <span className="mt-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#5C3A21]">
            Point Phone Camera Here
          </span>
        </div>

        <p className="mx-auto mt-3 max-w-md break-all rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#5C3A21]">
          {targetUrl}
        </p>

        {/* 4 Key Features Grid */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 text-left sm:grid-cols-4">
          <div className="rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] p-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21]">
              2 SHS Tracks
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Academic (5) &amp; TechPro (10) clusters + legacy guide
            </p>
          </div>
          <div className="rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] p-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21] tabular-nums">
              {courseCount}+ Courses
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Degree overviews, board exams &amp; school lists
            </p>
          </div>
          <div className="rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] p-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21]">
              TESDA &amp; PEAC
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Local NC II/III centers &amp; SHS voucher context
            </p>
          </div>
          <div className="rounded-xl border border-[#5C3A21]/15 bg-[#FAF4E8] p-2.5">
            <p className="font-display text-xs font-extrabold text-[#5C3A21]">
              Fare Planner
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#433227]">
              Bataan &amp; Pampanga routes with 20% student discount
            </p>
          </div>
        </div>
      </div>

      {/* Bottom About Us & Credits Strip */}
      <div className="border-t-2 border-[#3A2312] bg-[#FAF4E8] px-5 py-4 text-left sm:px-7">
        <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#8A5300]">
          About This MMDBCSI Student Project
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#433227]">
          Built by <strong className="text-[#231710]">Grade 12 St. Stephen (TVL) &amp; Grade 12 St. Roch (Sports)</strong> under Class Adviser <strong className="text-[#231710]">{DEVELOPER_CREDITS.classAdviser}</strong> to help Brincatian seniors make confident college and career decisions. Team: King Castilla (Development) · Danielle Reyes (Data) · Berny David (Publishing) · Allan Ignacio (Photography) · Cjay Carmesis (Funding).
        </p>
      </div>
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

const DEFAULT_TAGLINE = 'Scan to Plan Your Post-SHS Track, College Course & Commute';

async function generateBannerPng(
  targetUrl: string,
  tagline: string,
  courseCount: number,
): Promise<string> {
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Off-white parchment background + grid
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(92, 58, 33, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Top dark brown header banner
  ctx.fillStyle = '#3E2616';
  ctx.fillRect(0, 0, width, 310);

  // Try drawing MMDBCSI seal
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
    ctx.arc(165, 155, 86, 0, Math.PI * 2);
    ctx.fillStyle = '#F4B400';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(165, 155, 80, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, 85, 75, 160, 160);
    ctx.restore();
  } catch {
    // Continue even if logo fails to load on canvas
  }

  // Header typography
  ctx.fillStyle = '#F4B400';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('MOTHER MARGHERITA DE BRINCAT CATHOLIC SCHOOL, INC.', 285, 102);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 84px system-ui, -apple-system, sans-serif';
  ctx.fillText('SHS EXIT', 285, 192);

  ctx.fillStyle = '#FAF4E8';
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('College Pathways, TESDA & University Guide for Grade 12', 285, 245);

  // Gold ribbon
  ctx.fillStyle = '#F4B400';
  ctx.fillRect(0, 310, width, 74);
  ctx.fillStyle = '#231710';
  ctx.fillRect(0, 310, width, 4);
  ctx.fillRect(0, 380, width, 4);
  ctx.font = '800 27px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((tagline || DEFAULT_TAGLINE).toUpperCase(), width / 2, 357);

  // QR Box Frame
  const qrBoxSize = 620;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 448;
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 8;
  ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize + 64);
  ctx.strokeRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize + 64);

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, targetUrl, {
    width: 540,
    margin: 2,
    color: { dark: '#231710', light: '#FFFDF9' },
    errorCorrectionLevel: 'H',
  });
  ctx.drawImage(qrCanvas, qrBoxX + 40, qrBoxY + 32, 540, 540);

  ctx.fillStyle = '#5C3A21';
  ctx.font = '800 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('POINT PHONE CAMERA HERE TO OPEN', width / 2, qrBoxY + qrBoxSize + 36);

  // URL strip
  ctx.fillStyle = '#FAF4E8';
  ctx.strokeStyle = '#D9C8B2';
  ctx.lineWidth = 2;
  ctx.fillRect(140, 1170, width - 280, 56);
  ctx.strokeRect(140, 1170, width - 280, 56);
  ctx.fillStyle = '#5C3A21';
  ctx.font = '600 22px monospace';
  const trimmedUrl = targetUrl.length > 64 ? targetUrl.slice(0, 61) + '...' : targetUrl;
  ctx.fillText(trimmedUrl, width / 2, 1206);

  // 4 Feature Cards
  const cards = [
    ['2 SHS Tracks', 'Academic (5) & TechPro (10)'],
    [`${courseCount}+ Courses`, 'Degrees & Bataan/Pampanga'],
    ['TESDA & PEAC', 'NC II/III & voucher context'],
    ['Fare Planner', 'Routes & 20% student off'],
  ];
  const cardW = 258;
  const gap = 22;
  const startX = (width - (cardW * 4 + gap * 3)) / 2;
  ctx.textAlign = 'left';
  cards.forEach(([title, sub], i) => {
    const cx = startX + i * (cardW + gap);
    const cy = 1265;
    ctx.fillStyle = '#FAF4E8';
    ctx.strokeStyle = '#CBB89D';
    ctx.lineWidth = 2;
    ctx.fillRect(cx, cy, cardW, 134);
    ctx.strokeRect(cx, cy, cardW, 134);
    ctx.fillStyle = '#5C3A21';
    ctx.font = '800 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(title, cx + 20, cy + 48);
    ctx.fillStyle = '#433227';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(sub, cx + 20, cy + 88);
  });

  // Footer About Us banner
  ctx.fillStyle = '#FAF4E8';
  ctx.fillRect(0, 1445, width, 309);
  ctx.fillStyle = '#3A2312';
  ctx.fillRect(0, 1445, width, 5);

  ctx.fillStyle = '#8A5300';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('ABOUT THIS MMDBCSI STUDENT PROJECT', 72, 1502);

  ctx.fillStyle = '#231710';
  ctx.font = '600 23px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Developed by Grade 12 St. Stephen (TVL) & Grade 12 St. Roch (Sports) of MMDBCSI',
    72,
    1548,
  );
  ctx.fillStyle = '#433227';
  ctx.font = '500 21px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `Class Adviser: ${DEVELOPER_CREDITS.classAdviser}`,
    72,
    1590,
  );
  ctx.fillText(
    'Team: King Castilla (Dev) · Danielle Reyes (Data) · Berny David (Publishing)',
    72,
    1632,
  );
  ctx.fillText(
    'Allan Ignacio (Photography) · Cjay Carmesis (Funding)',
    72,
    1668,
  );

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
      color: { dark: '#231710', light: '#FFFDF9' },
      errorCorrectionLevel: 'H',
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

  const handleDownloadPng = async () => {
    setPngDownloading(true);
    try {
      const dataUrl = await generateBannerPng(
        targetUrl,
        tagline,
        courseCount,
      );
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'shs-exit-school-qr-poster.png';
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 print:hidden"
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
                    Printable School QR Poster Banner
                  </h2>
                  <p className="text-xs text-[#5C4738]">
                    Print or save as PNG to paste across MMDBCSI hallways and classrooms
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
              {/* Customization Controls */}
              <div className="mb-5 grid gap-3 rounded-2xl border border-[#5C3A21]/12 bg-[#FFFDF9] p-4 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label
                    htmlFor="qr-target-url"
                    className="block text-[11px] font-bold uppercase tracking-wide text-[#5C3A21]"
                  >
                    Website URL Encoded in QR
                  </label>
                  <input
                    id="qr-target-url"
                    type="url"
                    value={targetUrl}
                    onChange={(e) => onChangeTargetUrl(e.target.value)}
                    placeholder="https://your-site.vercel.app/"
                    className="mt-1 w-full rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] px-3 py-2 font-mono text-xs text-[#231710] focus:border-[#D99B00] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label
                    htmlFor="qr-banner-tagline"
                    className="block text-[11px] font-bold uppercase tracking-wide text-[#5C3A21]"
                  >
                    Banner Callout Ribbon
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
                    title="Reset to default URL and tagline"
                    aria-label="Reset poster URL and tagline"
                    className="flex h-[36px] w-full items-center justify-center rounded-xl border border-[#5C3A21]/20 bg-[#FAF4E8] text-[#5C3A21] hover:bg-[#FEF7E0]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Live Poster Preview */}
              <QrPosterSheet
                targetUrl={targetUrl}
                tagline={tagline}
                qrDataUrl={qrDataUrl}
              />
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#5C3A21]/12 bg-[#FFFDF9] px-5 py-3.5">
              <p className="text-xs text-[#5C4738]">
                Tip: Fits cleanly on 1 A4 / Letter sheet for bulletin boards.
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
                      <span>Banner PNG Saved!</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
                      <span>{pngDownloading ? 'Rendering PNG...' : 'Download Banner PNG'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onPrintPoster}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#B88200] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] transition-colors hover:bg-[#FFC21A]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Print School Poster</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
