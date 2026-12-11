import { useId, type CSSProperties, type SVGProps } from 'react';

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
      width={48}
      height={49}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={(e) => {
        e.currentTarget.style.display = 'none';
      }}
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

import { lazyWithRetry } from '../utils/lazyWithRetry';
import type { SvgMotifProps as EasterSvgMotifProps } from './FandomEasterMotifs';
import { Suspense } from 'react';

type EasterMotifKey =
  | 'SteelBallIcon'
  | 'FrierenStaffIcon'
  | 'BlueMoonWeedIcon'
  | 'StrawHatIcon'
  | 'HaikyuuVolleyballIcon'
  | 'NoFaceIcon'
  | 'WingsOfFreedomIcon'
  | 'GojoGlassesIcon'
  | 'SaikiKGlassesIcon'
  | 'SaikiKLimitersIcon'
  | 'SaikiKCoffeeJellyIcon'
  | 'JoestarBirthmarkIcon'
  | 'StandArrowIcon'
  | 'SanjiChefIcon'
  | 'AotWingsIcon'
  | 'JotaroBadgeIcon'
  | 'DrStoneFlaskIcon';

function makeLazyEasterMotif(exportName: EasterMotifKey) {
  const LazyIcon = lazyWithRetry(() =>
    import('./FandomEasterMotifs').then((mod) => ({
      default: mod[exportName],
    })),
  );

  return function LazyMotifProxy({
    className = 'h-5 w-5',
    style,
    ...props
  }: EasterSvgMotifProps) {
    return (
      <Suspense
        fallback={
          <span
            aria-hidden="true"
            className={`inline-block shrink-0 ${className}`}
            style={style}
          />
        }
      >
        <LazyIcon className={className} style={style} {...props} />
      </Suspense>
    );
  };
}

export const SteelBallIcon = makeLazyEasterMotif('SteelBallIcon');
export const FrierenStaffIcon = makeLazyEasterMotif('FrierenStaffIcon');
export const BlueMoonWeedIcon = makeLazyEasterMotif('BlueMoonWeedIcon');
export const StrawHatIcon = makeLazyEasterMotif('StrawHatIcon');
export const HaikyuuVolleyballIcon = makeLazyEasterMotif('HaikyuuVolleyballIcon');
export const NoFaceIcon = makeLazyEasterMotif('NoFaceIcon');
export const WingsOfFreedomIcon = makeLazyEasterMotif('WingsOfFreedomIcon');
export const GojoGlassesIcon = makeLazyEasterMotif('GojoGlassesIcon');
export const SaikiKGlassesIcon = makeLazyEasterMotif('SaikiKGlassesIcon');
export const SaikiKLimitersIcon = makeLazyEasterMotif('SaikiKLimitersIcon');
export const SaikiKCoffeeJellyIcon = makeLazyEasterMotif('SaikiKCoffeeJellyIcon');
export const JoestarBirthmarkIcon = makeLazyEasterMotif('JoestarBirthmarkIcon');
export const StandArrowIcon = makeLazyEasterMotif('StandArrowIcon');
export const SanjiChefIcon = makeLazyEasterMotif('SanjiChefIcon');
export const AotWingsIcon = makeLazyEasterMotif('AotWingsIcon');
export const JotaroBadgeIcon = makeLazyEasterMotif('JotaroBadgeIcon');
export const DrStoneFlaskIcon = makeLazyEasterMotif('DrStoneFlaskIcon');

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

