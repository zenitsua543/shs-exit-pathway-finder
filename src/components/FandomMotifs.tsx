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

/** Genshin Impact — Vector Metallic Mora Coin (Bevel Rim, 6-Pointed Star & Woven Triquetra Knot) */
export function MoraTriquetraIcon({
  muted = false,
  className = 'h-7 w-7',
  style,
}: MotifProps) {
  const uid = useId().replace(/:/g, '');
  const rimGradId = `mora-rim-${uid}`;
  const dishGradId = `mora-dish-${uid}`;
  const knotGradId = `mora-knot-${uid}`;
  const clipDishId = `mora-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{
        opacity: muted ? 0.5 : 1,
        ...style,
      }}
      className={`select-none shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={rimGradId} x1="12%" y1="10%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#FFFDE7" />
          <stop offset="28%" stopColor="#F4B400" />
          <stop offset="65%" stopColor="#D99B00" />
          <stop offset="100%" stopColor="#9A6008" />
        </linearGradient>
        <radialGradient id={dishGradId} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="52%" stopColor="#E0A106" />
          <stop offset="100%" stopColor="#854D0E" />
        </radialGradient>
        <linearGradient id={knotGradId} x1="18%" y1="12%" x2="84%" y2="88%">
          <stop offset="0%" stopColor="#FFF7B2" />
          <stop offset="42%" stopColor="#F4B400" />
          <stop offset="100%" stopColor="#B47209" />
        </linearGradient>
        <clipPath id={clipDishId}>
          <circle cx="18" cy="18" r="13.2" />
        </clipPath>
      </defs>

      <g transform="translate(18 18) scale(0.76) translate(-18 -18)">
      {/* Outer Metallic Coin Rim */}
      <circle
        cx="18"
        cy="18"
        r="16.4"
        fill={muted ? 'currentColor' : `url(#${rimGradId})`}
        fillOpacity={muted ? 0.18 : 1}
        stroke={muted ? 'currentColor' : '#6B3E07'}
        strokeWidth="1.15"
      />
      {/* Rim Specular Glints (Top-Left & Bottom-Right like Mora coin) */}
      {!muted && (
        <>
          <path
            d="M 4.4 13.6 A 14.5 14.5 0 0 1 13.6 4.4"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M 22.8 31.4 A 14.5 14.5 0 0 0 28.6 26.8"
            stroke="#FFFBEB"
            strokeOpacity="0.72"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Recessed Inner Coin Dish */}
      <circle
        cx="18"
        cy="18"
        r="13.2"
        fill={muted ? 'currentColor' : `url(#${dishGradId})`}
        fillOpacity={muted ? 0.12 : 1}
        stroke={muted ? 'currentColor' : '#784606'}
        strokeWidth="0.95"
      />

      {/* Embossed 6-Pointed Star Behind the Triquetra */}
      <g clipPath={`url(#${clipDishId})`}>
        <polygon
          points="18,6.2 28.2,23.8 7.8,23.8"
          fill={muted ? 'none' : `url(#${knotGradId})`}
          stroke={muted ? 'currentColor' : '#784606'}
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <polygon
          points="18,29.8 7.8,12.2 28.2,12.2"
          fill={muted ? 'none' : `url(#${knotGradId})`}
          stroke={muted ? 'currentColor' : '#784606'}
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        {/* Subtle inner bevel highlight on the star */}
        {!muted && (
          <polygon
            points="18,27.8 9.6,13.2 26.4,13.2"
            fill="none"
            stroke="#FFF6D6"
            strokeOpacity="0.55"
            strokeWidth="0.65"
            strokeLinejoin="round"
          />
        )}
      </g>

      {/* Interlocking 3-Loop Woven Triquetra (Even-Odd Rings + Over/Under Crossings) */}
      <g>
        {[0, 120, 240].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 18 18.4)`}>
            <path
              fillRule="evenodd"
              d="M 18 3.6 C 23.6 7.5 23.8 14.8 18 18.8 C 12.2 14.8 12.4 7.5 18 3.6 Z M 18 6.9 C 15.1 9.5 15 13.7 18 16.2 C 21 13.7 20.9 9.5 18 6.9 Z"
              fill={muted ? 'currentColor' : `url(#${knotGradId})`}
              fillOpacity={muted ? 0.35 : 1}
              stroke={muted ? 'currentColor' : '#6B3E07'}
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* Overpass Bands (120° symmetric weave: each ring's right arc passes OVER the adjacent ring's left arc) */}
        {[0, 120, 240].map((deg) => (
          <g key={`over-${deg}`} transform={`rotate(${deg} 18 18.4)`}>
            {/* Dark bronze seam under-border separating the overpass */}
            <path
              d="M 21.8 12.6 C 21.4 15 20.2 17.1 18 18.8"
              stroke={muted ? 'currentColor' : '#6B3E07'}
              strokeWidth="4.2"
              strokeLinecap="butt"
            />
            {/* Raised metallic gold overpass ribbon */}
            <path
              d="M 22.1 12.1 C 21.6 14.8 20.3 17.1 17.6 19.1"
              stroke={muted ? 'currentColor' : `url(#${knotGradId})`}
              strokeWidth="2.55"
              strokeLinecap="butt"
            />
            {/* Crisp specular ridge along outer edge of overpass */}
            {!muted && (
              <path
                d="M 22.4 12.3 C 21.9 14.7 20.7 16.8 18.4 18.5"
                stroke="#FFFDE7"
                strokeOpacity="0.65"
                strokeWidth="0.55"
                strokeLinecap="round"
              />
            )}
          </g>
        ))}
      </g>
      </g>
    </svg>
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
  const shieldBg = muted ? 'currentColor' : '#FFFFFF';
  const shieldQuad = muted ? 'currentColor' : '#C4C7CE';
  const shieldTrim = muted ? 'currentColor' : '#52525B';
  const blueWing = muted ? 'currentColor' : '#00428A';
  const whiteWing = muted ? 'currentColor' : '#FFFFFF';
  const featherInk = muted ? 'currentColor' : '#111827';

  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Flat-Top Heraldic White Shield Frame & Thin Dark-Gray Perimeter */}
      <path
        d="M 5.4 4.8 H 30.6 V 27.3 L 18 33.1 L 5.4 27.3 Z"
        fill={shieldBg}
        fillOpacity={muted ? 0.14 : 1}
        stroke={shieldTrim}
        strokeWidth="0.65"
        strokeLinejoin="round"
      />

      {/* 4 Cool-Gray Inner Quadrants Separated by White Crossbars */}
      {!muted && (
        <g fill={shieldQuad} stroke={shieldTrim} strokeWidth="0.38" strokeLinejoin="round">
          <rect x="6.4" y="5.8" width="10.9" height="9.2" />
          <rect x="18.7" y="5.8" width="10.9" height="9.2" />
          <path d="M 6.4 16.5 H 17.3 V 31.1 L 6.4 26.2 Z" />
          <path d="M 18.7 16.5 H 29.6 V 26.2 L 18.7 31.1 Z" />
        </g>
      )}

      {/* LEFT WING: Deep Cobalt Blue Segmented Feathers (Behind White Wing) */}
      <g
        fill={blueWing}
        fillOpacity={muted ? 0.42 : 1}
        stroke={featherInk}
        strokeWidth="0.52"
        strokeLinejoin="round"
      >
        {/* Bottom-Right Diagonal Crossing Blue Tail Tip */}
        <path d="M 20.8 29.5 L 22.9 29.4 L 26.3 32.5 Z" />

        {/* Outer Primary Blue Feathers */}
        <path d="M 7.8 2.9 C 9.4 3.9 11.4 5.4 13.0 7.1 L 12.6 8.3 C 10.6 6.8 9.0 5.3 7.8 2.9 Z" />
        <path d="M 6.2 6.2 C 8.3 7.1 10.6 8.6 12.7 10.5 L 12.3 11.9 C 10.0 10.2 8.0 8.5 6.2 6.2 Z" />
        <path d="M 5.9 9.7 C 8.2 10.3 10.7 11.6 13.0 13.4 L 12.6 14.8 C 10.1 13.2 7.8 11.8 5.9 9.7 Z" />
        <path d="M 6.2 12.7 C 8.7 13.1 11.2 14.3 13.5 16.0 L 13.1 17.4 C 10.5 15.9 8.1 14.6 6.2 12.7 Z" />
        <path d="M 6.3 16.3 C 8.8 16.4 11.4 17.4 13.8 18.9 L 13.4 20.3 C 10.8 19.0 8.3 17.9 6.3 16.3 Z" />
        <path d="M 6.9 19.4 C 9.3 19.5 11.8 20.3 14.0 21.6 L 13.6 22.9 C 11.2 21.8 8.9 20.9 6.9 19.4 Z" />
        <path d="M 7.7 22.4 C 9.9 22.3 12.1 23.0 14.1 24.1 L 13.7 25.2 C 11.5 24.5 9.5 23.7 7.7 22.4 Z" />
        <path d="M 8.8 25.0 C 10.7 24.9 12.5 25.4 14.2 26.3 L 13.7 27.3 C 12.0 26.8 10.2 26.1 8.8 25.0 Z" />
        <path d="M 10.3 27.4 C 11.7 27.2 13.1 27.5 14.2 28.2 L 13.4 29.4 C 12.2 29.0 11.2 28.4 10.3 27.4 Z" />

        {/* Inner Secondary Blue Feathers */}
        <path d="M 13.4 7.3 C 15.2 8.7 16.8 10.2 18.1 11.6 L 16.2 13.3 C 14.9 11.6 13.8 9.9 13.0 8.5 Z" />
        <path d="M 13.1 10.7 C 14.5 11.8 15.6 13.0 16.2 13.8 L 15.2 15.3 C 14.3 14.0 13.4 12.9 12.7 12.1 Z" />
        <path d="M 13.4 13.6 C 14.4 14.5 15.0 15.3 15.5 16.0 L 15.0 17.5 C 14.2 16.4 13.6 15.6 13.0 15.0 Z" />
        <path d="M 13.8 16.3 C 14.5 17.1 14.9 17.8 15.3 18.5 L 14.9 20.0 C 14.3 19.1 13.9 18.3 13.4 17.6 Z" />
        <path d="M 14.1 19.1 C 14.6 19.9 14.9 20.6 15.2 21.2 L 14.8 22.7 C 14.3 21.9 14.0 21.1 13.7 20.4 Z" />
        <path d="M 14.2 21.8 C 14.6 22.5 14.8 23.1 15.0 23.7 L 14.6 25.1 C 14.2 24.4 14.0 23.7 13.8 23.0 Z" />
        <path d="M 14.3 24.4 C 14.6 25.0 14.8 25.6 14.9 26.2 L 14.3 27.6 C 14.0 26.8 13.9 26.1 13.8 25.3 Z" />
      </g>

      {/* RIGHT WING: Crisp Pure White Segmented Feathers (Overlapping Left Wing Base) */}
      <g
        fill={whiteWing}
        fillOpacity={muted ? 0.92 : 1}
        stroke={featherInk}
        strokeWidth="0.52"
        strokeLinejoin="round"
      >
        {/* Outer Primary White Feathers */}
        <path d="M 28.5 3.1 C 26.7 4.4 24.8 6.1 23.3 8.0 L 23.6 9.5 C 25.4 7.8 27.1 6.0 28.5 3.1 Z" />
        <path d="M 30.1 6.4 C 27.9 7.6 25.7 9.3 23.8 11.3 L 24.1 12.7 C 26.3 11.0 28.3 9.1 30.1 6.4 Z" />
        <path d="M 30.5 9.8 C 28.2 10.6 25.7 12.2 23.6 14.1 L 23.9 15.6 C 26.3 13.8 28.6 12.1 30.5 9.8 Z" />
        <path d="M 30.1 12.8 C 27.7 13.4 25.2 14.8 23.0 16.7 L 23.3 18.1 C 25.8 16.5 28.2 15.0 30.1 12.8 Z" />
        <path d="M 30.0 16.5 C 27.5 16.8 24.9 17.9 22.6 19.6 L 22.9 21.0 C 25.5 19.6 27.9 18.3 30.0 16.5 Z" />
        <path d="M 29.4 19.6 C 27.0 19.8 24.5 20.8 22.2 22.2 L 22.5 23.5 C 24.9 22.4 27.4 21.2 29.4 19.6 Z" />
        <path d="M 28.6 22.6 C 26.3 22.6 23.9 23.4 21.7 24.6 L 22.0 25.8 C 24.3 25.0 26.7 24.0 28.6 22.6 Z" />
        <path d="M 27.4 25.2 C 25.3 25.2 23.2 25.8 21.2 26.7 L 21.5 27.8 C 23.6 27.2 25.7 26.4 27.4 25.2 Z" />
        <path d="M 25.9 27.5 C 24.1 27.5 22.3 27.9 20.6 28.6 L 20.9 29.5 C 22.8 29.2 24.4 28.6 25.9 27.5 Z" />

        {/* Middle Secondary White Feather Column */}
        <path d="M 23.0 8.3 C 21.4 9.7 19.8 11.2 18.6 12.6 L 18.9 14.3 C 20.4 12.7 21.9 11.1 23.3 9.7 Z" />
        <path d="M 23.5 11.6 C 21.8 13.0 20.1 14.4 18.8 15.8 L 19.1 17.4 C 20.6 15.8 22.2 14.3 23.8 13.0 Z" />
        <path d="M 23.3 14.4 C 21.6 15.7 19.9 17.0 18.5 18.3 L 18.8 19.8 C 20.4 18.3 22.0 16.9 23.6 15.8 Z" />
        <path d="M 22.7 17.0 C 21.0 18.1 19.4 19.3 18.1 20.5 L 18.4 21.9 C 20.0 20.6 21.5 19.4 23.0 18.3 Z" />
        <path d="M 22.3 19.8 C 20.6 20.8 19.1 21.8 17.8 22.9 L 18.1 24.2 C 19.7 23.1 21.2 22.0 22.6 21.2 Z" />
        <path d="M 21.9 22.4 C 20.3 23.2 18.8 24.1 17.5 25.0 L 17.8 26.2 C 19.3 25.3 20.8 24.4 22.2 23.7 Z" />
        <path d="M 21.4 24.8 C 19.9 25.4 18.5 26.1 17.3 26.9 L 17.5 27.9 C 19.0 27.2 20.3 26.6 21.7 26.0 Z" />
        <path d="M 20.9 26.9 C 19.5 27.3 18.3 27.8 17.1 28.4 L 17.3 29.4 C 18.7 29.0 19.9 28.5 21.2 28.0 Z" />

        {/* Inner Spine White Feathers & Signature Crossing Tail Point */}
        <path d="M 18.3 12.9 C 17.1 14.1 16.1 15.3 15.4 16.4 L 15.5 18.2 C 16.4 17.1 17.4 15.9 18.6 14.6 Z" />
        <path d="M 18.4 16.1 C 17.2 17.2 16.1 18.3 15.3 19.3 L 15.2 20.9 C 16.2 19.8 17.3 18.8 18.6 17.6 Z" />
        <path d="M 18.1 18.6 C 16.9 19.6 15.8 20.6 15.0 21.6 L 14.9 23.1 C 15.9 22.1 17.0 21.1 18.2 20.0 Z" />
        <path d="M 17.7 20.8 C 16.5 21.7 15.5 22.7 14.7 23.6 L 14.5 25.0 C 15.5 24.1 16.7 23.1 17.9 22.1 Z" />
        <path d="M 17.4 23.1 C 16.2 23.9 15.2 24.7 14.4 25.5 L 14.1 26.8 C 15.2 26.0 16.3 25.2 17.6 24.4 Z" />
        <path d="M 17.1 25.2 C 15.9 25.8 14.9 26.5 14.0 27.2 L 13.6 28.4 C 14.8 27.8 16.0 27.1 17.3 26.4 Z" />
        <path d="M 16.8 27.0 C 15.6 27.5 14.5 28.0 13.5 28.6 L 12.9 29.7 C 14.3 29.3 15.6 28.7 17.0 28.1 Z" />
        <path d="M 16.9 28.5 C 15.1 28.9 13.6 29.4 12.6 30.1 L 9.8 32.8 L 14.8 30.2 C 15.9 29.7 16.8 29.5 20.4 29.5 L 20.3 28.6 C 18.9 28.7 17.8 28.6 16.9 28.5 Z" />
      </g>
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
  const uid = useId().replace(/:/g, '');
  const orbId = `saiki-lim-${uid}`;
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={orbId} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="45%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#9D174D" />
        </radialGradient>
      </defs>
      {/* Left Limiter Pin */}
      <g transform="rotate(-14 11 19)">
        <rect x="8.8" y="18.2" width="5.2" height="10.2" rx="1.6" fill={muted ? 'currentColor' : '#BAE6FD'} stroke={muted ? 'currentColor' : '#0369A1'} strokeWidth="1.15" />
        <line x1="11.4" y1="18.2" x2="11.4" y2="11.8" stroke={muted ? 'currentColor' : '#64748B'} strokeWidth="1.6" />
        <circle cx="11.4" cy="9.2" r="4.4" fill={muted ? 'currentColor' : `url(#${orbId})`} fillOpacity={muted ? 0.35 : 1} stroke={muted ? 'currentColor' : '#831843'} strokeWidth="1.15" />
        {!muted && <circle cx="9.8" cy="7.7" r="1.2" fill="#FFF1F2" />}
      </g>
      {/* Right Limiter Pin */}
      <g transform="rotate(14 25 19)">
        <rect x="22" y="18.2" width="5.2" height="10.2" rx="1.6" fill={muted ? 'currentColor' : '#BAE6FD'} stroke={muted ? 'currentColor' : '#0369A1'} strokeWidth="1.15" />
        <line x1="24.6" y1="18.2" x2="24.6" y2="11.8" stroke={muted ? 'currentColor' : '#64748B'} strokeWidth="1.6" />
        <circle cx="24.6" cy="9.2" r="4.4" fill={muted ? 'currentColor' : `url(#${orbId})`} fillOpacity={muted ? 0.35 : 1} stroke={muted ? 'currentColor' : '#831843'} strokeWidth="1.15" />
        {!muted && <circle cx="23" cy="7.7" r="1.2" fill="#FFF1F2" />}
      </g>
    </svg>
  );
}

/** The Disastrous Life of Saiki K. — Signature Coffee Jelly Dessert Goblet */
export function SaikiKCoffeeJellyIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Silver Dessert Spoon Tucked on Rim */}
      {!muted && (
        <path
          d="M 22.8 14.5 L 28.4 6.4"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {/* Footed Glass Sundae Dish */}
      <path d="M 18 24 V 30 M 12.8 30.8 H 23.2" stroke={muted ? 'currentColor' : '#475569'} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 8.6 16.5 C 9.2 22.4 13 24.4 18 24.4 C 23 24.4 26.8 22.4 27.4 16.5 Z" fill={muted ? 'currentColor' : '#E0F2FE'} fillOpacity={muted ? 0.2 : 0.72} stroke={muted ? 'currentColor' : '#475569'} strokeWidth="1.25" />
      {/* Glossy Dark Espresso Coffee Jelly Mound */}
      <path d="M 11.2 16.5 L 12.8 10 C 13.2 8.7 22.8 8.7 23.2 10 L 24.8 16.5 Z" fill={muted ? 'currentColor' : '#3E1E0D'} fillOpacity={muted ? 0.45 : 1} stroke={muted ? 'currentColor' : '#1E0D05'} strokeWidth="1.2" strokeLinejoin="round" />
      {/* Whipped Cream Swirl + Cherry + Caramel Sheen */}
      {!muted && (
        <>
          <path d="M 13.5 9.8 C 13.4 7.4 15.8 6.2 18 6.2 C 20.2 6.2 22.6 7.4 22.5 9.8 Z" fill="#FFFDF9" stroke="#C7B39B" strokeWidth="1" />
          <circle cx="18" cy="5.8" r="1.45" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.7" />
          <path d="M 13.8 13.5 L 14.5 11.1" stroke="#A8794B" strokeWidth="1.15" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** JoJo's Bizarre Adventure — Joestar 5-Pointed Star Birthmark & Menacing Marks */
export function JoestarBirthmarkIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <polygon
        points="18,6.5 21.1,13.6 28.8,14.3 22.9,19.4 24.7,27 18,22.9 11.3,27 13.1,19.4 7.2,14.3 14.9,13.6"
        fill={muted ? 'currentColor' : '#BE185D'}
        fillOpacity={muted ? 0.35 : 0.94}
        stroke={muted ? 'currentColor' : '#500724'}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {!muted && (
        <>
          <polygon
            points="18,9.8 19.9,14.2 24.6,14.7 21,17.9 22.1,22.5 18,20 13.9,22.5 15,17.9 11.4,14.7 16.1,14.2"
            fill="#F472B6"
            fillOpacity="0.28"
          />
          <path d="M 27.5 6 H 31.5 V 9.8 H 27.5 M 32.5 4.6 V 6 M 34 4.6 V 6" stroke="#7E22CE" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 4 25.5 H 7.5 V 29 H 4 M 8.5 24.2 V 25.4" stroke="#7E22CE" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/** JoJo's Bizarre Adventure: Vento Aureo — Faithful Part 5 Stand Arrow (V-Slit Club Cutout, Eyelet Rivet, Embossed Filigree, Double Torus Ring & Splintered Wood Shaft) */
export function StandArrowIcon({ muted = false, ...props }: SvgMotifProps) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `stand-arrow-gold-${uid}`;
  const bevelTopId = `stand-arrow-bevel-top-${uid}`;
  const bevelBotId = `stand-arrow-bevel-bot-${uid}`;
  const collarGradId = `stand-arrow-collar-${uid}`;
  const woodGradId = `stand-arrow-wood-${uid}`;

  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6C65A" />
          <stop offset="46%" stopColor="#D6AD42" />
          <stop offset="54%" stopColor="#BC912E" />
          <stop offset="100%" stopColor="#9C7521" />
        </linearGradient>
        <linearGradient id={bevelTopId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C99E30" />
          <stop offset="100%" stopColor="#946D1B" />
        </linearGradient>
        <linearGradient id={bevelBotId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A67D20" />
          <stop offset="100%" stopColor="#724F10" />
        </linearGradient>
        <linearGradient id={collarGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C29C3B" />
          <stop offset="35%" stopColor="#FFF0A8" />
          <stop offset="68%" stopColor="#D5AF4A" />
          <stop offset="100%" stopColor="#7A5616" />
        </linearGradient>
        <linearGradient id={woodGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5C3114" />
          <stop offset="36%" stopColor="#8A4F22" />
          <stop offset="72%" stopColor="#4F260D" />
          <stop offset="100%" stopColor="#261005" />
        </linearGradient>
      </defs>

      <g transform="translate(24, 24) rotate(-38) scale(0.57) translate(-41, -18)">
        {/* Straight Dark Hardwood Shaft with Angled Splintered Break */}
        <path
          d="M 48.2 14.3 L 73.5 14.8 L 76.2 17.8 L 72 17.8 L 77.8 20.6 L 48.2 21.4 Z"
          fill={muted ? 'currentColor' : `url(#${woodGradId})`}
          fillOpacity={muted ? 0.5 : 1}
          stroke={muted ? 'currentColor' : '#1F0D04'}
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        {/* Dark Ferrule Band at Collar-to-Wood Join */}
        <rect
          x="48.2"
          y="14.2"
          width="2.1"
          height="7.3"
          fill={muted ? 'currentColor' : '#3C1D0B'}
          stroke={muted ? 'currentColor' : '#1F0D04'}
          strokeWidth="0.65"
        />

        {/* Double Gold Torus Rings (Left medium + Right taller) */}
        <ellipse
          cx="45.6"
          cy="17.8"
          rx="1.55"
          ry="4.9"
          fill={muted ? 'currentColor' : `url(#${collarGradId})`}
          stroke={muted ? 'currentColor' : '#4A2B09'}
          strokeWidth="0.85"
        />
        <ellipse
          cx="47.4"
          cy="17.8"
          rx="1.65"
          ry="5.5"
          fill={muted ? 'currentColor' : `url(#${collarGradId})`}
          stroke={muted ? 'currentColor' : '#4A2B09'}
          strokeWidth="0.85"
        />

        {/* Smooth Tapered Gold Neck Collar */}
        <path
          d="M 37.6 14.8 L 44.4 14.2 V 21.4 L 37.6 20.8 Z"
          fill={muted ? 'currentColor' : `url(#${collarGradId})`}
          stroke={muted ? 'currentColor' : '#4A2B09'}
          strokeWidth="0.85"
          strokeLinejoin="round"
        />

        {/* First Small Gold Torus Ring */}
        <ellipse
          cx="36.6"
          cy="17.8"
          rx="1.45"
          ry="4.3"
          fill={muted ? 'currentColor' : `url(#${collarGradId})`}
          stroke={muted ? 'currentColor' : '#4A2B09'}
          strokeWidth="0.85"
        />

        {/* Faceted Pyramidal Socket Transition */}
        <path
          d="M 29.2 14.6 C 31.6 14.4 33.4 13.6 35.3 12.6 L 35.6 23 C 33.4 22 31.6 21.2 29.2 21 Z"
          fill={muted ? 'currentColor' : `url(#${collarGradId})`}
          stroke={muted ? 'currentColor' : '#4A2B09'}
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        <line
          x1="29.4"
          y1="17.8"
          x2="35.3"
          y2="17.8"
          stroke={muted ? 'currentColor' : '#6B4610'}
          strokeWidth="0.75"
        />

        {/* Outer Beveled Dark-Bronze Blade Rim (Top & Bottom Wing Halves) */}
        <path
          d="M 2.5 17.8 C 10.2 10.6 20.4 5.2 32.8 2.4 L 30.2 10.2 L 26.8 9.2 C 22 9.4 18.8 12.2 18.8 14.8 L 28.4 14.8 L 29.4 17.8 L 2.5 17.8 Z"
          fill={muted ? 'currentColor' : `url(#${bevelTopId})`}
          fillOpacity={muted ? 0.38 : 1}
          stroke={muted ? 'currentColor' : '#3E2207'}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M 2.5 17.8 C 10.2 25 20.4 30.4 32.8 33.2 L 30.2 25.4 L 26.8 26.4 C 22 26.2 18.8 23.4 18.8 20.8 L 28.4 20.8 L 29.4 17.8 L 2.5 17.8 Z"
          fill={muted ? 'currentColor' : `url(#${bevelBotId})`}
          fillOpacity={muted ? 0.38 : 1}
          stroke={muted ? 'currentColor' : '#3E2207'}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Inner Matte-Gold Recurved Wing Face (leaving wide faceted outer bevel) */}
        <path
          d="M 6.8 17.8 C 13.4 12.2 21.4 7.6 30.6 5.1 L 29.2 9.7 C 21.6 8.2 18 11.4 18 14.8 L 29.4 14.8 L 29.4 20.8 L 18 20.8 C 18 24.2 21.6 27.4 29.2 25.9 L 30.6 30.5 C 21.4 28 13.4 23.4 6.8 17.8 Z"
          fill={muted ? 'currentColor' : `url(#${goldGradId})`}
          fillOpacity={muted ? 0.65 : 1}
          stroke={muted ? 'currentColor' : '#57360B'}
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        {/* Chamfered Ridge Lines from Outer Wing Corners to Inner Barbs */}
        <path
          d="M 32.8 2.4 L 30.6 5.1 M 32.8 33.2 L 30.6 30.5 M 2.5 17.8 L 6.8 17.8"
          stroke={muted ? 'currentColor' : '#3E2207'}
          strokeWidth="0.75"
          strokeLinecap="round"
        />

        {/* Tip V-Slit + Canonical 3-Lobed Club/Spade Cutout */}
        <path
          d="M 5.4 17.8 L 11.8 16.5 C 12.1 14.2 14.9 13.4 16.4 15.1 C 17 15.8 16.9 16.9 15.8 17.8 C 16.9 18.7 17 19.8 16.4 20.5 C 14.9 22.2 12.1 21.4 11.8 19.1 Z"
          fill={muted ? '#0F172A' : '#180E07'}
          stroke={muted ? 'currentColor' : '#3E2207'}
          strokeWidth="0.8"
          strokeLinejoin="round"
        />

        {/* Central Midrib Seam & Pierced White-Rimmed Eyelet Rivet */}
        <line
          x1="15.8"
          y1="17.8"
          x2="29.4"
          y2="17.8"
          stroke={muted ? 'currentColor' : '#2E1804'}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle
          cx="20.4"
          cy="17.8"
          r="1.3"
          fill={muted ? 'currentColor' : '#FFFDF9'}
          stroke={muted ? 'currentColor' : '#3E2207'}
          strokeWidth="0.6"
        />
        <circle cx="20.4" cy="17.8" r="0.58" fill="#180E07" />

        {/* Embossed Dark-Gold Wing Filigree Scrollwork */}
        {!muted && (
          <g
            stroke="#6E490F"
            strokeWidth="0.95"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            {/* Upper Wing Filigree Vine */}
            <path d="M 16.5 15.6 C 17.8 12.8 20.4 11.4 23.6 10.2" />
            <path d="M 19.4 12.5 C 18.2 10.6 19.6 8.8 21.8 9.2" />
            <path d="M 22.8 10.5 C 24.4 8.5 26.8 7.8 29 8.4" />
            <path d="M 24.5 9.4 C 25.2 10.4 27 10.3 28.4 9.5" />
            {/* Lower Wing Filigree Vine */}
            <path d="M 16.5 20 C 17.8 22.8 20.4 24.2 23.6 25.4" />
            <path d="M 19.4 23.1 C 18.2 25 19.6 26.8 21.8 26.4" />
            <path d="M 22.8 25.1 C 24.4 27.1 26.8 27.8 29 27.2" />
            <path d="M 24.5 26.2 C 25.2 25.2 27 25.3 28.4 26.1" />
          </g>
        )}
      </g>
    </svg>
  );
}

/** One Piece — Vinsmoke Sanji's Golden Swirl Eyebrow & Diable Jambe Flame Kick */
export function SanjiChefIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Diable Jambe Rising Flame Aura */}
      {!muted && (
        <path
          d="M 18 22 C 20.2 16 19.2 10.6 25.5 5.4 C 24.6 10.6 27.6 14 25.2 19.2 C 28 16.8 29.8 14.2 30.2 11.5 C 32.5 16.8 29.4 23.6 23.2 25.2 Z"
          fill="#FB923C"
          stroke="#C2410C"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      )}
      {/* Sleek Black-Leg Dress Suit Trouser Cuff & Polished Shoe */}
      <path
        d="M 8.5 24.5 L 15.8 21.2 L 19 25.8 L 28.4 26.2 C 29.8 26.4 30.4 28.8 28.8 30.2 C 24.8 31.8 14.5 32.2 8.2 30 Z"
        fill={muted ? 'currentColor' : '#18181B'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#09090B'}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Crisp White Dress Shirt & Thin Black Tie */}
      {!muted && (
        <path
          d="M 15.6 21.5 L 17.4 24.8 L 19.2 22"
          stroke="#F8FAFC"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      )}
      {/* Iconic Golden Curled Swirl Eyebrow */}
      <path
        d="M 6.8 15.2 C 9.2 11 15.4 9.8 18.2 13 C 19.8 14.8 18.6 18.2 15.6 17.6 C 13.6 17.2 13.5 14.8 15 14.2 C 16 13.8 16.8 14.7 16.2 15.5"
        stroke={muted ? 'currentColor' : '#D99B00'}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Attack on Titan — Wings of Freedom (Survey Corps) Full Heraldic Emblem */
export function AotWingsIcon({ muted = false, ...props }: SvgMotifProps) {
  return <WingsOfFreedomIcon muted={muted} {...props} />;
}

/** JoJo's Bizarre Adventure — Jotaro Cap Golden Palm & Rim Medallion */
export function JotaroBadgeIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <circle
        cx="18"
        cy="18"
        r="13.8"
        fill={muted ? 'currentColor' : '#18181B'}
        fillOpacity={muted ? 0.25 : 1}
        stroke={muted ? 'currentColor' : '#D99B00'}
        strokeWidth="2.1"
      />
      <circle cx="18" cy="18" r="10.8" fill="none" stroke={muted ? 'currentColor' : '#FDE68A'} strokeWidth="0.95" strokeOpacity="0.72" />
      <path
        d="M 14.8 26 V 17.6 C 13.6 17.3 12.8 16.2 12.8 14.6 V 11.2 C 12.8 10.3 14 10.3 14 11.2 V 14.5 H 15.2 V 9.2 C 15.2 8.3 16.5 8.3 16.5 9.2 V 14.2 H 17.8 V 8.5 C 17.8 7.6 19.1 7.6 19.1 8.5 V 14.2 H 20.4 V 9.6 C 20.4 8.7 21.7 8.7 21.7 9.6 V 15.5 L 23.4 13.9 C 24 13.3 25 14.1 24.3 15 L 21.2 19.8 V 26 Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        stroke={muted ? 'currentColor' : '#78350F'}
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Dr. STONE — Senku's Bubbling Emerald Science Flask (E=mc²) */
export function DrStoneFlaskIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <path
        d="M 13.5 5 H 22.5 M 15.8 5 V 11.2 L 7.6 27.2 C 6.8 29.2 8.6 31.2 11.6 31.2 H 24.4 C 27.4 31.2 29.2 29.2 28.4 27.2 L 20.2 11.2 V 5"
        fill={muted ? 'currentColor' : '#F8FAFC'}
        fillOpacity={muted ? 0.2 : 1}
        stroke={muted ? 'currentColor' : '#0F172A'}
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M 9.2 25.2 C 12.2 23.6 23.8 23.6 26.8 25.2 C 27.8 28 25.2 29.6 18 29.6 C 10.8 29.6 8.2 28 9.2 25.2 Z"
        fill={muted ? 'currentColor' : '#22C55E'}
        fillOpacity={muted ? 0.35 : 0.92}
      />
      {!muted && (
        <>
          <circle cx="15" cy="26.8" r="1" fill="#DCFCE7" />
          <circle cx="20.6" cy="27.4" r="0.8" fill="#DCFCE7" />
          <circle cx="18" cy="22.4" r="0.9" fill="#4ADE80" />
        </>
      )}
      <text
        x="18"
        y="20"
        fill={muted ? 'currentColor' : '#0F172A'}
        fontSize="6.4"
        fontWeight="bold"
        fontFamily="monospace"
        textAnchor="middle"
      >
        E=mc²
      </text>
    </svg>
  );
}

/* ============================================================================
   BESPOKE DOMAIN-AUTHENTIC ICONS (Zero Forced or Repetitive Motifs)
   ============================================================================ */

/** Geometric 4-Point Compass Star Emblem (Clean Editorial Wayfinder) */
export function CompassNorthStarIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <circle
        cx="18"
        cy="18"
        r="12.5"
        stroke={muted ? 'currentColor' : '#B8741A'}
        strokeOpacity={muted ? 0.3 : 0.45}
        strokeWidth="1.2"
        strokeDasharray="2.5 3"
      />
      <path
        d="M 18 4.2 L 21.2 14.8 L 31.8 18 L 21.2 21.2 L 18 31.8 L 14.8 21.2 L 4.2 18 L 14.8 14.8 Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18" r="2.6" fill={muted ? 'currentColor' : '#FFFDF9'} stroke={muted ? 'currentColor' : '#5C3A21'} strokeWidth="1" />
    </svg>
  );
}

/** Higher Education — Graduation Mortarboard Cap & Gold-Tied Diploma Scroll */
export function GradCapDiplomaIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Rolled Diploma Scroll Underneath */}
      <rect
        x="8.5"
        y="24"
        width="19"
        height="5.6"
        rx="2.6"
        fill={muted ? 'currentColor' : '#FFFDF9'}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.25"
      />
      <rect
        x="16.2"
        y="23.6"
        width="3.6"
        height="6.4"
        rx="0.9"
        fill={muted ? 'currentColor' : '#DC2626'}
        stroke={muted ? 'currentColor' : '#7F1D1D'}
        strokeWidth="0.85"
      />
      {/* Mortarboard Crown */}
      <path
        d="M 10.5 14.6 V 20.6 C 10.5 22.4 14 23.6 18 23.6 C 22 23.6 25.5 22.4 25.5 20.6 V 14.6 Z"
        fill={muted ? 'currentColor' : '#3A2312'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Flat Diamond Mortarboard Top */}
      <polygon
        points="18,6.5 31.5,12.5 18,18.5 4.5,12.5"
        fill={muted ? 'currentColor' : '#5C3A21'}
        fillOpacity={muted ? 0.4 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Hanging Gold Tassel */}
      <path
        d="M 18 12.5 L 27.6 15.2 V 21.8"
        stroke={muted ? 'currentColor' : '#F4B400'}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27.6" cy="22.8" r="1.7" fill={muted ? 'currentColor' : '#F4B400'} stroke={muted ? 'currentColor' : '#8A5300'} strokeWidth="0.7" />
    </svg>
  );
}

/** TESDA Technical Skills — Precision Wrench & Bronze Gear */
export function TesdaWrenchGearIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Precision Bronze Gear (Upper Right) */}
      <g transform="translate(11, 4) scale(0.55)">
        <path
          d="M 18 3 H 24 L 25.2 7.2 A 11 11 0 0 1 28.6 8.8 L 32 6.8 L 35.8 10.6 L 33.8 14 A 11 11 0 0 1 35.4 17.4 L 39.6 18.6 V 24.6 L 35.4 25.8 A 11 11 0 0 1 33.8 29.2 L 35.8 32.6 L 32 36.4 L 28.6 34.4 A 11 11 0 0 1 25.2 36 L 24 40.2 H 18 L 16.8 36 A 11 11 0 0 1 13.4 34.4 L 10 36.4 L 6.2 32.6 L 8.2 29.2 A 11 11 0 0 1 6.6 25.8 L 2.4 24.6 V 18.6 L 6.6 17.4 A 11 11 0 0 1 8.2 14 L 6.2 10.6 L 10 6.8 L 13.4 8.8 A 11 11 0 0 1 16.8 7.2 Z"
          fill={muted ? 'currentColor' : '#F4B400'}
          fillOpacity={muted ? 0.25 : 1}
          stroke={muted ? 'currentColor' : '#784606'}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="21.6" r="6" fill={muted ? 'currentColor' : '#FFFDF9'} stroke={muted ? 'currentColor' : '#784606'} strokeWidth="2" />
      </g>
      {/* Crossed Open-End Steel Mechanic Wrench */}
      <path
        d="M 11.4 15.6 C 7.2 15.8 4.4 12.6 5.4 8.4 L 8.8 11.8 L 12.2 10.8 L 13.2 7.4 L 9.8 4 C 14 3 17.2 5.8 17 10 C 17 11.6 16.4 13 15.4 14.2 L 26.8 25.6 C 28.2 27 28.2 29.2 26.8 30.6 C 25.4 32 23.2 32 21.8 30.6 L 10.4 19.2 C 11 18.1 11.4 16.8 11.4 15.6 Z"
        fill={muted ? 'currentColor' : '#E2E8F0'}
        fillOpacity={muted ? 0.35 : 1}
        stroke={muted ? 'currentColor' : '#334155'}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="24.3" cy="28.1" r="1.4" fill={muted ? 'currentColor' : '#475569'} />
    </svg>
  );
}

/** TESDA Certification & Ladderized Credit — National Certificate Ribbon Seal */
export function NcCertificateBadgeIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Ribbon Tails */}
      <path
        d="M 13.5 21.5 L 11 32 L 15.5 29.4 L 18 32.5 V 22 Z"
        fill={muted ? 'currentColor' : '#B91C1C'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#7F1D1D'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M 22.5 21.5 L 25 32 L 20.5 29.4 L 18 32.5 V 22 Z"
        fill={muted ? 'currentColor' : '#DC2626'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#7F1D1D'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Scalloped Rosette Gold Seal */}
      <circle
        cx="18"
        cy="14.5"
        r="10.2"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.25 : 1}
        stroke={muted ? 'currentColor' : '#784606'}
        strokeWidth="1.35"
      />
      <circle
        cx="18"
        cy="14.5"
        r="7.4"
        fill={muted ? 'none' : '#FFFDF9'}
        stroke={muted ? 'currentColor' : '#8A5300'}
        strokeWidth="1"
      />
      {/* Bold Verified Checkmark inside Seal */}
      <path
        d="M 14.4 14.7 L 17 17.3 L 22 11.8"
        stroke={muted ? 'currentColor' : '#15803D'}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Employment — Tailored Leather Work Briefcase & Brass Clasps */
export function CareerBriefcaseIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Leather Handle */}
      <path
        d="M 13.5 11.5 V 8.6 C 13.5 7.4 14.5 6.5 15.8 6.5 H 20.2 C 21.5 6.5 22.5 7.4 22.5 8.6 V 11.5"
        stroke={muted ? 'currentColor' : '#3A2312'}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Main Briefcase Body */}
      <rect
        x="5"
        y="11.5"
        width="26"
        height="17.5"
        rx="3.4"
        fill={muted ? 'currentColor' : '#7C4A26'}
        fillOpacity={muted ? 0.25 : 1}
        stroke={muted ? 'currentColor' : '#3A2312'}
        strokeWidth="1.35"
      />
      {/* Flap Contour */}
      <path
        d="M 5 16.5 C 11.5 19.6 24.5 19.6 31 16.5"
        stroke={muted ? 'currentColor' : '#3A2312'}
        strokeWidth="1.3"
        fill={muted ? 'none' : '#5C3A21'}
        fillOpacity="0.45"
      />
      {/* Center Brass Buckle Lock */}
      <rect
        x="15.8"
        y="16.8"
        width="4.4"
        height="4.6"
        rx="1"
        fill={muted ? 'currentColor' : '#F4B400'}
        stroke={muted ? 'currentColor' : '#3A2312'}
        strokeWidth="1"
      />
    </svg>
  );
}

/** Youth Business Grants — Growing Green Sprout from Gold Seedbed */
export function StartupSproutCoinIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Curved Golden Planter / Coin Pedestal */}
      <path
        d="M 9 23.5 H 27 C 26 28.5 22.6 31 18 31 C 13.4 31 10 28.5 9 23.5 Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.25 : 1}
        stroke={muted ? 'currentColor' : '#784606'}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Rising Stem */}
      <path
        d="M 18 23.5 V 11.5"
        stroke={muted ? 'currentColor' : '#15803D'}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Left & Right Fresh Sprout Leaves */}
      <path
        d="M 18 16.5 C 12 16.5 8.5 13.4 9 8.6 C 14 8.6 17.6 11.5 18 16.5 Z"
        fill={muted ? 'currentColor' : '#22C55E'}
        fillOpacity={muted ? 0.35 : 1}
        stroke={muted ? 'currentColor' : '#14532D'}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M 18 13.8 C 23.4 13.8 26.8 11 26.4 6.6 C 21.8 6.8 18.4 9.4 18 13.8 Z"
        fill={muted ? 'currentColor' : '#4ADE80'}
        fillOpacity={muted ? 0.35 : 1}
        stroke={muted ? 'currentColor' : '#14532D'}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Curriculum Pathways — Open Book Folio with Bifurcating Track Arrows */
export function TrackForkCompassIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Open Syllabus Folio Base */}
      <path
        d="M 5.5 11.5 C 10.5 10.2 14.8 11.2 18 13.6 C 21.2 11.2 25.5 10.2 30.5 11.5 V 28.2 C 25.5 26.8 21.2 27.6 18 30 C 14.8 27.6 10.5 26.8 5.5 28.2 Z"
        fill={muted ? 'currentColor' : '#FFFDF9'}
        fillOpacity={muted ? 0.2 : 1}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <line x1="18" y1="13.6" x2="18" y2="29.8" stroke={muted ? 'currentColor' : '#5C3A21'} strokeWidth="1.2" />
      {/* Academic vs TechPro Dual-Track Accent Lines */}
      <path d="M 9 16.4 H 14.8 M 9 20.2 H 14.8 M 9 24 H 13.5" stroke={muted ? 'currentColor' : '#D99B00'} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 21.2 16.4 H 27 M 21.2 20.2 H 27 M 21.2 24 H 25.5" stroke={muted ? 'currentColor' : '#5C3A21'} strokeWidth="1.6" strokeLinecap="round" />
      {/* Gold Pathway Bookmark Ribbon */}
      <path d="M 16.4 6 H 19.6 V 13 L 18 11.4 L 16.4 13 Z" fill={muted ? 'currentColor' : '#F4B400'} stroke={muted ? 'currentColor' : '#784606'} strokeWidth="0.9" />
    </svg>
  );
}

/** Higher Ed & Schools Directory — Classical Campus Hall with Clock & Columns */
export function CampusHallIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Classical Triangular Pediment */}
      <polygon
        points="18,6.5 31.5,14 4.5,14"
        fill={muted ? 'currentColor' : '#5C3A21'}
        fillOpacity={muted ? 0.35 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="11.2" r="1.8" fill={muted ? 'currentColor' : '#F4B400'} />
      {/* Facade & Columns */}
      <rect
        x="7"
        y="14"
        width="22"
        height="14.5"
        fill={muted ? 'currentColor' : '#FFFDF9'}
        fillOpacity={muted ? 0.16 : 1}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.2"
      />
      <path d="M 10.5 14 V 28.5 M 14.5 14 V 28.5 M 21.5 14 V 28.5 M 25.5 14 V 28.5" stroke={muted ? 'currentColor' : '#8A5300'} strokeWidth="1.6" />
      {/* Central Gold Arch Doorway */}
      <path d="M 16 28.5 V 22 C 16 20.6 20 20.6 20 22 V 28.5 Z" fill={muted ? 'currentColor' : '#F4B400'} stroke={muted ? 'currentColor' : '#5C3A21'} strokeWidth="1" />
      {/* Base Steps */}
      <rect x="4.5" y="28.5" width="27" height="2.6" rx="0.8" fill={muted ? 'currentColor' : '#8A5300'} />
    </svg>
  );
}

/** Commute & Fares — Compact Philippine Jeepney Front & GPS Map Pin */
export function JeepneyRoutePinIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Front Silhouette of Iconic Jeepney */}
      <path
        d="M 8 11.5 C 8 9.2 10 8 12.5 8 H 23.5 C 26 8 28 9.2 28 11.5 V 26.5 C 28 27.6 27.1 28.5 26 28.5 H 10 C 8.9 28.5 8 27.6 8 26.5 Z"
        fill={muted ? 'currentColor' : '#5C3A21'}
        fillOpacity={muted ? 0.28 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.25"
      />
      {/* Top Route Signboard */}
      <rect x="12.5" y="5.5" width="11" height="3.2" rx="1.2" fill={muted ? 'currentColor' : '#F4B400'} stroke={muted ? 'currentColor' : '#3A2312'} strokeWidth="0.9" />
      {/* Split Windshield */}
      <rect x="10.2" y="10.6" width="7.1" height="6.8" rx="1.2" fill={muted ? 'currentColor' : '#E0F2FE'} stroke={muted ? 'currentColor' : '#231710'} strokeWidth="0.85" />
      <rect x="18.7" y="10.6" width="7.1" height="6.8" rx="1.2" fill={muted ? 'currentColor' : '#E0F2FE'} stroke={muted ? 'currentColor' : '#231710'} strokeWidth="0.85" />
      {/* Chrome Grille & Bright Yellow Bumper/Headlights */}
      <rect x="13" y="20.4" width="10" height="4.2" rx="1" fill={muted ? 'currentColor' : '#CBD5E1'} stroke={muted ? 'currentColor' : '#334155'} strokeWidth="0.8" />
      <circle cx="10.4" cy="22.4" r="1.6" fill={muted ? 'currentColor' : '#F4B400'} />
      <circle cx="25.6" cy="22.4" r="1.6" fill={muted ? 'currentColor' : '#F4B400'} />
      <rect x="6.5" y="26.2" width="23" height="2.6" rx="1.1" fill={muted ? 'currentColor' : '#F4B400'} stroke={muted ? 'currentColor' : '#3A2312'} strokeWidth="0.8" />
      {/* Wheels */}
      <rect x="9.5" y="28.8" width="3.6" height="2.6" rx="0.8" fill="#1E140E" />
      <rect x="22.9" y="28.8" width="3.6" height="2.6" rx="0.8" fill="#1E140E" />
    </svg>
  );
}

/** Shortlist Compare & A4 QR Poster — Comparison Cards + Mini QR Code */
export function CompareChecklistQrIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      {/* Left Comparison Sheet */}
      <rect
        x="5"
        y="6.5"
        width="17"
        height="22"
        rx="2.6"
        fill={muted ? 'currentColor' : '#FFFDF9'}
        fillOpacity={muted ? 0.2 : 1}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.25"
      />
      <path d="M 8.5 11.5 H 18.5 M 8.5 16 H 16.5 M 8.5 20.5 H 15" stroke={muted ? 'currentColor' : '#8A5300'} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M 8.5 24.5 L 10.2 26 L 13.5 22.8" stroke={muted ? 'currentColor' : '#15803D'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Overlapping Mini QR Code Card */}
      <rect
        x="16.5"
        y="15"
        width="14.5"
        height="14.5"
        rx="2.6"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.35 : 1}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.25"
      />
      <rect x="18.8" y="17.3" width="3.8" height="3.8" rx="0.6" stroke="#231710" strokeWidth="1.2" fill="#FFFDF9" />
      <rect x="24.8" y="17.3" width="3.8" height="3.8" rx="0.6" stroke="#231710" strokeWidth="1.2" fill="#FFFDF9" />
      <rect x="18.8" y="23.3" width="3.8" height="3.8" rx="0.6" stroke="#231710" strokeWidth="1.2" fill="#FFFDF9" />
      <rect x="25.2" y="23.8" width="1.6" height="1.6" fill="#231710" />
      <rect x="27.2" y="25.8" width="1.6" height="1.6" fill="#231710" />
    </svg>
  );
}

/** ICT Support & Programming — Clean Dark Code Terminal </> & Circuit Pin */
export function CodeTerminalChipIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <rect
        x="4.5"
        y="7.5"
        width="27"
        height="21"
        rx="3.4"
        fill={muted ? 'currentColor' : '#1E140E'}
        fillOpacity={muted ? 0.3 : 1}
        stroke={muted ? 'currentColor' : '#3A2312'}
        strokeWidth="1.35"
      />
      <path d="M 4.5 13 H 31.5" stroke={muted ? 'currentColor' : '#3A2312'} strokeWidth="1.15" />
      {!muted && (
        <>
          <circle cx="8.2" cy="10.2" r="1.05" fill="#EF4444" />
          <circle cx="11.6" cy="10.2" r="1.05" fill="#F4B400" />
          <circle cx="15" cy="10.2" r="1.05" fill="#4ADE80" />
        </>
      )}
      <path
        d="M 12.8 18 L 9.5 21 L 12.8 24 M 23.2 18 L 26.5 21 L 23.2 24 M 19.4 17 L 16.6 25"
        stroke={muted ? 'currentColor' : '#F4B400'}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** STEM — Erlenmeyer Laboratory Flask & Orbital Atom Ring */
export function StemAtomFlaskIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <ellipse
        cx="18"
        cy="19"
        rx="13.2"
        ry="5.2"
        transform="rotate(-24 18 19)"
        stroke={muted ? 'currentColor' : '#16A34A'}
        strokeOpacity={muted ? 0.45 : 0.72}
        strokeWidth="1.35"
      />
      <path
        d="M 14.5 6.5 H 21.5 M 16 6.5 V 12.5 L 9.6 25.8 C 8.8 27.6 10.2 29.5 12.6 29.5 H 23.4 C 25.8 29.5 27.2 27.6 26.4 25.8 L 20 12.5 V 6.5"
        fill={muted ? 'currentColor' : '#FFFDF9'}
        fillOpacity={muted ? 0.2 : 0.92}
        stroke={muted ? 'currentColor' : '#1E293B'}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M 11.2 23.5 C 14.2 22 21.8 22 24.8 23.5 C 25.6 26.2 24.2 28 18 28 C 11.8 28 10.4 26.2 11.2 23.5 Z"
        fill={muted ? 'currentColor' : '#22C55E'}
        fillOpacity={muted ? 0.38 : 0.9}
      />
      <circle cx="15.8" cy="24.5" r="1.1" fill="#DCFCE7" />
      <circle cx="20.2" cy="25.6" r="0.85" fill="#DCFCE7" />
    </svg>
  );
}

/** Arts, Social Sciences & Humanities — Open Scholar Book & Brass Quill */
export function ScholarGrimoireIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <path
        d="M 6.5 11 C 11.2 9.8 15 10.8 18 13.2 C 21 10.8 24.8 9.8 29.5 11 V 26.8 C 24.8 25.6 21 26.4 18 28.6 C 15 26.4 11.2 25.6 6.5 26.8 Z"
        fill={muted ? 'currentColor' : '#FFFDF9'}
        fillOpacity={muted ? 0.2 : 1}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <line x1="18" y1="13.2" x2="18" y2="28.4" stroke={muted ? 'currentColor' : '#5C3A21'} strokeWidth="1.15" />
      <path d="M 9.6 15.6 H 14.8 M 9.6 19.2 H 14.8 M 21.2 15.6 H 26.4 M 21.2 19.2 H 25.2" stroke={muted ? 'currentColor' : '#B8741A'} strokeWidth="1.35" strokeLinecap="round" />
      {/* Gold Feather Quill */}
      <path
        d="M 19.5 23 L 28.5 7.5 C 31.2 9.2 31.4 14 27.6 17.8 L 22 22.8 Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Creative Arts & Design — Wooden Artist Palette, Paint Wells & Brush */
export function CreativePaletteIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <path
        d="M 18 6.5 C 11.2 6.5 5.8 11.6 5.8 18 C 5.8 24.4 11.2 29.5 18 29.5 C 21 29.5 22.8 28.2 22.8 26.4 C 22.8 25.2 21.8 24.3 21.8 23.2 C 21.8 21.8 23 20.8 24.8 20.8 H 27.2 C 29.4 20.8 30.8 19.2 30.8 16.8 C 30.8 11.1 25 6.5 18 6.5 Z"
        fill={muted ? 'currentColor' : '#FDE68A'}
        fillOpacity={muted ? 0.22 : 1}
        stroke={muted ? 'currentColor' : '#5C3A21'}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="14" r="2.1" fill={muted ? 'currentColor' : '#DC2626'} />
      <circle cx="17.5" cy="11.2" r="2.1" fill={muted ? 'currentColor' : '#2563EB'} />
      <circle cx="23.8" cy="13.5" r="2.1" fill={muted ? 'currentColor' : '#9333EA'} />
      <circle cx="11.2" cy="20.6" r="2.1" fill={muted ? 'currentColor' : '#16A34A'} />
      <circle cx="25.6" cy="24.2" r="2" fill={muted ? 'currentColor' : '#FFFDF9'} stroke={muted ? 'currentColor' : '#5C3A21'} strokeWidth="1" />
    </svg>
  );
}

/** Hospitality & Tourism — Brass Concierge Service Bell */
export function HospitalityKeyBellIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <line x1="18" y1="9" x2="18" y2="12" stroke={muted ? 'currentColor' : '#784606'} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="18" cy="8.5" r="2" fill={muted ? 'currentColor' : '#F4B400'} stroke={muted ? 'currentColor' : '#784606'} strokeWidth="1" />
      <path
        d="M 7.5 24 C 7.5 16.8 12.2 12 18 12 C 23.8 12 28.5 16.8 28.5 24 Z"
        fill={muted ? 'currentColor' : '#F4B400'}
        fillOpacity={muted ? 0.28 : 1}
        stroke={muted ? 'currentColor' : '#784606'}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {!muted && (
        <path d="M 11.2 20.4 C 11.8 17.2 13.8 15.2 16.2 14.5" stroke="#FFFBEB" strokeWidth="1.6" strokeLinecap="round" />
      )}
      <rect
        x="5"
        y="24"
        width="26"
        height="4.2"
        rx="1.6"
        fill={muted ? 'currentColor' : '#5C3A21'}
        stroke={muted ? 'currentColor' : '#231710'}
        strokeWidth="1.2"
      />
    </svg>
  );
}

/** Industrial Technologies — Interlocked Precision Twin Gears */
export function IndustrialGearsIcon({ muted = false, ...props }: SvgMotifProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <g transform="translate(4, 4) scale(0.56)">
        <path
          d="M 18 3 H 24 L 25.2 7.2 A 11 11 0 0 1 28.6 8.8 L 32 6.8 L 35.8 10.6 L 33.8 14 A 11 11 0 0 1 35.4 17.4 L 39.6 18.6 V 24.6 L 35.4 25.8 A 11 11 0 0 1 33.8 29.2 L 35.8 32.6 L 32 36.4 L 28.6 34.4 A 11 11 0 0 1 25.2 36 L 24 40.2 H 18 L 16.8 36 A 11 11 0 0 1 13.4 34.4 L 10 36.4 L 6.2 32.6 L 8.2 29.2 A 11 11 0 0 1 6.6 25.8 L 2.4 24.6 V 18.6 L 6.6 17.4 A 11 11 0 0 1 8.2 14 L 6.2 10.6 L 10 6.8 L 13.4 8.8 A 11 11 0 0 1 16.8 7.2 Z"
          fill={muted ? 'currentColor' : '#475569'}
          fillOpacity={muted ? 0.3 : 1}
          stroke={muted ? 'currentColor' : '#1E293B'}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="21.6" r="5.5" fill={muted ? 'currentColor' : '#FFFDF9'} stroke={muted ? 'currentColor' : '#1E293B'} strokeWidth="2" />
      </g>
      <g transform="translate(15.5, 14.5) scale(0.42)">
        <path
          d="M 18 3 H 24 L 25.2 7.2 A 11 11 0 0 1 28.6 8.8 L 32 6.8 L 35.8 10.6 L 33.8 14 A 11 11 0 0 1 35.4 17.4 L 39.6 18.6 V 24.6 L 35.4 25.8 A 11 11 0 0 1 33.8 29.2 L 35.8 32.6 L 32 36.4 L 28.6 34.4 A 11 11 0 0 1 25.2 36 L 24 40.2 H 18 L 16.8 36 A 11 11 0 0 1 13.4 34.4 L 10 36.4 L 6.2 32.6 L 8.2 29.2 A 11 11 0 0 1 6.6 25.8 L 2.4 24.6 V 18.6 L 6.6 17.4 A 11 11 0 0 1 8.2 14 L 6.2 10.6 L 10 6.8 L 13.4 8.8 A 11 11 0 0 1 16.8 7.2 Z"
          fill={muted ? 'currentColor' : '#F4B400'}
          fillOpacity={muted ? 0.3 : 1}
          stroke={muted ? 'currentColor' : '#784606'}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="21.6" r="5.5" fill={muted ? 'currentColor' : '#FFFDF9'} stroke={muted ? 'currentColor' : '#784606'} strokeWidth="2.2" />
      </g>
    </svg>
  );
}

