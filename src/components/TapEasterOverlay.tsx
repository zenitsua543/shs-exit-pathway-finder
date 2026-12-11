import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { getTapStyle, playTapSound, subscribeTapStylePref, type TapStyleOption } from '../utils/tapSound';

interface TapBurst {
  id: number;
  x: number;
  y: number;
}

export function TapEasterOverlay() {
  const reduceMotion = useReducedMotion();
  const [tapStyle, setTapStyleState] = useState<TapStyleOption>('compass');
  const [bursts, setBursts] = useState<TapBurst[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    setTapStyleState(getTapStyle());
    return subscribeTapStylePref(setTapStyleState);
  }, []);

  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let hasMoved = false;
    let isPointerActive = false;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      isPointerActive = true;
      startX = event.clientX;
      startY = event.clientY;
      startTime = Date.now();
      hasMoved = false;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isPointerActive || hasMoved) return;
      const dx = Math.abs(event.clientX - startX);
      const dy = Math.abs(event.clientY - startY);
      if (dx > 8 || dy > 8) {
        hasMoved = true;
      }
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!isPointerActive) return;
      isPointerActive = false;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const duration = Date.now() - startTime;

      // STRICT SWIPE / SCROLL GUARD: If user swiped, scrolled, dragged, or held too long, do NOT trigger tap animation
      if (hasMoved || duration > 280) return;

      const target = event.target instanceof Element ? event.target : null;
      const isControl = Boolean(
        target?.closest(
          'button, a, select, input, textarea, [role="button"], [role="tab"], .tap-card, .ios-card',
        ),
      );

      playTapSound(isControl ? 'control' : 'surface');

      const currentStyle = getTapStyle();
      if (reduceMotion || currentStyle === 'none') return;

      const id = nextIdRef.current++;
      const burst: TapBurst = {
        id,
        x: event.clientX,
        y: event.clientY,
      };

      setBursts((prev) => [...prev.slice(-3), burst]);

      const timerId = window.setTimeout(() => {
        timersRef.current.delete(timerId);
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, 250);
      timersRef.current.add(timerId);
    };

    const handlePointerCancel = () => {
      isPointerActive = false;
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerCancel, { passive: true });

    const activeTimers = timersRef.current;
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers.clear();
    };
  }, [reduceMotion]);

  if (reduceMotion || tapStyle === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden print:hidden"
    >
      {bursts.map((burst) => (
        <div
          key={burst.id}
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${burst.x}px, ${burst.y}px, 0) translate(-50%, -50%)`,
          }}
          className="absolute will-change-transform"
        >
          {tapStyle === 'ring' && (
            <motion.span
              initial={{ scale: 1.15, opacity: 1 }}
              animate={{ scale: 0, opacity: 0.8 }}
              transition={{ duration: 0.2, ease: [0.32, 0, 0.2, 1] }}
              style={{
                borderColor: '#F4B400',
                boxShadow: '0 0 0 1.5px #231710',
              }}
              className="block h-9 w-9 rounded-full border-2"
            />
          )}

          {tapStyle === 'dot' && (
            <motion.span
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.32, 0, 0.2, 1] }}
              style={{
                backgroundColor: '#F4B400',
                boxShadow: '0 0 0 2px #231710',
              }}
              className="block h-4 w-4 rounded-full"
            />
          )}

          {tapStyle === 'compass' && (
            <motion.div
              initial={{ scale: 1.1, opacity: 1, rotate: 0 }}
              animate={{ scale: 0, opacity: 0.9, rotate: 25 }}
              transition={{ duration: 0.22, ease: [0.32, 0, 0.2, 1] }}
            >
              <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
                <path
                  d="M16 2L19 13L30 16L19 19L16 30L13 19L2 16L13 13L16 2Z"
                  fill="#231710"
                  stroke="#FFFDF9"
                  strokeWidth="1.2"
                />
                <path
                  d="M16 5L18.2 13.8L27 16L18.2 18.2L16 27L13.8 18.2L5 16L13.8 13.8L16 5Z"
                  fill="#F4B400"
                />
                <circle cx="16" cy="16" r="2" fill="#FFFDF9" />
              </svg>
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
}
