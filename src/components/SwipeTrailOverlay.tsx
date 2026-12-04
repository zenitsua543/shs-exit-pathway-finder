import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { getSwipeStyle, subscribeSwipeStylePref, type SwipeStyleOption } from '../utils/tapSound';

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  rotate: number;
}

export function SwipeTrailOverlay() {
  const reduceMotion = useReducedMotion();
  const [swipeStyle, setSwipeStyleState] = useState<SwipeStyleOption>(getSwipeStyle);
  const [particles, setParticles] = useState<TrailParticle[]>([]);
  const nextIdRef = useRef(1);
  const isDraggingRef = useRef(false);
  const lastEmitTimeRef = useRef(0);

  useEffect(() => {
    return subscribeSwipeStylePref(setSwipeStyleState);
  }, []);

  useEffect(() => {
    if (swipeStyle === 'off') return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      isDraggingRef.current = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const now = Date.now();
      if (now - lastEmitTimeRef.current < 32) return; // throttle particle creation
      lastEmitTimeRef.current = now;

      const id = nextIdRef.current++;
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 8;
      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed;
      const size = swipeStyle === 'crystal' ? 10 + Math.random() * 6 : 6 + Math.random() * 6;
      const rotate = Math.random() * 360;

      const particle: TrailParticle = {
        id,
        x: event.clientX,
        y: event.clientY,
        dx,
        dy,
        size,
        rotate,
      };

      setParticles((prev) => [...prev.slice(-16), particle]);

      window.setTimeout(() => {
        setParticles((prev) => prev.filter((item) => item.id !== id));
      }, 400);
    };

    const handlePointerEnd = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd, { passive: true });
    window.addEventListener('pointercancel', handlePointerEnd, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [swipeStyle]);

  if (reduceMotion || swipeStyle === 'off') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[68] overflow-hidden print:hidden"
    >
      {particles.map((p) => {
        const primaryColor =
          swipeStyle === 'crystal' ? '#38BDF8' : swipeStyle === 'dust' ? '#E5A400' : '#F4B400';

        return (
          <motion.span
            key={p.id}
            initial={{
              x: p.x,
              y: p.y,
              scale: 1,
              opacity: 0.95,
              rotate: p.rotate,
            }}
            animate={{
              x: p.x + p.dx,
              y: p.y + p.dy,
              scale: 0.2,
              opacity: 0,
              rotate: p.rotate + 45,
            }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: primaryColor,
              boxShadow: '0 0 6px rgba(35, 23, 16, 0.45)',
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              swipeStyle === 'crystal' ? 'rounded-[3px]' : 'rounded-full'
            }`}
          />
        );
      })}
    </div>
  );
}
