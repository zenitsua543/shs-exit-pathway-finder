import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SPRING } from '../utils/motion';

interface InteractiveCardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  index?: number;
  ariaLabel?: string;
  topRightAction?: React.ReactNode;
}

const IOS_SPRING = SPRING.snappy;

export function InteractiveCard({
  children,
  onClick,
  className = '',
  index = 0,
  ariaLabel,
  topRightAction,
}: InteractiveCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState<{
    x: number;
    y: number;
    visible: boolean;
  }>({
    x: 50,
    y: 50,
    visible: false,
  });
  const [snapRing, setSnapRing] = useState<{ id: number; x: number; y: number } | null>(null);
  const ringIdRef = useRef(0);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, visible: true });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const id = ++ringIdRef.current;
    setSnapRing({
      id,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    window.setTimeout(() => {
      setSnapRing((current) => (current?.id === id ? null : current));
    }, 220);
  };

  const handlePointerLeave = () => {
    setSpotlight((prev) => ({ ...prev, visible: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        ...SPRING.smooth,
        delay: index < 9 ? index * 0.035 : 0,
        opacity: { duration: 0.22, delay: index < 9 ? index * 0.035 : 0 },
      }}
      whileHover={{ y: -3, scale: 1.01, transition: IOS_SPRING }}
      whileTap={{
        scale: 0.955,
        transition: { type: 'spring', stiffness: 760, damping: 34, mass: 0.5 },
      }}
      className={`group relative overflow-hidden rounded-[24px] border-[1.5px] border-[#DFD2BE] bg-[#FFFDF9] shadow-[0_3px_0_#D8C8B4,0_10px_24px_-14px_rgba(35,23,16,0.18)] transform-gpu transition-[border-color,background-color,box-shadow] duration-100 hover:border-[#D99B00] hover:shadow-[0_4px_0_#D99B00,0_16px_32px_-14px_rgba(92,58,33,0.2)] active:border-[#231710] active:bg-[#FEF6DC] active:shadow-[0_0_0_3px_#F4B400,0_1px_0_#231710] ${className}`}
    >
      {/* Warm MMDBCSI gold specular pointer sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(229, 164, 0, 0.16), transparent 70%)`,
        }}
      />

      {/* Snappy shrinking coordinate focus ring (contracts cleanly to zero on press) */}
      <AnimatePresence>
        {snapRing && (
          <motion.span
            key={snapRing.id}
            aria-hidden="true"
            initial={{ scale: 1.2, opacity: 1 }}
            animate={{ scale: 0, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.36, 0, 0.2, 1] }}
            style={{
              left: snapRing.x,
              top: snapRing.y,
              borderColor: '#231710',
              boxShadow: '0 0 0 2px #F4B400',
            }}
            className="pointer-events-none absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
          />
        )}
      </AnimatePresence>

      {topRightAction && (
        <div className="absolute top-4 right-4 z-20">{topRightAction}</div>
      )}

      <button
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className="relative z-10 flex h-full w-full flex-col justify-between p-6 text-left focus-visible:rounded-[24px]"
      >
        {children}
      </button>
    </motion.div>
  );
}
