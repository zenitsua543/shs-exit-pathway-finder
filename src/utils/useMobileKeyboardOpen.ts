'use client';

import { useEffect, useRef, useState } from 'react';

const NON_KEYBOARD_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

function isEditableKeyboardElement(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  if (el.tagName === 'TEXTAREA') {
    return !(el as HTMLTextAreaElement).readOnly && !(el as HTMLTextAreaElement).disabled;
  }
  if (el.tagName === 'INPUT') {
    const input = el as HTMLInputElement;
    if (input.readOnly || input.disabled) return false;
    return !NON_KEYBOARD_INPUT_TYPES.has((input.type || 'text').toLowerCase());
  }
  return false;
}

/**
 * Reliably detects when a mobile virtual keyboard is open across both
 * `resizes-visual` (visualViewport shrinks) and `resizes-content`
 * (window.innerHeight shrinks together with visualViewport), plus editable
 * focus on coarse/touch viewports so fixed bottom bars stay tucked away.
 */
export function useMobileKeyboardOpen(): boolean {
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const baselineHeightRef = useRef(0);
  const blurTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const getCurrentHeight = () =>
      window.visualViewport?.height ?? window.innerHeight;

    baselineHeightRef.current = Math.max(window.innerHeight, getCurrentHeight());

    const evaluate = () => {
      const isMobileWidth = window.innerWidth < 1024;
      if (!isMobileWidth) {
        setKeyboardOpen(false);
        return;
      }

      const activeFocused = isEditableKeyboardElement(document.activeElement);
      const currentHeight = getCurrentHeight();
      const layoutHeight = window.innerHeight;

      if (!activeFocused && currentHeight >= baselineHeightRef.current - 20) {
        baselineHeightRef.current = Math.max(layoutHeight, currentHeight);
      }

      const heightDrop = baselineHeightRef.current - currentHeight;
      const visualVsLayoutDrop = layoutHeight - currentHeight;
      const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

      const isOpen =
        visualVsLayoutDrop > 110 ||
        heightDrop > 130 ||
        (activeFocused && isCoarsePointer);

      setKeyboardOpen((prev) => (prev === isOpen ? prev : isOpen));
    };

    const onFocusIn = () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
      evaluate();
    };

    const onFocusOut = () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
      }
      blurTimerRef.current = window.setTimeout(() => {
        blurTimerRef.current = null;
        evaluate();
      }, 90);
    };

    const onOrientationChange = () => {
      window.setTimeout(() => {
        baselineHeightRef.current = Math.max(window.innerHeight, getCurrentHeight());
        evaluate();
      }, 220);
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    window.addEventListener('resize', evaluate, { passive: true });
    window.addEventListener('orientationchange', onOrientationChange);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', evaluate);

    return () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
      }
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', onOrientationChange);
      vv?.removeEventListener('resize', evaluate);
    };
  }, []);

  return keyboardOpen;
}
