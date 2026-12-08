'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Download,
  Printer,
  QrCode,
  X,
} from 'lucide-react';
import { BACKDROP_VARIANTS, SHEET_VARIANTS, SPRING } from '../utils/motion';

const OFFICIAL_POSTER_SRC = '/assets/aistudio/print-poster-qr_11ac49b3.png';

export function QrPosterSheet({
  forPrint = false,
}: {
  forPrint?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden bg-white ${
        forPrint
          ? 'mx-auto w-full max-w-[200mm]'
          : 'mx-auto w-full max-w-[540px] rounded-[20px] border border-[#5C3A21]/18 shadow-[0_18px_42px_-18px_rgba(35,23,16,0.22)]'
      }`}
    >
      <Image
        src={OFFICIAL_POSTER_SRC}
        alt="SHS Exit Pathway Finder Printable A4 QR Poster linking to shs-exit-pathway-finder.vercel.app"
        width={2481}
        height={3509}
        sizes={forPrint ? '200mm' : '(max-width: 640px) 92vw, 540px'}
        priority
        draggable={false}
        referrerPolicy="no-referrer"
        className={`block w-full select-none ${
          forPrint ? 'max-h-[282mm] object-contain mx-auto' : 'h-auto'
        }`}
      />
    </div>
  );
}

interface QrPosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPrintPoster: () => void;
}

export function QrPosterModal({
  isOpen,
  onClose,
  onPrintPoster,
}: QrPosterModalProps) {
  const [pngDownloading, setPngDownloading] = useState(false);
  const [pngSaved, setPngSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleDownloadPng = async () => {
    setPngDownloading(true);
    try {
      const response = await fetch(OFFICIAL_POSTER_SRC);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'shs-exit-mmdbcsi-qr-poster.png';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => {
        link.remove();
        URL.revokeObjectURL(objectUrl);
      }, 300);
      setPngSaved(true);
      window.setTimeout(() => setPngSaved(false), 2600);
    } catch {
      const link = document.createElement('a');
      link.href = OFFICIAL_POSTER_SRC;
      link.download = 'shs-exit-mmdbcsi-qr-poster.png';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => link.remove(), 300);
      setPngSaved(true);
      window.setTimeout(() => setPngSaved(false), 2600);
    } finally {
      setPngDownloading(false);
    }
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
            className="ios-glass-strong flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[32px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#5C3A21]/10 bg-[#FFFDF9]/85 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4B400] border border-[#D99B00]/40 text-[#231710]">
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="qr-poster-modal-title"
                    className="font-display text-lg font-bold text-[#231710]"
                  >
                    Printable A4 School QR Poster
                  </h2>
                  <p className="text-xs text-[#5C4738]">
                    MMDBCSI Grade 12 hallway poster linking to shs-exit-pathway-finder.vercel.app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close QR poster preview"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C3A21]/15 bg-[#EFE4D2] text-[#4A2E1A] hover:bg-[#FFFBEB]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <QrPosterSheet />
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#5C3A21]/10 bg-[#FFFDF9]/85 px-5 py-3.5">
              <p className="text-xs text-[#5C4738]">
                Ready for A4 bondpaper printing with ink-saving pure white background.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={pngDownloading}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D99B00]/80 bg-[#FFFBEB] px-4 py-2 text-xs font-bold text-[#4A2E1A] transition-colors hover:bg-[#FFC41C] disabled:opacity-60"
                >
                  {pngSaved ? (
                    <>
                      <Check className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
                      <span>Poster PNG Saved!</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
                      <span>
                        {pngDownloading ? 'Saving PNG...' : 'Download PNG'}
                      </span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onPrintPoster}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D99B00] bg-[#F4B400] px-4 py-2 text-xs font-bold text-[#231710] shadow-[0_2px_0_#D99B00] transition-colors hover:bg-[#FFC41C]"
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
