import { useId, type CSSProperties, type SVGProps } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface MotifProps {
  muted?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface SvgMotifProps extends SVGProps<SVGSVGElement> {
  muted?: boolean;
}

/**
 * Genshin Impact — Exact uploaded Primogem crystal asset (no redesign).
 */
export function PrimogemIcon({
  muted = false,
  className = 'h-6 w-6',
  style,
}: MotifProps) {
  return (
    <img
      src="/assets/aistudio/Item_Primogem_35004b4d.webp"
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        opacity: muted ? 0.48 : 1,
        filter: muted ? 'grayscale(1)' : undefined,
        ...style,
      }}
      className={`select-none object-contain ${className}`}
    />
  );
}

/**
 * Genshin Impact — Exact uploaded Teleport Waypoint Pin asset (no redesign).
 */
export function TeleportWaypointIcon({
  muted = false,
  className = 'h-6 w-6',
  style,
}: MotifProps) {
  return (
    <img
      src="/assets/aistudio/2yv5x9hto5f61_e489effe.png"
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        opacity: muted ? 0.5 : 1,
        filter: muted ? 'grayscale(1)' : undefined,
        ...style,
      }}
      className={`select-none object-contain ${className}`}
    />
  );
}

/* ============================================================================
   GENSHIN IMPACT — EXACT UPLOADED 7 ELEMENTAL CRESTS (No shape redesign)
   Sliced cleanly from /assets/aistudio/images__1__60643ade.png and rendered as
   precision alpha masks so each crest lights up in its true elemental hue.
   ============================================================================ */

function ElementMaskIcon({
  element,
  activeColor,
  muted = false,
  className = 'h-6 w-6',
  style,
}: MotifProps & {
  element: 'pyro' | 'hydro' | 'anemo' | 'electro' | 'dendro' | 'cryo' | 'geo';
  activeColor: string;
}) {
  const maskUrl = `url(/assets/fandom/element-${element}.png)`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 transition-colors duration-200 ${className}`}
      style={{
        backgroundColor: muted ? '#6B635E' : activeColor,
        maskImage: maskUrl,
        WebkitMaskImage: maskUrl,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
        ...style,
      }}
    />
  );
}

export function PyroElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="pyro" activeColor="#EF4444" {...props} />;
}

export function HydroElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="hydro" activeColor="#0EA5E9" {...props} />;
}

export function AnemoElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="anemo" activeColor="#10B981" {...props} />;
}

export function ElectroElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="electro" activeColor="#A855F7" {...props} />;
}

export function DendroElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="dendro" activeColor="#22C55E" {...props} />;
}

export function CryoElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="cryo" activeColor="#06B6D4" {...props} />;
}

export function GeoElementIcon(props: MotifProps) {
  return <ElementMaskIcon element="geo" activeColor="#D97706" {...props} />;
}

/**
 * Frieren: Beyond Journey's End — Exact uploaded Zoltraak Sacred Circle
 * Recolored warm gold and concentrically layered so the outer elven script,
 * counter-rotating inner lattice, and core diamond seal animate independently
 * with zero distortion to the original artwork.
 */
export function ZoltraakMagicCircle({
  className = 'h-full w-full',
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <img
        src="/assets/fandom/zoltraak-gold.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        style={style}
        className={`select-none object-contain ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      style={style}
      className={`relative select-none ${className}`}
    >
      {/* Outer elven script & double boundary ring — slow clockwise */}
      <motion.img
        src="/assets/fandom/zoltraak-outer.png"
        alt=""
        draggable={false}
        style={{ transformOrigin: '50% 50%' }}
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 72, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
      {/* Inner 6-petal sigil & medallion lattice — counter-clockwise + arcane breath */}
      <motion.img
        src="/assets/fandom/zoltraak-inner.png"
        alt=""
        draggable={false}
        style={{ transformOrigin: '50% 50%' }}
        initial={{ rotate: 0, opacity: 0.78 }}
        animate={{
          rotate: -360,
          opacity: [0.72, 0.98, 0.72],
        }}
        transition={{
          rotate: { duration: 40, repeat: Infinity, ease: 'linear' },
          opacity: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
      {/* Core diamond seal — brisk clockwise */}
      <motion.img
        src="/assets/fandom/zoltraak-core.png"
        alt=""
        draggable={false}
        style={{ transformOrigin: '50% 50%' }}
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
    </div>
  );
}

/** Genshin Impact — Mora coin stamped with the ancient Triquetra */
export function MoraTriquetraIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      <circle
        cx="14"
        cy="14"
        r="11"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.14 : 0.96}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.6"
      />
      <circle
        cx="14"
        cy="14"
        r="8.2"
        stroke={muted ? 'currentColor' : '#8A5300'}
        strokeWidth="1.1"
        strokeOpacity={muted ? 0.5 : 0.7}
      />
      <path
        d="M14 8.2C16.7 10.8 16.7 14.8 14 17.4C11.3 14.8 11.3 10.8 14 8.2Z"
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 16.6C10.6 13 14.1 11.1 17.6 12.2C16.4 15.8 12.9 17.7 9.4 16.6Z"
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M18.6 16.6C15.1 17.7 11.6 15.8 10.4 12.2C13.9 11.1 17.4 13 18.6 16.6Z"
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** JoJo Part 7: Steel Ball Run — Detailed Gyro Zeppeli Steel Ball */
export function SteelBallIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `sbr-ball-${uid}`;
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </radialGradient>
      </defs>
      <circle
        cx="16"
        cy="16"
        r="12"
        fill={muted ? 'currentColor' : `url(#${gradId})`}
        fillOpacity={muted ? 0.16 : 1}
        stroke={muted ? 'currentColor' : '#064E3B'}
        strokeWidth="1.6"
      />
      <path
        d="M4.6 13.5C9.5 16.5 22.5 16.5 27.4 13.5"
        stroke={muted ? 'currentColor' : '#FEF3C7'}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M6.2 20.8C10.8 18.2 21.2 18.2 25.8 20.8"
        stroke={muted ? 'currentColor' : '#A7F3D0'}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M16 4.2C13.6 10.5 13.6 21.5 16 27.8"
        stroke={muted ? 'currentColor' : '#ECFDF5'}
        strokeOpacity="0.6"
        strokeWidth="1.1"
      />
      <circle cx="11.5" cy="9.5" r="2.1" fill="#ECFDF5" fillOpacity="0.85" stroke="#065F46" strokeWidth="0.9" />
      <circle cx="20.5" cy="9.5" r="2.1" fill="#ECFDF5" fillOpacity="0.85" stroke="#065F46" strokeWidth="0.9" />
      <circle cx="16" cy="22.8" r="2" fill="#FDE68A" stroke="#065F46" strokeWidth="0.9" />
      <circle cx="9.8" cy="18.2" r="1.6" fill="#A7F3D0" stroke="#065F46" strokeWidth="0.8" />
      <circle cx="22.2" cy="18.2" r="1.6" fill="#A7F3D0" stroke="#065F46" strokeWidth="0.8" />
    </svg>
  );
}

/** Frieren: Beyond Journey's End — Golden Crescent Staff Head & Crimson Gem */
export function FrierenStaffIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path
        d="M16 20V29M13 20.5H19"
        stroke={muted ? 'currentColor' : '#B88200'}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M16 3.5C10.5 3.5 6.2 7.8 6.2 13.2C6.2 17.6 9.1 21.1 13.2 22.1C10.3 20.2 9.2 16.5 10.2 13C11.3 9.2 15.1 7 18.8 8C21.9 8.8 23.9 11.7 23.8 15C25 13.8 25.6 12.2 25.6 10.6C25.6 6.6 21.3 3.5 16 3.5Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.2 : 0.96}
        stroke={muted ? 'currentColor' : '#8A5300'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle
        cx="16.4"
        cy="13.8"
        r="4"
        fill={muted ? 'currentColor' : '#DC2626'}
        fillOpacity={muted ? 0.35 : 0.95}
        stroke={muted ? 'currentColor' : '#7F1D1D'}
        strokeWidth="1.2"
      />
      <circle cx="15.1" cy="12.5" r="1.1" fill="#FCA5A5" />
    </svg>
  );
}

/** Frieren: Beyond Journey's End — Blue-Moon Weed Blossom */
export function BlueMoonWeedIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      <path
        d="M14 14.5V25M14 20.5C16.8 19.6 18.4 18 19 16.2"
        stroke={muted ? 'currentColor' : '#15803D'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14 3.5C16.2 6.2 16.2 9.6 14 12.2C11.8 9.6 11.8 6.2 14 3.5Z"
        fill={muted ? 'currentColor' : '#60A5FA'}
        stroke={muted ? 'currentColor' : '#1D4ED8'}
        strokeWidth="1.15"
      />
      <path
        d="M5.8 9.4C9 8.6 11.9 10.2 13.2 13C10 13.8 7.1 12.2 5.8 9.4Z"
        fill={muted ? 'currentColor' : '#93C5FD'}
        stroke={muted ? 'currentColor' : '#1D4ED8'}
        strokeWidth="1.15"
      />
      <path
        d="M22.2 9.4C20.9 12.2 18 13.8 14.8 13C16.1 10.2 19 8.6 22.2 9.4Z"
        fill={muted ? 'currentColor' : '#93C5FD'}
        stroke={muted ? 'currentColor' : '#1D4ED8'}
        strokeWidth="1.15"
      />
      <circle cx="14" cy="12.5" r="1.8" fill="#FEF08A" />
    </svg>
  );
}
