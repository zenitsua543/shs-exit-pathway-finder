import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Check, Info, WifiOff } from 'lucide-react';
import { SPRING } from '../utils/motion';
import { subscribeToast, type ToastItem } from '../utils/toast';

/**
 * 60fps Scroll Reading Progress hairline + floating Back-to-Top capsule.
 * Progress bar updates via direct transform on an rAF tick (zero per-pixel React re-renders).
 */
export function ScrollProgressAndBackToTop() {
  const barRef = useRef<HTMLDivElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateScrollMetrics = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const scrollableHeight = Math.max(
        1,
        docEl.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / scrollableHeight));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
        barRef.current.style.opacity = scrollTop > 24 ? '1' : '0';
      }

      const nextVisible = scrollTop > 420;
      setShowBackToTop((prev) => (prev === nextVisible ? prev : nextVisible));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleScrollTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] print:hidden"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#D99B00] via-[#F4B400] to-[#FDE68A] transition-opacity duration-150"
          style={{ transform: 'scaleX(0)', opacity: 0, willChange: 'transform' }}
        />
      </div>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING.snappy}
            onClick={handleScrollTop}
            aria-label="Back to top"
            className="ios26-btn-light fixed bottom-[88px] left-3.5 lg:bottom-5 lg:left-5 z-30 inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#3B2312] cursor-pointer print:hidden"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
            <span>Top</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * Clean floating toast notification pill for copy, shortlist save, and share confirmations.
 */
export function GlobalToastBanner() {
  const [toast, setToast] = useState<ToastItem | null>(null);

  useEffect(() => subscribeToast(setToast), []);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-[140px] lg:bottom-7 z-[70] flex justify-center px-4 print:hidden"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={SPRING.snappy}
            className="inline-flex max-w-sm items-center gap-2 rounded-full border border-[#D99B00]/65 bg-[#3B2312] px-4 py-2 text-xs font-bold text-[#FFFDF9] shadow-[0_12px_28px_rgba(35,23,16,0.3)]"
          >
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F4B400] text-[#231710]">
              {toast.tone === 'info' ? (
                <Info className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Check className="h-3 w-3" aria-hidden="true" />
              )}
            </span>
            <span className="truncate">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Quiet offline notice pill shown ONLY when the browser loses network connectivity.
 */
export function OfflineNoticePill() {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false,
  );

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={SPRING.snappy}
          className="fixed inset-x-0 top-16 sm:top-[74px] z-35 mx-auto flex w-fit max-w-[92vw] items-center gap-2 rounded-full border border-[#D99B00]/65 bg-[#FFFBEB] px-3.5 py-1.5 text-[11px] font-bold text-[#4A2E1A] shadow-sm print:hidden"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#9A6B00]" aria-hidden="true" />
          <span>Offline mode — courses, schools, and saved shortlist remain readable</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
