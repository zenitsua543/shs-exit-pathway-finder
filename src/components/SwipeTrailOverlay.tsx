import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { getSwipeStyle, subscribeSwipeStylePref, type SwipeStyleOption } from '../utils/tapSound';

interface TrailPoint {
  x: number;
  y: number;
  time: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

export function SwipeTrailOverlay() {
  const reduceMotion = useReducedMotion();
  const [swipeStyle, setSwipeStyleState] = useState<SwipeStyleOption>(getSwipeStyle);
  const [strokes, setStrokes] = useState<TrailPoint[][]>([]);
  const [currentStroke, setCurrentStroke] = useState<TrailPoint[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const isDrawingRef = useRef(false);
  const nextIdRef = useRef(1);

  useEffect(() => {
    return subscribeSwipeStylePref(setSwipeStyleState);
  }, []);

  useEffect(() => {
    if (swipeStyle === 'off') return;

    const handleDown = (clientX: number, clientY: number) => {
      isDrawingRef.current = true;
      const now = Date.now();
      setCurrentStroke([{ x: clientX, y: clientY, time: now }]);
    };

    const handleMove = (clientX: number, clientY: number) => {
      if (!isDrawingRef.current) return;
      const now = Date.now();

      setCurrentStroke((prev) => {
        const next = [...prev, { x: clientX, y: clientY, time: now }];
        return next;
      });

      // Emit responsive spark particle
      if (Math.random() < 0.6) {
        const id = nextIdRef.current++;
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 5;
        const p: Particle = {
          id,
          x: clientX,
          y: clientY,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 5,
        };
        setParticles((prev) => [...prev.slice(-20), p]);
        window.setTimeout(() => {
          setParticles((prev) => prev.filter((item) => item.id !== id));
        }, 400);
      }
    };

    const handleUp = () => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;
      setCurrentStroke((stroke) => {
        if (stroke.length > 1) {
          setStrokes((prev) => [...prev.slice(-8), stroke]);
        }
        return [];
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      handleDown(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      handleMove(e.clientX, e.clientY);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleDown(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    window.addEventListener('pointercancel', handleUp, { passive: true });

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', handleUp, { passive: true });

    // Periodic cleanup of old finished strokes for drawing fade effect (~1200ms lifespan)
    const interval = window.setInterval(() => {
      const now = Date.now();
      setStrokes((prev) =>
        prev
          .map((stroke) => stroke.filter((pt) => now - pt.time < 1200))
          .filter((stroke) => stroke.length > 1),
      );
    }, 100);

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);

      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleUp);
      window.clearInterval(interval);
    };
  }, [swipeStyle]);

  if (reduceMotion || swipeStyle === 'off') return null;

  const renderPath = (pts: TrailPoint[], keyPrefix: string | number) => {
    if (pts.length < 2) return null;
    const pathD = pts.reduce((acc, pt, idx, arr) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[idx - 1];
      const midX = (prev.x + pt.x) / 2;
      const midY = (prev.y + pt.y) / 2;
      return `${acc} Q ${prev.x} ${prev.y}, ${midX} ${midY}`;
    }, '');

    const lineColor =
      swipeStyle === 'crystal' ? '#38BDF8' : swipeStyle === 'dust' ? '#E5A400' : '#F4B400';

    return (
      <g key={keyPrefix}>
        {/* Outer dark espresso border for sharp contrast on any background */}
        <path
          d={pathD}
          fill="none"
          stroke="#231710"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        {/* Inner glowing core line */}
        <path
          d={pathD}
          fill="none"
          stroke={lineColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Bright highlight center */}
        <path
          d={pathD}
          fill="none"
          stroke="#FFFDF9"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[68] overflow-hidden print:hidden"
    >
      <svg className="absolute inset-0 h-full w-full">
        {/* Render finished fading strokes */}
        {strokes.map((stroke, idx) => {
          const age = Date.now() - (stroke[stroke.length - 1]?.time || Date.now());
          const opacity = Math.max(0, 1 - age / 1200);
          return (
            <g key={`stroke-${idx}`} style={{ opacity }}>
              {renderPath(stroke, idx)}
            </g>
          );
        })}

        {/* Render active drawing stroke */}
        {renderPath(currentStroke, 'active')}
      </svg>

      {/* Drawing spark particles */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: p.x, y: p.y, scale: 1, opacity: 1 }}
          animate={{ x: p.x + p.dx * 3, y: p.y + p.dy * 3, scale: 0.2, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor:
              swipeStyle === 'crystal' ? '#38BDF8' : swipeStyle === 'dust' ? '#E5A400' : '#F4B400',
            boxShadow: '0 0 8px rgba(244,180,0,0.85)',
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFFDF9]"
        />
      ))}
    </div>
  );
}
