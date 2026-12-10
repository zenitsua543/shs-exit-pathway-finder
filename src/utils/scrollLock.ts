/**
 * Pure calculation for layout-shift compensation when hiding document scrollbars.
 */
export function computeScrollbarCompensation(
  innerWidth: number,
  clientWidth: number,
): number {
  const gap = innerWidth - clientWidth;
  return Number.isFinite(gap) && gap > 0 ? Math.round(gap) : 0;
}

let activeLockCount = 0;
let savedOverflow = '';
let savedPaddingRight = '';

/**
 * Reference-counted body scroll lock with scrollbar-width compensation so
 * opening/closing modals or nested drawers never causes a horizontal jump.
 */
export function acquireBodyScrollLock(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  if (activeLockCount === 0) {
    const body = document.body;
    const docEl = document.documentElement;
    savedOverflow = body.style.overflow;
    savedPaddingRight = body.style.paddingRight;

    const scrollbarWidth = computeScrollbarCompensation(
      window.innerWidth,
      docEl.clientWidth,
    );

    if (scrollbarWidth > 0) {
      const computedPaddingRight =
        Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
    }
    body.style.overflow = 'hidden';
  }

  activeLockCount += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    activeLockCount = Math.max(0, activeLockCount - 1);
    if (activeLockCount === 0 && typeof document !== 'undefined') {
      document.body.style.overflow = savedOverflow;
      document.body.style.paddingRight = savedPaddingRight;
    }
  };
}
