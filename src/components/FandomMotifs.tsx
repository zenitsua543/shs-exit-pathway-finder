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
 * Genshin Impact — Teleport Waypoint Pin asset.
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
   GENSHIN IMPACT — 7 ELEMENTAL CRESTS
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
 * Frieren: Beyond Journey's End — Zoltraak Sacred Circle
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

/** Genshin Impact — Mora coin official asset */
export function MoraTriquetraIcon({
  muted = false,
  className = 'h-7 w-7',
  style,
}: MotifProps) {
  return (
    <img
      src="/assets/aistudio/360_b11e84cc.webp"
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        opacity: muted ? 0.45 : 1,
        filter: muted ? 'grayscale(1)' : undefined,
        ...style,
      }}
      className={`select-none object-contain ${className}`}
    />
  );
}

/** JoJo Part 7: Steel Ball Run — Gyro Zeppeli Steel Ball with hexagonal facet, grooved tracks, and manga ink shadow */
export function SteelBallIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `sbr-ball-${uid}`;
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={gradId} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#D9F99D" />
          <stop offset="46%" stopColor="#65D92E" />
          <stop offset="85%" stopColor="#2E9E19" />
          <stop offset="100%" stopColor="#145310" />
        </radialGradient>
      </defs>
      {/* Metallic green sphere base */}
      <circle
        cx="18"
        cy="18"
        r="14.5"
        fill={muted ? 'currentColor' : `url(#${gradId})`}
        fillOpacity={muted ? 0.16 : 1}
        stroke={muted ? 'currentColor' : '#0F1A0E'}
        strokeWidth="1.5"
      />
      {/* Deep manga ink crescent shadow along lower-right rim */}
      {!muted && (
        <path
          d="M 8 28.5 C 14.5 32.8 25.5 30.8 29.8 22.8 C 32.5 17.8 31.8 11.4 28.5 7.4 C 30.8 12.4 29.8 20.6 24 25.4 C 18.6 29.8 12 29.8 8 28.5 Z"
          fill="#0B130B"
          fillOpacity="0.88"
        />
      )}
      {/* Signature recessed hexagonal facet on left hemisphere */}
      <polygon
        points="11.2,9.8 17.4,12.2 17.8,20.2 11.8,25.2 6.8,21.5 6.4,13.6"
        fill={muted ? 'none' : '#BEF264'}
        fillOpacity={muted ? 0 : 0.42}
        stroke={muted ? 'currentColor' : '#0B130B'}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <polygon
        points="11.4,11.6 15.8,13.4 16.1,19.4 11.8,23.1 8.2,20.4 8,14.4"
        fill="none"
        stroke={muted ? 'currentColor' : '#0F2910'}
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />
      {/* Parallel curved spin-groove tracks */}
      <path
        d="M 16.2 7.5 C 20 5.9 25 5.9 28.2 7.6"
        stroke={muted ? 'currentColor' : '#0B130B'}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M 16.6 7.5 C 20 6.1 24.8 6.1 27.9 7.6"
        stroke={muted ? 'currentColor' : '#A3E635'}
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      <path
        d="M 19.6 17.6 C 23.4 17.2 28.2 17.5 31.6 18.6"
        stroke={muted ? 'currentColor' : '#0B130B'}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M 19.8 17.6 C 23.4 17.2 28 17.5 31.2 18.5"
        stroke={muted ? 'currentColor' : '#A3E635'}
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      <path
        d="M 13.5 27.6 C 17 29.2 21.8 29.4 25.4 27.8"
        stroke={muted ? 'currentColor' : '#0B130B'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Frieren: Beyond Journey's End — Simple Open Gold C-Crescent Staff, Crimson Wrap & Ribbon Tails, Glossy Red Orb */
export function FrierenStaffIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const orbGradId = `frieren-orb-${uid}`;
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={orbGradId} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="52%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#450A0A" />
        </radialGradient>
      </defs>
      {/* Slender Deep-Crimson Staff Shaft */}
      <path
        d="M 18 22.8 V 33.8"
        stroke={muted ? 'currentColor' : '#3A1515'}
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <path
        d="M 18 22.8 V 33.6"
        stroke={muted ? 'currentColor' : '#991B1B'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Gold Ferrule Tip */}
      <rect
        x="16.4"
        y="31.8"
        width="3.2"
        height="2.2"
        rx="0.7"
        fill={muted ? 'currentColor' : '#C9A452'}
        stroke={muted ? 'currentColor' : '#5C4314'}
        strokeWidth="0.75"
      />
      {/* Twin Trailing Crimson Ribbon Tails behind Staff */}
      {!muted && (
        <>
          <path
            d="M 13.8 18.8 C 11.6 22.2 8.8 25.8 6.4 29.4 C 8.4 28.4 10.6 26.2 13.2 23.2 Z"
            fill="#B91C1C"
            stroke="#450A0A"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
          <path
            d="M 15.2 20.6 C 13.8 23.2 12.1 25.4 10.6 27.6 C 12.2 26.8 13.8 24.8 15.4 22.2 Z"
            fill="#DC2626"
            stroke="#450A0A"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        </>
      )}
      {/* Flared Matte-Gold Staff Neck Join */}
      <path
        d="M 16.4 20.4 L 19.6 20.4 L 19.1 23.2 L 16.9 23.2 Z"
        fill={muted ? 'currentColor' : '#D4B062'}
        stroke={muted ? 'currentColor' : '#5C4314'}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Clean Open Gold C-Crescent Head Opening Right + Top Finial Knob */}
      <path
        d="M 18 2.2 L 19.8 4.4 C 22.4 4.8 24.8 6.2 26.2 8.2 C 25.2 9.4 23.8 9.2 22.8 8.3 C 21.4 7.1 19.6 6.6 17.6 6.9 C 14.3 7.4 12.1 10.2 12.2 13.5 C 12.3 16.8 14.9 19.3 18.2 19.4 C 20.1 19.4 21.9 18.7 23.2 17.4 C 24.2 16.5 25.4 16.6 26 17.8 C 24.3 20.1 21.5 21.6 18 21.6 C 12.5 21.6 8.6 17.8 8.6 12.9 C 8.6 8.3 12 4.8 16.3 4.3 Z"
        fill={muted ? 'currentColor' : '#D4B062'}
        fillOpacity={muted ? 0.28 : 1}
        stroke={muted ? 'currentColor' : '#5C4314'}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      {/* Crimson Cloth Wrapping around Lower-Left Curve of Crescent */}
      {!muted && (
        <g>
          <path
            d="M 8.6 13.2 C 8.5 16.2 10.2 18.8 12.9 20.4 L 15 18 C 12.8 16.7 12.1 14.8 12.2 12.9 Z"
            fill="#B91C1C"
            stroke="#450A0A"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <path
            d="M 9.1 15.2 L 12.5 14.5 M 10 17.3 L 13.2 16.3 M 11.4 19.1 L 14.2 17.7"
            stroke="#450A0A"
            strokeWidth="0.75"
            strokeLinecap="round"
          />
        </g>
      )}
      {/* Smooth Centered Glossy Crimson Orb (No Cage) */}
      <circle
        cx="18.8"
        cy="13"
        r="4.3"
        fill={muted ? 'currentColor' : `url(#${orbGradId})`}
        fillOpacity={muted ? 0.38 : 1}
        stroke={muted ? 'currentColor' : '#450A0A'}
        strokeWidth="1.15"
      />
      {!muted && (
        <>
          <circle cx="19" cy="13.2" r="1.45" fill="#450A0A" fillOpacity="0.82" />
          <path
            d="M 16.2 11.4 C 16.6 10.4 17.7 9.9 18.8 10"
            stroke="#FCA5A5"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle cx="17.1" cy="11.3" r="0.85" fill="#FFFFFF" fillOpacity="0.92" />
        </>
      )}
    </svg>
  );
}

/** Frieren: Beyond Journey's End — Nemophila / Blue-Moon Weed (5 rounded sky-blue petals, white throat, stamen ring & lobed leaves) */
export function BlueMoonWeedIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const petalGradId = `bmw-petal-${uid}`;
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={petalGradId} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor="#EFF6FF" />
          <stop offset="72%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </radialGradient>
      </defs>
      {/* Slender stem & finely-lobed dark green Nemophila leaves */}
      <path
        d="M 18 20 V 33.5"
        stroke={muted ? 'currentColor' : '#166534'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M 18 28 C 14.5 27.6 11.2 25.4 9.2 22.8 C 11.8 22.6 13.8 23.6 15.4 25.2 C 13.6 25.8 12.2 26.8 10.6 28.4 C 13 28.8 15.6 28.6 18 28 Z"
        fill={muted ? 'currentColor' : '#22C55E'}
        stroke={muted ? 'currentColor' : '#14532D'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M 18 29.2 C 21.5 28.6 24.8 26.6 26.8 24 C 24.2 23.8 22.2 24.8 20.6 26.4 C 22.4 27 23.8 28 25.4 29.6 C 23 30 20.4 29.8 18 29.2 Z"
        fill={muted ? 'currentColor' : '#16A34A'}
        stroke={muted ? 'currentColor' : '#14532D'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Five broad rounded cup-shaped petals rotating around luminous white throat */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 18 14)`}>
          <path
            d="M 18 14 C 13.2 10.8 12.5 5.2 16 3.5 C 17.3 2.9 18.7 2.9 20 3.5 C 23.5 5.2 22.8 10.8 18 14 Z"
            fill={muted ? 'currentColor' : `url(#${petalGradId})`}
            fillOpacity={muted ? 0.25 : 0.96}
            stroke={muted ? 'currentColor' : '#2563EB'}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </g>
      ))}
      {/* Luminous white star throat */}
      <circle
        cx="18"
        cy="14"
        r="4.2"
        fill={muted ? 'currentColor' : '#FFFFFF'}
        fillOpacity={muted ? 0.35 : 0.95}
      />
      {/* Delicate curved ring of dark anther stamen dots */}
      {[20, 92, 164, 236, 308].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const sx = 18 + 2.4 * Math.cos(rad);
        const sy = 14 + 2.4 * Math.sin(rad);
        return (
          <g key={`stamen-${deg}`}>
            <line
              x1="18"
              y1="14"
              x2={sx}
              y2={sy}
              stroke={muted ? 'currentColor' : '#64748B'}
              strokeWidth="0.65"
            />
            <circle
              cx={sx}
              cy={sy}
              r="0.85"
              fill={muted ? 'currentColor' : '#1E1B4B'}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** One Piece — Monkey D. Luffy's Classic Ochre Straw Hat with Crimson Ribbon */
export function StrawHatIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Wide curved straw brim */}
      <path
        d="M 3 23.2 C 3.4 20.6 9.8 19.2 18 19.2 C 26.2 19.2 32.6 20.6 33 23.2 C 32.5 26 25.8 27.6 18 27.6 C 10.2 27.6 3.5 26 3 23.2 Z"
        fill={muted ? 'currentColor' : '#D9A736'}
        fillOpacity={muted ? 0.2 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Subtle brim inner shadow arc */}
      {!muted && (
        <path
          d="M 6.5 24.4 C 11 26.2 25 26.2 29.5 24.4"
          stroke="#A8791B"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
      {/* Rounded Straw Crown */}
      <path
        d="M 9.6 20.4 C 9.6 12.2 13 8.2 18 8.2 C 23 8.2 26.4 12.2 26.4 20.4 Z"
        fill={muted ? 'currentColor' : '#E7BA47'}
        fillOpacity={muted ? 0.25 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Bold Red Ribbon Band wrapping base of crown */}
      <path
        d="M 9.3 18.2 C 13.8 19.8 22.2 19.8 26.7 18.2 L 26.9 21.6 C 22.2 23.2 13.8 23.2 9.1 21.6 Z"
        fill={muted ? 'currentColor' : '#DC2626'}
        fillOpacity={muted ? 0.4 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Hand-drawn straw stitch texture ticks */}
      <path
        d="M 11.4 15.2 V 16.7 M 13.2 15.6 V 17 M 22.8 15.6 V 17 M 24.6 15.2 V 16.7 M 7 23.2 L 9.5 23.5 M 26.5 23.5 L 29 23.2"
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Haikyuu!! — Smooth Spherical Red, White & Emerald Green Anime Volleyball */
export function HaikyuuVolleyballIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `hq-vb-${uid}`;
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="18" cy="18" r="14" />
        </clipPath>
      </defs>
      {/* Spherical Ivory-White Base */}
      <circle
        cx="18"
        cy="18"
        r="14"
        fill={muted ? 'currentColor' : '#F8FAFC'}
        fillOpacity={muted ? 0.16 : 1}
      />
      {!muted && (
        <g clipPath={`url(#${clipId})`}>
          {/* Left Emerald-Green Tapered Ribbons Converging at Top Hub (13.4, 6.8) */}
          <path
            d="M 4 21.8 C 5.8 15 9.2 9.8 13.4 6.8 L 15 7.4 C 12.2 12.8 11 19 11.4 25.8 L 4.6 26.2 Z"
            fill="#22A84E"
          />
          <path
            d="M 11.6 5.2 C 12.8 5.4 14 6 15 7.2 L 13.4 6.8 C 11.6 8 10 9.6 8.4 11.6 C 9.4 8.6 10.5 6.6 11.6 5.2 Z"
            fill="#22A84E"
          />
          {/* Bottom-Left Curved Red Wedge */}
          <path
            d="M 4.4 25.8 C 7.6 25 10.6 25.2 12.2 26.2 C 15.2 28.8 19.4 30.6 24.4 30.2 L 22 33.4 C 14.4 33.4 7.6 30.4 4.4 25.8 Z"
            fill="#DC2626"
          />
          {/* Top-Right Curved Red Ribbon */}
          <path
            d="M 14.2 6.8 C 20.6 4.2 27.6 6.2 31.8 11 L 29.2 12.2 C 25 8.4 19.6 7 15 7.4 Z"
            fill="#DC2626"
          />
          {/* Sweeping Central-Right Red Ribbon connecting Top Hub to Bottom Pole */}
          <path
            d="M 15 7.4 C 22.8 11.4 26.8 20.4 24.4 30.2 L 19.4 29.6 C 21.6 21 19.2 13.2 14.2 7.8 Z"
            fill="#DC2626"
          />
          {/* Far-Right Emerald-Green Crescent Panel */}
          <path
            d="M 29.2 12.2 C 33 17.6 32.8 24.6 26.8 30 L 24.4 30.2 C 28.2 24.4 29.2 18.2 27 12.8 Z"
            fill="#22A84E"
          />
          {/* Natural Spherical Shading along Bottom-Right Rim */}
          <path
            d="M 5.6 26.4 C 12.2 30.8 23.6 29.4 29.8 17.6 C 32.4 22.2 30.2 28.2 23.8 31.4 C 16.8 34.4 9.2 32 5.6 26.4 Z"
            fill="#0F172A"
            fillOpacity="0.16"
          />
          {/* Smooth Concentric Seam Lines */}
          <path
            d="M 4.4 21.8 C 7.2 19 9.8 14.6 13.4 6.8 M 11.4 25.8 C 11 19 12.2 12.8 15 7.4 M 4.4 25.8 C 7.6 25 10.6 25.2 12.2 26.2 C 15.2 28.8 19.4 30.6 24.4 30.2 M 13.4 6.8 L 15 7.4 C 19.6 7 25 8.4 29.2 12.2 M 15 7.4 C 22.8 11.4 26.8 20.4 24.4 30.2 M 14.2 7.8 C 19.2 13.2 21.6 21 19.4 29.6 M 27 12.8 C 29.2 18.2 28.2 24.4 24.4 30.2"
            stroke="#1E293B"
            strokeWidth="1.05"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      <circle
        cx="18"
        cy="18"
        r="14"
        fill="none"
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Spirited Away — Kaonashi (No-Face) Cloak Circle & Violet-Marked Ivory Mask */
export function NoFaceIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Pitch-black cloak halo */}
      <circle
        cx="18"
        cy="18"
        r="15"
        fill={muted ? 'currentColor' : '#0B090C'}
        fillOpacity={muted ? 0.2 : 1}
      />
      {/* Tall Warm-Ivory Oval Mask */}
      <ellipse
        cx="18"
        cy="18"
        rx="8.6"
        ry="12.2"
        fill={muted ? 'currentColor' : '#F4E8CF'}
        fillOpacity={muted ? 0.3 : 1}
      />
      {/* Subtle Right-side Warm Cel Shadow */}
      {!muted && (
        <path
          d="M 18 5.8 C 22.8 5.8 26.6 11.3 26.6 18 C 26.6 24.7 22.8 30.2 18 30.2 C 21.1 28.4 23.1 23.6 23.1 18 C 23.1 12.4 21.1 7.6 18 5.8 Z"
          fill="#DECBA7"
        />
      )}
      {/* Muted Violet Brow Teardrops */}
      <path
        d="M 12.2 13 C 12.2 10.8 13.1 9.5 13.8 9.5 C 14.5 9.5 15.1 11 14.9 13 Z"
        fill={muted ? 'currentColor' : '#9B75A5'}
      />
      <path
        d="M 21.1 13 C 20.9 11 21.5 9.5 22.2 9.5 C 22.9 9.5 23.8 10.8 23.8 13 Z"
        fill={muted ? 'currentColor' : '#9B75A5'}
      />
      {/* Round Black Eyes & Horizontal Under-Eye Lines */}
      <ellipse cx="13.5" cy="15.8" rx="1.95" ry="1.45" fill="#0B090C" />
      <ellipse cx="22.5" cy="15.8" rx="1.95" ry="1.45" fill="#0B090C" />
      <ellipse cx="13.5" cy="18.1" rx="1.5" ry="0.55" fill="#0B090C" />
      <ellipse cx="22.5" cy="18.1" rx="1.5" ry="0.55" fill="#0B090C" />
      {/* Tapered Violet Cheek Stripes */}
      <path
        d="M 12.3 19.6 L 14.7 19.6 L 14.1 25 C 13.5 25.4 13 24.8 12.3 19.6 Z"
        fill={muted ? 'currentColor' : '#9B75A5'}
      />
      <path
        d="M 21.3 19.6 L 23.7 19.6 C 23 24.8 22.5 25.4 21.9 25 Z"
        fill={muted ? 'currentColor' : '#9B75A5'}
      />
      {/* Oval Mouth & Violet Lower-Lip Accent */}
      <ellipse cx="18" cy="25.6" rx="2.9" ry="1.25" fill="#0B090C" />
      <ellipse
        cx="18"
        cy="27.6"
        rx="1.6"
        ry="0.48"
        fill={muted ? 'currentColor' : '#9B75A5'}
      />
    </svg>
  );
}

/** Attack on Titan — Survey Corps Wings of Freedom Shield */
export function WingsOfFreedomIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Heraldic Shield Frame & White Cross Quadrants */}
      <path
        d="M 7.5 6 H 28.5 V 24.2 L 18 31.2 L 7.5 24.2 Z"
        fill={muted ? 'currentColor' : '#F8FAFC'}
        fillOpacity={muted ? 0.14 : 1}
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* 4 Pale Slate Inner Quadrants */}
      {!muted && (
        <g fill="#9BB6CE">
          <rect x="9.2" y="7.8" width="7.8" height="8" />
          <rect x="19" y="7.8" width="7.8" height="8" />
          <path d="M 9.2 17.5 H 17 V 27.6 L 9.2 22.8 Z" />
          <path d="M 19 17.5 H 26.8 V 22.8 L 19 27.6 Z" />
        </g>
      )}
      {/* Left Deep-Navy Overlapping Feather Wing */}
      <path
        d="M 9.5 4.2 C 13 8.2 15.8 11.4 17.5 14.5 C 16 14 14 12.6 11.8 10.6 C 14.2 13.8 15.6 16.5 16.5 19.2 C 14.6 18 12.2 15.8 9.2 12.8 C 11.5 16.8 13.8 19.8 15.8 22.5 C 13.4 21.4 11.5 19.5 9.8 17.2 C 11.4 21.4 13.5 24.8 16.2 27.6 C 18.6 29.2 20.6 30.8 22.4 31.8 C 19.6 28.2 17.6 24.8 17 20.8 C 16.8 16.5 17.4 12.8 18 10.8 C 15.6 8.2 12.8 6 9.5 4.2 Z"
        fill={muted ? 'currentColor' : '#0F2A56'}
        stroke={muted ? 'currentColor' : '#091B3A'}
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      {/* Right Crisp-White Overlapping Feather Wing */}
      <path
        d="M 26.5 4.2 C 23 8.2 20.2 11.4 18.5 14.5 C 20 14 22 12.6 24.2 10.6 C 21.8 13.8 20.4 16.5 19.5 19.2 C 21.4 18 23.8 15.8 26.8 12.8 C 24.5 16.8 22.2 19.8 20.2 22.5 C 22.6 21.4 24.5 19.5 26.2 17.2 C 24.6 21.4 22.5 24.8 19.8 27.6 C 17.4 29.2 15.4 30.8 13.6 31.8 C 16.4 28.2 18.4 24.8 19 20.8 C 19.2 16.5 18.6 12.8 18 10.8 C 20.4 8.2 23.2 6 26.5 4.2 Z"
        fill={muted ? 'currentColor' : '#FFFFFF'}
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Jujutsu Kaisen — Satoru Gojo's Iconic Round Dark Sunglasses */
export function GojoGlassesIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Slim Titanium Ear Temples */}
      <path
        d="M 4.5 16.2 L 2.2 14.2 M 31.5 16.2 L 33.8 14.2"
        stroke={muted ? 'currentColor' : '#64748B'}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Slim Metallic Nose Bridge */}
      <path
        d="M 15.8 17.2 C 16.9 15.8 19.1 15.8 20.2 17.2"
        stroke={muted ? 'currentColor' : '#94A3B8'}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Left Circular Obsidian Lens */}
      <circle
        cx="10.8"
        cy="18.2"
        r="5.8"
        fill={muted ? 'currentColor' : '#0F172A'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#94A3B8'}
        strokeWidth="1.35"
      />
      {/* Right Circular Obsidian Lens */}
      <circle
        cx="25.2"
        cy="18.2"
        r="5.8"
        fill={muted ? 'currentColor' : '#0F172A'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#94A3B8'}
        strokeWidth="1.35"
      />
      {/* Iconic Sky-Blue Six Eyes Lens Reflection Glint */}
      {!muted && (
        <>
          <path
            d="M 7.8 16.6 L 10.6 14.2 M 8.8 19.2 L 12.8 15.6"
            stroke="#38BDF8"
            strokeOpacity="0.85"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M 22.2 16.6 L 25 14.2 M 23.2 19.2 L 27.2 15.6"
            stroke="#38BDF8"
            strokeOpacity="0.85"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

/** The Disastrous Life of Saiki K. — Signature Green-Tinted Psychic Glasses */
export function SaikiKGlassesIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <path
        d="M 3.2 15 L 5.6 16 M 32.8 15 L 30.4 16"
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="4.8"
        y="14"
        width="11.2"
        height="7.6"
        rx="2.1"
        fill={muted ? 'currentColor' : '#4ADE80'}
        fillOpacity={muted ? 0.28 : 0.88}
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.55"
      />
      <rect
        x="20"
        y="14"
        width="11.2"
        height="7.6"
        rx="2.1"
        fill={muted ? 'currentColor' : '#4ADE80'}
        fillOpacity={muted ? 0.28 : 0.88}
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.55"
      />
      <path
        d="M 16 17 H 20"
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {!muted && (
        <>
          <path d="M 7.2 19.2 L 11 15.4 M 22.4 19.2 L 26.2 15.4" stroke="#DCFCE7" strokeWidth="1.35" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** The Disastrous Life of Saiki K. — Pink Psychic Limiter Hairpins */
export function SaikiKLimitersIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Left Pin */}
      <g transform="rotate(-14 11 18)">
        <rect x="9.2" y="18.5" width="4.5" height="9" rx="1.2" fill={muted ? 'currentColor' : '#BAE6FD'} stroke={muted ? 'currentColor' : '#0284C7'} strokeWidth="1.15" />
        <line x1="11.5" y1="18.5" x2="11.5" y2="11.5" stroke={muted ? 'currentColor' : '#94A3B8'} strokeWidth="1.5" />
        <circle cx="11.5" cy="9.5" r="4.2" fill={muted ? 'currentColor' : '#EC4899'} fillOpacity={muted ? 0.35 : 1} stroke={muted ? 'currentColor' : '#831843'} strokeWidth="1.15" />
        {!muted && <circle cx="10" cy="8.1" r="1.2" fill="#FBCFE8" />}
      </g>
      {/* Right Pin */}
      <g transform="rotate(14 25 18)">
        <rect x="22.3" y="18.5" width="4.5" height="9" rx="1.2" fill={muted ? 'currentColor' : '#BAE6FD'} stroke={muted ? 'currentColor' : '#0284C7'} strokeWidth="1.15" />
        <line x1="24.5" y1="18.5" x2="24.5" y2="11.5" stroke={muted ? 'currentColor' : '#94A3B8'} strokeWidth="1.5" />
        <circle cx="24.5" cy="9.5" r="4.2" fill={muted ? 'currentColor' : '#EC4899'} fillOpacity={muted ? 0.35 : 1} stroke={muted ? 'currentColor' : '#831843'} strokeWidth="1.15" />
        {!muted && <circle cx="23" cy="8.1" r="1.2" fill="#FBCFE8" />}
      </g>
    </svg>
  );
}

/** The Disastrous Life of Saiki K. — Signature Coffee Jelly Dessert Goblet */
export function SaikiKCoffeeJellyIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Footed Sundae Cup */}
      <path d="M 18 23.5 V 30 M 13 30.5 H 23" stroke={muted ? 'currentColor' : '#64748B'} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 9 16 C 9.6 22 13 24 18 24 C 23 24 26.4 22 27 16 Z" fill={muted ? 'currentColor' : '#E0F2FE'} fillOpacity={muted ? 0.2 : 0.7} stroke={muted ? 'currentColor' : '#64748B'} strokeWidth="1.25" />
      {/* Glossy Espresso Coffee Jelly Mound */}
      <path d="M 11 16 L 12.6 9.5 C 13 8.2 23 8.2 23.4 9.5 L 25 16 Z" fill={muted ? 'currentColor' : '#4A2511'} fillOpacity={muted ? 0.45 : 1} stroke={muted ? 'currentColor' : '#231710'} strokeWidth="1.2" strokeLinejoin="round" />
      {/* Whipped Cream Swirl & Cherry/Syrup Highlight */}
      {!muted && (
        <>
          <path d="M 13.5 9.2 C 13.5 6.8 16 5.5 18 5.5 C 20 5.5 22.5 6.8 22.5 9.2 Z" fill="#FFFDF9" stroke="#C7B39B" strokeWidth="1" />
          <path d="M 13.6 12.8 L 14.3 10.6" stroke="#A8794B" strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** JoJo's Bizarre Adventure — Joestar 5-Pointed Star Birthmark & Menacing Marks */
export function JoestarBirthmarkIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Iconic 5-Pointed Joestar Birthmark Star */}
      <polygon
        points="18,6.5 21.1,13.6 28.8,14.3 22.9,19.4 24.7,27 18,22.9 11.3,27 13.1,19.4 7.2,14.3 14.9,13.6"
        fill={muted ? 'currentColor' : '#BE185D'}
        fillOpacity={muted ? 0.35 : 0.92}
        stroke={muted ? 'currentColor' : '#500724'}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {!muted && (
        <>
          {/* Stylized Menacing Katakana ("Go") Accents */}
          <path d="M 27.5 6 H 31.5 V 9.8 H 27.5 M 32.5 4.6 V 6 M 34 4.6 V 6" stroke="#7E22CE" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 4 25.5 H 7.5 V 29 H 4 M 8.5 24.2 V 25.4" stroke="#7E22CE" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/** JoJo's Bizarre Adventure — Canonical Part 5 Stand Arrow (Heart Cutout, Filigree, Dual Torus Rings, Splintered Wood Shaft) */
export function StandArrowIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `stand-arrow-gold-${uid}`;
  const bevelGradId = `stand-arrow-bevel-${uid}`;
  const woodGradId = `stand-arrow-wood-${uid}`;
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="35%" stopColor="#FACC15" />
          <stop offset="70%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <linearGradient id={bevelGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={woodGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="45%" stopColor="#542B10" />
          <stop offset="100%" stopColor="#2E1508" />
        </linearGradient>
      </defs>
      <g transform="translate(24, 24) rotate(-38) scale(0.64) translate(-38, -16)">
        {/* Splintered Hardwood Shaft */}
        <path
          d="M 42 13 H 70 L 73 15 L 68 16.5 L 75 18 L 71 19.5 H 42 Z"
          fill={muted ? 'currentColor' : `url(#${woodGradId})`}
          stroke={muted ? 'currentColor' : '#271206'}
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        {/* Gold Shaft Ferrule Band */}
        <rect
          x="41.5"
          y="12.6"
          width="2.5"
          height="7.2"
          rx="0.5"
          fill={muted ? 'currentColor' : '#D97706'}
          stroke={muted ? 'currentColor' : '#78350F'}
          strokeWidth="0.6"
        />
        {/* Large Golden Torus Ring */}
        <ellipse
          cx="40.5"
          cy="16.2"
          rx="1.6"
          ry="4.8"
          fill={muted ? 'currentColor' : `url(#${goldGradId})`}
          stroke={muted ? 'currentColor' : '#78350F'}
          strokeWidth="0.75"
        />
        {/* Golden Neck Collar */}
        <rect
          x="33.8"
          y="13.6"
          width="6.8"
          height="5.2"
          fill={muted ? 'currentColor' : '#FEF08A'}
          stroke={muted ? 'currentColor' : '#92400E'}
          strokeWidth="0.6"
        />
        {/* Small Golden Torus Ring */}
        <ellipse
          cx="33.5"
          cy="16.2"
          rx="1.2"
          ry="3.6"
          fill={muted ? 'currentColor' : `url(#${goldGradId})`}
          stroke={muted ? 'currentColor' : '#78350F'}
          strokeWidth="0.75"
        />
        {/* Fluted Pyramidal Transition Socket */}
        <path
          d="M 27 12.4 L 32.5 13.6 V 18.8 L 27 20 Z"
          fill={muted ? 'currentColor' : `url(#${goldGradId})`}
          stroke={muted ? 'currentColor' : '#78350F'}
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        <line x1="27" y1="16.2" x2="32.5" y2="16.2" stroke={muted ? 'currentColor' : '#78350F'} strokeWidth="0.7" />

        {/* Outer Dark Gold Beveled Blade Edge */}
        <path
          d="M 4 16.2 L 29 2 C 26 6 23 8 20 10 L 22 7 L 17 11.5 L 6 16.2 L 17 20.9 L 22 25.4 L 20 22.4 C 23 24.4 26 26.4 29 30.4 Z"
          fill={muted ? 'currentColor' : `url(#${bevelGradId})`}
          stroke={muted ? 'currentColor' : '#451A03'}
          strokeWidth="0.75"
          strokeLinejoin="round"
        />

        {/* Main Golden Arrowhead Body with Recurved Barbs */}
        <path
          d="M 5 16.2 L 28 3.5 C 25.5 8 22 9.5 18 10 C 23.5 10.5 27 13.2 27 16.2 C 27 19.2 23.5 21.9 18 22.4 C 22 22.9 25.5 24.4 28 28.9 Z"
          fill={muted ? 'currentColor' : `url(#${goldGradId})`}
          stroke={muted ? 'currentColor' : '#78350F'}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Canonical Heart Cutout Near Tip */}
        <path
          d="M 8.2 16.2 C 9.5 14.8 11.8 13.8 13.6 14.6 C 14.8 15.1 15 16.2 14.2 16.2 C 15 16.2 14.8 17.3 13.6 17.8 C 11.8 18.6 9.5 17.6 8.2 16.2 Z"
          fill={muted ? '#1E293B' : '#180E07'}
          stroke={muted ? 'currentColor' : '#451A03'}
          strokeWidth="0.75"
          strokeLinejoin="round"
        />

        {/* Center Split Seam Line & Pierced Eyelet Rivet */}
        <line x1="14.2" y1="16.2" x2="27" y2="16.2" stroke={muted ? 'currentColor' : '#451A03'} strokeWidth="0.85" />
        <circle cx="17.6" cy="16.2" r="1.1" fill={muted ? '#1E293B' : '#180E07'} stroke={muted ? 'currentColor' : '#451A03'} strokeWidth="0.6" />

        {/* Intricate Filigree Vine Scrollwork Engravings on Gold Wings */}
        {!muted && (
          <g stroke="#92400E" strokeWidth="0.65" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.85">
            {/* Upper Wing Vine */}
            <path d="M 16 13.5 C 18 11.5 20.5 11 23 12 C 21.5 13 19 12.8 17.5 14" />
            <path d="M 19 11.5 C 20.5 9.5 23 8.5 24.5 9" />
            {/* Lower Wing Vine */}
            <path d="M 16 18.9 C 18 20.9 20.5 21.4 23 20.4 C 21.5 19.4 19 19.6 17.5 18.4" />
            <path d="M 19 20.9 C 20.5 22.9 23 23.9 24.5 23.4" />
          </g>
        )}
      </g>
    </svg>
  );
}

/** One Piece — Sanji Chef Swirl Eyebrow & Black Leg Flame Motif */
export function SanjiChefIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Black Shoe & Orange Flame */}
      <path d="M 10 28 C 12 24 18 22 24 24 C 28 25.5 30 29 28 32 C 24 33 14 33 10 28 Z" fill={muted ? 'currentColor' : '#18181B'} stroke={muted ? 'currentColor' : '#09090B'} strokeWidth="1.2" />
      <path d="M 18 23 C 21 17 19 11 26 6 C 23 12 25 17 21 21 Z" fill={muted ? 'currentColor' : '#F97316'} stroke={muted ? 'currentColor' : '#C2410C'} strokeWidth="1.1" strokeLinejoin="round" />
      {/* Sanji Spiral Eyebrow */}
      <path
        d="M 13 14 C 15 11 19 11 20 14 C 21 17 16 19 14 16 C 13 14.5 14.5 13.5 15.5 14"
        stroke={muted ? 'currentColor' : '#F4B400'}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Attack on Titan — Wings of Freedom (Survey Corps) Clean Emblem */
export function AotWingsIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Shield Outline */}
      <path
        d="M 18 4 L 30 7.5 V 19 C 30 26 24 31.5 18 34 C 12 31.5 6 26 6 19 V 7.5 Z"
        fill={muted ? 'currentColor' : '#94A3B8'}
        fillOpacity={muted ? 0.2 : 0.85}
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M 18 4 V 34 M 6 17.5 H 30" stroke={muted ? 'currentColor' : '#1E293B'} strokeWidth="1.2" />
      {/* Left Blue Wing Feather Cluster */}
      <path d="M 17 9 C 13 12 8 16 7 21 C 11 20 14 17 17 13 Z" fill={muted ? 'currentColor' : '#1E3A8A'} stroke={muted ? 'currentColor' : '#0F172A'} strokeWidth="1.1" />
      {/* Right White Wing Feather Cluster */}
      <path d="M 19 9 C 23 12 28 16 29 21 C 25 20 22 17 19 13 Z" fill={muted ? 'currentColor' : '#FFFFFF'} stroke={muted ? 'currentColor' : '#1E293B'} strokeWidth="1.1" />
    </svg>
  );
}

/** JoJo's Bizarre Adventure — Jotaro Cap Golden Palm & Anchor Medallion */
export function JotaroBadgeIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <circle
        cx="18"
        cy="18"
        r="13.5"
        fill={muted ? 'currentColor' : '#18181B'}
        fillOpacity={muted ? 0.25 : 1}
        stroke={muted ? 'currentColor' : '#D99B00'}
        strokeWidth="2"
      />
      <circle cx="18" cy="18" r="10.4" fill="none" stroke={muted ? 'currentColor' : '#FFE27A'} strokeWidth="0.9" strokeOpacity="0.65" />
      <path
        d="M 15.2 25.5 V 17.5 C 14.2 17.2 13.5 16.2 13.5 14.6 V 11.4 C 13.5 10.6 14.5 10.6 14.5 11.4 V 14.5 H 15.6 V 9.4 C 15.6 8.6 16.7 8.6 16.7 9.4 V 14.2 H 17.9 V 8.8 C 17.9 8 19 8 19 8.8 V 14.2 H 20.2 V 9.8 C 20.2 9 21.3 9 21.3 9.8 V 15.4 L 22.8 14 C 23.4 13.4 24.3 14.2 23.7 15 L 20.8 19.6 V 25.5 Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        stroke={muted ? 'currentColor' : '#78350F'}
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
    </svg>
  );
}
