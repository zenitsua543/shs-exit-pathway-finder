import { useId } from 'react';
import type { StrandId } from '../types/directory';

function InlineAotWings({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 18 4 L 30 7.5 V 19 C 30 26 24 31.5 18 34 C 12 31.5 6 26 6 19 V 7.5 Z" fill="#94A3B8" fillOpacity="0.85" stroke="#1E293B" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M 18 4 V 34 M 6 17.5 H 30" stroke="#1E293B" strokeWidth="1.2" />
      <path d="M 17 9 C 13 12 8 16 7 21 C 11 20 14 17 17 13 Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.1" />
      <path d="M 19 9 C 23 12 28 16 29 21 C 25 20 22 17 19 13 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.1" />
    </g>
  );
}

function InlineSanjiChef({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 10 28 C 12 24 18 22 24 24 C 28 25.5 30 29 28 32 C 24 33 14 33 10 28 Z" fill="#18181B" stroke="#09090B" strokeWidth="1.2" />
      <path d="M 18 23 C 21 17 19 11 26 6 C 23 12 25 17 21 21 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M 13 14 C 15 11 19 11 20 14 C 21 17 16 19 14 16 C 13 14.5 14.5 13.5 15.5 14" stroke="#F4B400" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

function InlineDrStoneFlask({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 14 5 H 22 M 16 5 V 11 L 8 27 C 7 29 9 31 12 31 H 24 C 27 31 29 29 28 27 L 20 11 V 5" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M 9.5 26 C 12 24 24 24 26.5 26 C 27.5 28 25 29 18 29 C 11 29 8.5 28 9.5 26 Z" fill="#22C55E" fillOpacity="0.9" />
      <text x="18" y="20" fill="#0F172A" fontSize="6.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">E=mc²</text>
    </g>
  );
}

function InlineBlueMoonWeed({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `inline-bmw-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={gradId} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#EFF6FF" />
          <stop offset="75%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#3B82F6" />
        </radialGradient>
      </defs>
      <path d="M 18 20 V 32" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 18 27.5 C 14.5 27 11.2 25 9.2 22.5 C 12.2 22.5 15 24 18 27.5 Z" fill="#22C55E" stroke="#14532D" strokeWidth="0.9" />
      <path d="M 18 28.5 C 21.5 28 24.8 26 26.8 23.5 C 23.8 23.5 21 25 18 28.5 Z" fill="#16A34A" stroke="#14532D" strokeWidth="0.9" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 18 14)`}>
          <path
            d="M 18 14 C 13.2 10.8 12.5 5.2 16 3.5 C 17.3 2.9 18.7 2.9 20 3.5 C 23.5 5.2 22.8 10.8 18 14 Z"
            fill={`url(#${gradId})`}
            stroke="#2563EB"
            strokeWidth="0.85"
            strokeLinejoin="round"
          />
        </g>
      ))}
      <circle cx="18" cy="14" r="3.9" fill="#FFFFFF" />
      {[20, 92, 164, 236, 308].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const sx = 18 + 2.2 * Math.cos(rad);
        const sy = 14 + 2.2 * Math.sin(rad);
        return (
          <g key={`st-${deg}`}>
            <line x1="18" y1="14" x2={sx} y2={sy} stroke="#64748B" strokeWidth="0.6" />
            <circle cx={sx} cy={sy} r="0.8" fill="#1E1B4B" />
          </g>
        );
      })}
    </g>
  );
}

function InlineSteelBall({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `inline-sbr-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <radialGradient id={gradId} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#D9F99D" />
          <stop offset="46%" stopColor="#65D92E" />
          <stop offset="85%" stopColor="#2E9E19" />
          <stop offset="100%" stopColor="#145310" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="14.5" fill={`url(#${gradId})`} stroke="#0F1A0E" strokeWidth="1.5" />
      <path
        d="M 8 28.5 C 14.5 32.8 25.5 30.8 29.8 22.8 C 32.5 17.8 31.8 11.4 28.5 7.4 C 30.8 12.4 29.8 20.6 24 25.4 C 18.6 29.8 12 29.8 8 28.5 Z"
        fill="#0B130B"
        fillOpacity="0.88"
      />
      <polygon
        points="11.2,9.8 17.4,12.2 17.8,20.2 11.8,25.2 6.8,21.5 6.4,13.6"
        fill="#BEF264"
        fillOpacity="0.42"
        stroke="#0B130B"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M 16.2 7.5 C 20 5.9 25 5.9 28.2 7.6" stroke="#0B130B" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M 16.6 7.5 C 20 6.1 24.8 6.1 27.9 7.6" stroke="#A3E635" strokeWidth="0.75" strokeLinecap="round" />
      <path d="M 19.6 17.6 C 23.4 17.2 28.2 17.5 31.6 18.6" stroke="#0B130B" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M 19.8 17.6 C 23.4 17.2 28 17.5 31.2 18.5" stroke="#A3E635" strokeWidth="0.75" strokeLinecap="round" />
      <path d="M 13.5 27.6 C 17 29.2 21.8 29.4 25.4 27.8" stroke="#0B130B" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

function InlineOrnateFrierenStaff({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  const uid = useId().replace(/:/g, '');
  const orbGradId = `inline-fr-orb-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
      <defs>
        <radialGradient id={orbGradId} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="52%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#450A0A" />
        </radialGradient>
      </defs>
      <path d="M 18 22.8 V 33.8" stroke="#3A1515" strokeWidth="3.1" strokeLinecap="round" />
      <path d="M 18 22.8 V 33.6" stroke="#991B1B" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="16.4" y="31.8" width="3.2" height="2.2" rx="0.7" fill="#C9A452" stroke="#5C4314" strokeWidth="0.75" />
      <path d="M 13.8 18.8 C 11.6 22.2 8.8 25.8 6.4 29.4 C 8.4 28.4 10.6 26.2 13.2 23.2 Z" fill="#B91C1C" stroke="#450A0A" strokeWidth="0.85" strokeLinejoin="round" />
      <path d="M 15.2 20.6 C 13.8 23.2 12.1 25.4 10.6 27.6 C 12.2 26.8 13.8 24.8 15.4 22.2 Z" fill="#DC2626" stroke="#450A0A" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M 16.4 20.4 L 19.6 20.4 L 19.1 23.2 L 16.9 23.2 Z" fill="#D4B062" stroke="#5C4314" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M 18 2.2 L 19.8 4.4 C 22.4 4.8 24.8 6.2 26.2 8.2 C 25.2 9.4 23.8 9.2 22.8 8.3 C 21.4 7.1 19.6 6.6 17.6 6.9 C 14.3 7.4 12.1 10.2 12.2 13.5 C 12.3 16.8 14.9 19.3 18.2 19.4 C 20.1 19.4 21.9 18.7 23.2 17.4 C 24.2 16.5 25.4 16.6 26 17.8 C 24.3 20.1 21.5 21.6 18 21.6 C 12.5 21.6 8.6 17.8 8.6 12.9 C 8.6 8.3 12 4.8 16.3 4.3 Z" fill="#D4B062" stroke="#5C4314" strokeWidth="1.05" strokeLinejoin="round" />
      <path d="M 8.6 13.2 C 8.5 16.2 10.2 18.8 12.9 20.4 L 15 18 C 12.8 16.7 12.1 14.8 12.2 12.9 Z" fill="#B91C1C" stroke="#450A0A" strokeWidth="0.95" strokeLinejoin="round" />
      <path d="M 9.1 15.2 L 12.5 14.5 M 10 17.3 L 13.2 16.3 M 11.4 19.1 L 14.2 17.7" stroke="#450A0A" strokeWidth="0.75" strokeLinecap="round" />
      <circle cx="18.8" cy="13" r="4.3" fill={`url(#${orbGradId})`} stroke="#450A0A" strokeWidth="1.15" />
      <circle cx="19" cy="13.2" r="1.45" fill="#450A0A" fillOpacity="0.82" />
      <path d="M 16.2 11.4 C 16.6 10.4 17.7 9.9 18.8 10" stroke="#FCA5A5" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="17.1" cy="11.3" r="0.85" fill="#FFFFFF" fillOpacity="0.92" />
    </g>
  );
}

function InlineWingsOfFreedom({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 7.5 6 H 28.5 V 24.2 L 18 31.2 L 7.5 24.2 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="9.2" y="7.8" width="7.8" height="8" fill="#9BB6CE" />
      <rect x="19" y="7.8" width="7.8" height="8" fill="#9BB6CE" />
      <path d="M 9.2 17.5 H 17 V 27.6 L 9.2 22.8 Z" fill="#9BB6CE" />
      <path d="M 19 17.5 H 26.8 V 22.8 L 19 27.6 Z" fill="#9BB6CE" />
      <path
        d="M 9.5 4.2 C 13 8.2 15.8 11.4 17.5 14.5 C 16 14 14 12.6 11.8 10.6 C 14.2 13.8 15.6 16.5 16.5 19.2 C 14.6 18 12.2 15.8 9.2 12.8 C 11.5 16.8 13.8 19.8 15.8 22.5 C 13.4 21.4 11.5 19.5 9.8 17.2 C 11.4 21.4 13.5 24.8 16.2 27.6 C 18.6 29.2 20.6 30.8 22.4 31.8 C 19.6 28.2 17.6 24.8 17 20.8 C 16.8 16.5 17.4 12.8 18 10.8 C 15.6 8.2 12.8 6 9.5 4.2 Z"
        fill="#0F2A56"
        stroke="#091B3A"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <path
        d="M 26.5 4.2 C 23 8.2 20.2 11.4 18.5 14.5 C 20 14 22 12.6 24.2 10.6 C 21.8 13.8 20.4 16.5 19.5 19.2 C 21.4 18 23.8 15.8 26.8 12.8 C 24.5 16.8 22.2 19.8 20.2 22.5 C 22.6 21.4 24.5 19.5 26.2 17.2 C 24.6 21.4 22.5 24.8 19.8 27.6 C 17.4 29.2 15.4 30.8 13.6 31.8 C 16.4 28.2 18.4 24.8 19 20.8 C 19.2 16.5 18.6 12.8 18 10.8 C 20.4 8.2 23.2 6 26.5 4.2 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
    </g>
  );
}

function InlineHaikyuuVolleyball({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  const uid = useId().replace(/:/g, '');
  const clipId = `inline-hq-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="18" cy="18" r="14" />
        </clipPath>
      </defs>
      <circle cx="18" cy="18" r="14" fill="#F8FAFC" />
      <g clipPath={`url(#${clipId})`}>
        <path d="M 4 21.8 C 5.8 15 9.2 9.8 13.4 6.8 L 15 7.4 C 12.2 12.8 11 19 11.4 25.8 L 4.6 26.2 Z" fill="#22A84E" />
        <path d="M 11.6 5.2 C 12.8 5.4 14 6 15 7.2 L 13.4 6.8 C 11.6 8 10 9.6 8.4 11.6 C 9.4 8.6 10.5 6.6 11.6 5.2 Z" fill="#22A84E" />
        <path d="M 4.4 25.8 C 7.6 25 10.6 25.2 12.2 26.2 C 15.2 28.8 19.4 30.6 24.4 30.2 L 22 33.4 C 14.4 33.4 7.6 30.4 4.4 25.8 Z" fill="#DC2626" />
        <path d="M 14.2 6.8 C 20.6 4.2 27.6 6.2 31.8 11 L 29.2 12.2 C 25 8.4 19.6 7 15 7.4 Z" fill="#DC2626" />
        <path d="M 15 7.4 C 22.8 11.4 26.8 20.4 24.4 30.2 L 19.4 29.6 C 21.6 21 19.2 13.2 14.2 7.8 Z" fill="#DC2626" />
        <path d="M 29.2 12.2 C 33 17.6 32.8 24.6 26.8 30 L 24.4 30.2 C 28.2 24.4 29.2 18.2 27 12.8 Z" fill="#22A84E" />
        <path d="M 5.6 26.4 C 12.2 30.8 23.6 29.4 29.8 17.6 C 32.4 22.2 30.2 28.2 23.8 31.4 C 16.8 34.4 9.2 32 5.6 26.4 Z" fill="#0F172A" fillOpacity="0.16" />
        <path d="M 4.4 21.8 C 7.2 19 9.8 14.6 13.4 6.8 M 11.4 25.8 C 11 19 12.2 12.8 15 7.4 M 4.4 25.8 C 7.6 25 10.6 25.2 12.2 26.2 C 15.2 28.8 19.4 30.6 24.4 30.2 M 13.4 6.8 L 15 7.4 C 19.6 7 25 8.4 29.2 12.2 M 15 7.4 C 22.8 11.4 26.8 20.4 24.4 30.2 M 14.2 7.8 C 19.2 13.2 21.6 21 19.4 29.6 M 27 12.8 C 29.2 18.2 28.2 24.4 24.4 30.2" stroke="#1E293B" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle cx="18" cy="18" r="14" fill="none" stroke="#1E293B" strokeWidth="1.5" />
    </g>
  );
}

function InlineNoFace({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx="18" cy="18" r="15" fill="#0B090C" />
      <ellipse cx="18" cy="18" rx="8.6" ry="12.2" fill="#F4E8CF" />
      <path d="M 18 5.8 C 22.8 5.8 26.6 11.3 26.6 18 C 26.6 24.7 22.8 30.2 18 30.2 C 21.1 28.4 23.1 23.6 23.1 18 C 23.1 12.4 21.1 7.6 18 5.8 Z" fill="#DECBA7" />
      <path d="M 12.2 13 C 12.2 10.8 13.1 9.5 13.8 9.5 C 14.5 9.5 15.1 11 14.9 13 Z" fill="#9B75A5" />
      <path d="M 21.1 13 C 20.9 11 21.5 9.5 22.2 9.5 C 22.9 9.5 23.8 10.8 23.8 13 Z" fill="#9B75A5" />
      <ellipse cx="13.5" cy="15.8" rx="1.95" ry="1.45" fill="#0B090C" />
      <ellipse cx="22.5" cy="15.8" rx="1.95" ry="1.45" fill="#0B090C" />
      <ellipse cx="13.5" cy="18.1" rx="1.5" ry="0.55" fill="#0B090C" />
      <ellipse cx="22.5" cy="18.1" rx="1.5" ry="0.55" fill="#0B090C" />
      <path d="M 12.3 19.6 L 14.7 19.6 L 14.1 25 C 13.5 25.4 13 24.8 12.3 19.6 Z" fill="#9B75A5" />
      <path d="M 21.3 19.6 L 23.7 19.6 C 23 24.8 22.5 25.4 21.9 25 Z" fill="#9B75A5" />
      <ellipse cx="18" cy="25.6" rx="2.9" ry="1.25" fill="#0B090C" />
      <ellipse cx="18" cy="27.6" rx="1.6" ry="0.48" fill="#9B75A5" />
    </g>
  );
}

function InlineStrawHat({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
      <path d="M 3 23.2 C 3.4 20.6 9.8 19.2 18 19.2 C 26.2 19.2 32.6 20.6 33 23.2 C 32.5 26 25.8 27.6 18 27.6 C 10.2 27.6 3.5 26 3 23.2 Z" fill="#D9A736" stroke="#231710" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M 6.5 24.4 C 11 26.2 25 26.2 29.5 24.4" stroke="#A8791B" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M 9.6 20.4 C 9.6 12.2 13 8.2 18 8.2 C 23 8.2 26.4 12.2 26.4 20.4 Z" fill="#E7BA47" stroke="#231710" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M 9.3 18.2 C 13.8 19.8 22.2 19.8 26.7 18.2 L 26.9 21.6 C 22.2 23.2 13.8 23.2 9.1 21.6 Z" fill="#DC2626" stroke="#231710" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M 11.4 15.2 V 16.7 M 13.2 15.6 V 17 M 22.8 15.6 V 17 M 24.6 15.2 V 16.7 M 7 23.2 L 9.5 23.5 M 26.5 23.5 L 29 23.2" stroke="#5C3A21" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

function InlineGojoGlasses({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
      <path d="M 4.5 16.2 L 2.2 14.2 M 31.5 16.2 L 33.8 14.2" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M 15.8 17.2 C 16.9 15.8 19.1 15.8 20.2 17.2" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10.8" cy="18.2" r="5.8" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.35" />
      <circle cx="25.2" cy="18.2" r="5.8" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.35" />
      <path d="M 7.8 16.6 L 10.6 14.2 M 8.8 19.2 L 12.8 15.6" stroke="#38BDF8" strokeOpacity="0.88" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M 22.2 16.6 L 25 14.2 M 23.2 19.2 L 27.2 15.6" stroke="#38BDF8" strokeOpacity="0.88" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

function InlineSaikiKGlasses({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
      <path d="M 3.2 15 L 5.6 16 M 32.8 15 L 30.4 16" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="4.8" y="14" width="11.2" height="7.6" rx="2.1" fill="#4ADE80" fillOpacity="0.9" stroke="#1E293B" strokeWidth="1.55" />
      <rect x="20" y="14" width="11.2" height="7.6" rx="2.1" fill="#4ADE80" fillOpacity="0.9" stroke="#1E293B" strokeWidth="1.55" />
      <path d="M 16 17 H 20" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 7.2 19.2 L 11 15.4 M 22.4 19.2 L 26.2 15.4" stroke="#DCFCE7" strokeWidth="1.35" strokeLinecap="round" />
    </g>
  );
}

function InlineSaikiKLimiters({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
      <g transform="rotate(-14 11 18)">
        <rect x="9.2" y="18.5" width="4.5" height="9" rx="1.2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.15" />
        <line x1="11.5" y1="18.5" x2="11.5" y2="11.5" stroke="#94A3B8" strokeWidth="1.5" />
        <circle cx="11.5" cy="9.5" r="4.2" fill="#EC4899" stroke="#831843" strokeWidth="1.15" />
        <circle cx="10" cy="8.1" r="1.2" fill="#FBCFE8" />
      </g>
      <g transform="rotate(14 25 18)">
        <rect x="22.3" y="18.5" width="4.5" height="9" rx="1.2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.15" />
        <line x1="24.5" y1="18.5" x2="24.5" y2="11.5" stroke="#94A3B8" strokeWidth="1.5" />
        <circle cx="24.5" cy="9.5" r="4.2" fill="#EC4899" stroke="#831843" strokeWidth="1.15" />
        <circle cx="23" cy="8.1" r="1.2" fill="#FBCFE8" />
      </g>
    </g>
  );
}

function InlineSaikiKCoffeeJelly({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 18 23.5 V 30 M 13 30.5 H 23" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 9 16 C 9.6 22 13 24 18 24 C 23 24 26.4 22 27 16 Z" fill="#E0F2FE" fillOpacity="0.72" stroke="#64748B" strokeWidth="1.25" />
      <path d="M 11 16 L 12.6 9.5 C 13 8.2 23 8.2 23.4 9.5 L 25 16 Z" fill="#4A2511" stroke="#231710" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M 13.5 9.2 C 13.5 6.8 16 5.5 18 5.5 C 20 5.5 22.5 6.8 22.5 9.2 Z" fill="#FFFDF9" stroke="#C7B39B" strokeWidth="1" />
      <path d="M 13.6 12.8 L 14.3 10.6" stroke="#A8794B" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  );
}

function InlineJoestarBirthmark({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
      <polygon
        points="18,6.5 21.1,13.6 28.8,14.3 22.9,19.4 24.7,27 18,22.9 11.3,27 13.1,19.4 7.2,14.3 14.9,13.6"
        fill="#BE185D"
        fillOpacity="0.92"
        stroke="#500724"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M 27.5 6 H 31.5 V 9.8 H 27.5 M 32.5 4.6 V 6 M 34 4.6 V 6" stroke="#7E22CE" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 4 25.5 H 7.5 V 29 H 4 M 8.5 24.2 V 25.4" stroke="#7E22CE" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function InlineStandArrow({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `inline-arrow-gold-${uid}`;
  const bevelGradId = `inline-arrow-bevel-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate} 18 18) scale(${scale})`}>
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
      </defs>
      <g transform="translate(18, 18) rotate(-42) scale(0.65) translate(-38, -16)">
        {/* Splintered Hardwood Shaft */}
        <path
          d="M 42 13 H 70 L 73 15 L 68 16.5 L 75 18 L 71 19.5 H 42 Z"
          fill="#542B10"
          stroke="#271206"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        {/* Gold Rings & Collar */}
        <ellipse cx="40.5" cy="16.2" rx="1.6" ry="4.8" fill={`url(#${goldGradId})`} stroke="#78350F" strokeWidth="0.75" />
        <rect x="33.8" y="13.6" width="6.8" height="5.2" fill="#FEF08A" stroke="#92400E" strokeWidth="0.6" />
        <ellipse cx="33.5" cy="16.2" rx="1.2" ry="3.6" fill={`url(#${goldGradId})`} stroke="#78350F" strokeWidth="0.75" />
        {/* Pyramidal Socket */}
        <path d="M 27 12.4 L 32.5 13.6 V 18.8 L 27 20 Z" fill={`url(#${goldGradId})`} stroke="#78350F" strokeWidth="0.8" strokeLinejoin="round" />
        {/* Outer Dark Gold Beveled Blade Edge */}
        <path
          d="M 4 16.2 L 29 2 C 26 6 23 8 20 10 L 22 7 L 17 11.5 L 6 16.2 L 17 20.9 L 22 25.4 L 20 22.4 C 23 24.4 26 26.4 29 30.4 Z"
          fill={`url(#${bevelGradId})`}
          stroke="#451A03"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        {/* Main Golden Arrowhead Body with Recurved Barbs */}
        <path
          d="M 5 16.2 L 28 3.5 C 25.5 8 22 9.5 18 10 C 23.5 10.5 27 13.2 27 16.2 C 27 19.2 23.5 21.9 18 22.4 C 22 22.9 25.5 24.4 28 28.9 Z"
          fill={`url(#${goldGradId})`}
          stroke="#78350F"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Canonical Heart Cutout Near Tip */}
        <path
          d="M 8.2 16.2 C 9.5 14.8 11.8 13.8 13.6 14.6 C 14.8 15.1 15 16.2 14.2 16.2 C 15 16.2 14.8 17.3 13.6 17.8 C 11.8 18.6 9.5 17.6 8.2 16.2 Z"
          fill="#180E07"
          stroke="#451A03"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        {/* Center Split Seam Line & Eyelet Rivet */}
        <line x1="14.2" y1="16.2" x2="27" y2="16.2" stroke="#451A03" strokeWidth="0.85" />
        <circle cx="17.6" cy="16.2" r="1.1" fill="#180E07" stroke="#451A03" strokeWidth="0.6" />
        {/* Filigree Vine Scrollwork */}
        <g stroke="#92400E" strokeWidth="0.65" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.85">
          <path d="M 16 13.5 C 18 11.5 20.5 11 23 12 C 21.5 13 19 12.8 17.5 14" />
          <path d="M 19 11.5 C 20.5 9.5 23 8.5 24.5 9" />
          <path d="M 16 18.9 C 18 20.9 20.5 21.4 23 20.4 C 21.5 19.4 19 19.6 17.5 18.4" />
          <path d="M 19 20.9 C 20.5 22.9 23 23.9 24.5 23.4" />
        </g>
      </g>
    </g>
  );
}

function InlineJotaroBadge({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx="18" cy="18" r="13.5" fill="#18181B" stroke="#D99B00" strokeWidth="2" />
      <circle cx="18" cy="18" r="10.4" fill="none" stroke="#FFE27A" strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M 15.2 25.5 V 17.5 C 14.2 17.2 13.5 16.2 13.5 14.6 V 11.4 C 13.5 10.6 14.5 10.6 14.5 11.4 V 14.5 H 15.6 V 9.4 C 15.6 8.6 16.7 8.6 16.7 9.4 V 14.2 H 17.9 V 8.8 C 17.9 8 19 8 19 8.8 V 14.2 H 20.2 V 9.8 C 20.2 9 21.3 9 21.3 9.8 V 15.4 L 22.8 14 C 23.4 13.4 24.3 14.2 23.7 15 L 20.8 19.6 V 25.5 Z" fill="#F4B400" stroke="#78350F" strokeWidth="0.85" strokeLinejoin="round" />
    </g>
  );
}

export function StrandArtwork({ strandId }: { strandId: StrandId }) {
  switch (strandId) {
    case 'abm':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.4" />
          <rect x="16" y="16" width="54" height="44" rx="8" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.4" />
          <rect x="23" y="40" width="8" height="14" rx="2" fill="#8A5300" fillOpacity="0.32" />
          <rect x="35" y="32" width="8" height="22" rx="2" fill="#8A5300" fillOpacity="0.6" />
          <rect x="47" y="24" width="8" height="30" rx="2" fill="#5C3A21" />
          <path d="M22 36L38 26L52 19L64 22" stroke="#D99B00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Official Genshin Mora Coin (Enlarged & Clear) */}
          <image href="/assets/aistudio/360_b11e84cc.webp" x="72" y="14" width="48" height="48" />
        </svg>
      );
    case 'humss':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#F7EFE6" stroke="#5C3A21" strokeOpacity="0.24" />
          {/* Frieren Ancient Grimoire */}
          <rect x="12" y="17" width="52" height="41" rx="5" fill="#5C3A21" />
          <path d="M15 20C26 20 34 22 38 26V52C34 49 26 47 15 47V20Z" fill="#FFFDF9" stroke="#8A5300" strokeWidth="1.2" />
          <path d="M61 20C50 20 42 22 38 26V52C42 49 50 47 61 47V20Z" fill="#FFFDF9" stroke="#8A5300" strokeWidth="1.2" />
          <path d="M12 23V17H18M64 23V17H58" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" />
          <path d="M38 48V61L41 58.5L44 61V48" fill="#DC2626" />
          <path d="M20 28H32M20 34H31M20 40H29M44 28H56M44 34H55" stroke="#D99B00" strokeWidth="1.7" strokeLinecap="round" />
          {/* Attack on Titan Wings of Freedom Crest (Enlarged & Bold) */}
          <InlineAotWings x={68} y={7} scale={1.4} />
        </svg>
      );
    case 'stem':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.4" />
          {/* Golden Ratio Spin Orbits + Gyro Zeppeli Steel Ball (Enlarged) */}
          <ellipse cx="40" cy="38" rx="27" ry="11" transform="rotate(28 40 38)" stroke="#5C3A21" strokeWidth="1.6" />
          <ellipse cx="40" cy="38" rx="27" ry="11" transform="rotate(-28 40 38)" stroke="#D99B00" strokeWidth="1.6" />
          <InlineSteelBall x={18} y={15} scale={1.38} />
          {/* Dr. Stone Kingdom of Science Reference (Senku's Green Nitric Acid Flask & E=mc² - Enlarged) */}
          <InlineDrStoneFlask x={74} y={7} scale={1.45} />
        </svg>
      );
    case 'he':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FBF3E4" stroke="#D99B00" strokeOpacity="0.4" />
          {/* Chef Toque */}
          <path d="M19 36C15 36 12.8 32.5 13.5 28.5C14.2 24.5 17.5 22.8 21 23.6C22.8 19.5 29.5 19.5 31.2 23.6C34.8 22.8 38 24.5 38.8 28.5C39.5 32.5 37.2 36 33.2 36H19Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <rect x="18" y="36" width="16" height="14" rx="3" fill="#5C3A21" />
          <path d="M21 42.5H31" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" />
          {/* Spirited Away No-Face (Enlarged) */}
          <InlineNoFace x={34} y={8} scale={1.28} />
          {/* One Piece Sanji Chef Motif (Enlarged) */}
          <InlineSanjiChef x={74} y={6} scale={1.48} />
        </svg>
      );
    case 'ict':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#F3EAE0" stroke="#5C3A21" strokeOpacity="0.24" />
          <rect x="13" y="17" width="52" height="42" rx="8" fill="#231710" stroke="#5C3A21" strokeWidth="1.5" />
          <circle cx="20" cy="24" r="2.2" fill="#EF4444" />
          <circle cx="27" cy="24" r="2.2" fill="#F4B400" />
          <circle cx="34" cy="24" r="2.2" fill="#4ADE80" />
          <path d="M26 35L20 40L26 45M40 35L46 40L40 45M35 33L31 47" stroke="#F4B400" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Saiki K. Green Glasses (Enlarged) */}
          <InlineSaikiKGlasses x={70} y={6} rotate={-4} scale={1.42} />
          {/* Pochita Mascot (Enlarged) */}
          <g transform="translate(76, 36) scale(1.25)">
            <path d="M1 8.5L9 6.5V12.5L1 10.5C0 10 0 9 1 8.5Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
            <path d="M10.5 5.5V2C10.5 0.6 19.5 0.6 19.5 2V5.5" stroke="#231710" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="7.5" y="5" width="16.5" height="12.5" rx="6" fill="#F97316" stroke="#9A3412" strokeWidth="1.3" />
            <circle cx="14.5" cy="10.2" r="1.9" fill="#231710" />
            <circle cx="13.9" cy="9.6" r="0.6" fill="#FFFFFF" />
            <path d="M11 13.5C12 14.3 13 14.3 14 13.5" stroke="#231710" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M24 11L27 9" stroke="#231710" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="28.5" cy="8" r="1.9" fill="none" stroke="#EA580C" strokeWidth="1.3" />
          </g>
        </svg>
      );
    case 'sports':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.4" />
          {/* Haikyuu!! Red, White & Green Volleyball (Enlarged) */}
          <InlineHaikyuuVolleyball x={12} y={12} scale={1.45} />
          {/* Championship Trophy */}
          <path d="M60 21H74V31C74 36 71 39.5 67 39.5C63 39.5 60 36 60 31V21Z" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.8" />
          <path d="M60 24H55C55 29.5 56.8 32.5 60 32.5M74 24H79C79 29.5 77.2 32.5 74 32.5" stroke="#5C3A21" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M67 39.5V51M61 52H73" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />
          {/* Blue Lock Pentagonal Crest */}
          <circle cx="98" cy="38" r="14.5" fill="#0F172A" stroke="#1E40AF" strokeWidth="2" />
          <polygon points="98,28 107.5,34.8 104,45.8 92,45.8 88.5,34.8" fill="#1D4ED8" fillOpacity="0.4" stroke="#60A5FA" strokeWidth="1.3" />
          <polygon points="98,32.8 103.5,36.5 101.5,42.5 94.5,42.5 92.5,36.5" fill="#93C5FD" />
        </svg>
      );
    case 'gas':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FAF5FF" stroke="#7E22CE" strokeOpacity="0.25" />
          {/* JoJo 5-Pointed Birthmark & Menacing Marks (Enlarged) */}
          <InlineJoestarBirthmark x={8} y={10} rotate={-6} scale={1.45} />
          {/* Saiki K Limiters (Enlarged) */}
          <InlineSaikiKLimiters x={52} y={5} scale={1.38} />
          {/* Saiki K Coffee Jelly (Enlarged) */}
          <InlineSaikiKCoffeeJelly x={74} y={18} scale={1.45} />
        </svg>
      );
    case 'arts-design':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FDF2F8" stroke="#DB2777" strokeOpacity="0.28" />
          {/* Frieren Reference Staff (Enlarged) */}
          <InlineOrnateFrierenStaff x={6} y={6} rotate={-10} scale={1.62} />
          {/* Oshi no Ko Starry Eye */}
          <g transform="translate(48, 20)">
            <path d="M3.5 16C7 9.8 11.8 7 16 7C20.2 7 25 9.8 28.5 16C25 22.2 20.2 25 16 25C11.8 25 7 22.2 3.5 16Z" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="1.5" />
            <circle cx="16" cy="16" r="7.2" fill="#A855F7" stroke="#581C87" strokeWidth="1.2" />
            <circle cx="16" cy="16" r="5" fill="#EC4899" fillOpacity="0.6" />
            <path d="M16 10.2L17.6 14.4L21.8 16L17.6 17.6L16 21.8L14.4 17.6L10.2 16L14.4 14.4Z" fill="#FFFFFF" />
          </g>
          {/* Canonical JoJo Stand Arrow (Enlarged) */}
          <InlineStandArrow x={76} y={12} rotate={8} scale={1.48} />
        </svg>
      );
    case 'afa':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#F0FDF4" stroke="#16A34A" strokeOpacity="0.3" />
          {/* Frieren Blue-Moon Weed Flower (Enlarged) */}
          <InlineBlueMoonWeed x={10} y={8} scale={1.5} />
          <path d="M 52 52 C 58 38 68 32 82 32 C 74 44 65 53 52 52 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
          <path d="M 60 44 C 66 28 78 20 92 22 C 84 36 74 46 60 44 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="1.3" />
          {/* Gyro Zeppeli Steel Ball (Enlarged) */}
          <InlineSteelBall x={74} y={12} scale={1.4} />
        </svg>
      );
    case 'ia':
      return (
        <svg
          viewBox="0 0 132 76"
          fill="none"
          aria-hidden="true"
          className="h-[72px] w-32 mx-auto transition-transform duration-200 group-hover:scale-[1.04]"
        >
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#F1F5F9" stroke="#334155" strokeOpacity="0.28" />
          {/* Drafting Gear */}
          <circle cx="30" cy="38" r="14" fill="#FFFDF9" stroke="#334155" strokeWidth="2" />
          <circle cx="30" cy="38" r="5.5" fill="#F4B400" stroke="#334155" strokeWidth="1.6" />
          <path d="M 30 20 V 24 M 30 52 V 56 M 12 38 H 16 M 44 38 H 48 M 18 26 L 21 29 M 39 47 L 42 50 M 42 26 L 39 29 M 21 47 L 18 50" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
          {/* Jotaro Cap Golden Badge (Enlarged) */}
          <InlineJotaroBadge x={46} y={10} scale={1.45} />
          {/* Canonical JoJo Stand Arrow (Enlarged) */}
          <InlineStandArrow x={78} y={10} rotate={-5} scale={1.45} />
        </svg>
      );
  }
}

export function ShowcaseArtwork({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.28" />
          {/* Layered Academic Track & Cluster Portfolio Cards */}
          <rect x="18" y="22" width="112" height="86" rx="12" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <rect x="18" y="22" width="112" height="22" rx="10" fill="#5C3A21" />
          <circle cx="30" cy="33" r="3" fill="#F4B400" />
          <path d="M40 33H110" stroke="#FDF6EC" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="27" y="52" width="44" height="20" rx="5" fill="#F4B400" />
          <rect x="77" y="52" width="44" height="20" rx="5" fill="#FAF4E8" stroke="#5C3A21" strokeWidth="1.2" />
          <rect x="27" y="78" width="44" height="20" rx="5" fill="#FAF4E8" stroke="#D99B00" strokeWidth="1.2" />
          <rect x="77" y="78" width="44" height="20" rx="5" fill="#8A5300" />
          <path d="M34 62H64M84 62H114M34 88H64" stroke="#5C3A21" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
          <path d="M84 88H114" stroke="#FFFDF9" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />

          {/* Ornate Frieren Crescent Staff & Ruby */}
          <g className="transition-transform duration-200 origin-[162px_52px] group-hover:scale-105">
            <InlineOrnateFrierenStaff x={137} y={14} rotate={-12} scale={1.35} />
          </g>

          {/* Attack on Titan Wings of Freedom Shield + Haikyuu Volleyball */}
          <g className="transition-transform duration-200 origin-[202px_40px] group-hover:-translate-y-1">
            <InlineWingsOfFreedom x={184} y={16} scale={1.22} />
          </g>
          <g className="transition-transform duration-200 origin-[196px_96px] group-hover:rotate-12">
            <InlineHaikyuuVolleyball x={172} y={68} scale={1.26} />
          </g>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#F4ECE2" stroke="#5C3A21" strokeOpacity="0.18" />
          <path d="M18 106H222" stroke="#5C3A21" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          <path d="M98 106L110 88H130L142 106" fill="#E7D8C3" />

          {/* University Hall Wings */}
          <rect x="34" y="58" width="44" height="48" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <rect x="162" y="58" width="44" height="48" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <path d="M30 58L56 44L78 58H30Z" fill="#8A5300" stroke="#5C3A21" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M162 58L184 44L210 58H162Z" fill="#8A5300" stroke="#5C3A21" strokeWidth="1.5" strokeLinejoin="round" />
          {[42, 60, 170, 188].map((wx) => (
            <g key={wx}>
              <path d={`M${wx} 74C${wx} 70 ${wx + 10} 70 ${wx + 10} 74V84H${wx}V74Z`} fill="#5C3A21" fillOpacity="0.22" stroke="#5C3A21" strokeWidth="1" />
              <rect x={wx} y="90" width="10" height="8" rx="1.5" fill="#5C3A21" fillOpacity="0.18" />
            </g>
          ))}

          {/* Central Classical University Hall & Clock */}
          <rect x="76" y="46" width="88" height="60" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2" />
          <path d="M68 46L120 20L172 46H68Z" fill="#5C3A21" stroke="#3A2312" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="120" cy="36" r="7" fill="#F4B400" stroke="#FFFDF9" strokeWidth="1.2" />
          <path d="M120 32.5V36L122.5 37.5" stroke="#5C3A21" strokeWidth="1.4" strokeLinecap="round" />
          {[84, 96, 140, 152].map((cx) => (
            <rect key={cx} x={cx} y="52" width="4.5" height="54" fill="#EFE4D2" stroke="#5C3A21" strokeWidth="1" />
          ))}
          <path d="M107 106V73C107 65 133 65 133 73V106H107Z" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.6" />
          <line x1="120" y1="67" x2="120" y2="106" stroke="#5C3A21" strokeWidth="1.4" />
          <rect x="102" y="102" width="36" height="4" rx="1" fill="#8A5300" />

          {/* Faithful 5-Petal White-Throat Blue-Moon Weed Flowers flanking Courtyard */}
          <InlineBlueMoonWeed x={9} y={72} scale={1.16} />
          <InlineBlueMoonWeed x={193} y={72} scale={1.16} />

          {/* Luffy Straw Hat perched playfully above Left Wing + No-Face Scholar badge Right Wing */}
          <InlineStrawHat x={30} y={8} rotate={-12} scale={1.22} />
          <InlineNoFace x={170} y={10} scale={1.12} />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.28" />
          <path d="M34 94C74 94 88 50 124 50C156 50 170 90 204 90" stroke="#D99B00" strokeWidth="4.6" strokeLinecap="round" strokeDasharray="8 6" />

          {/* Gyro Zeppeli Steel Ball Origin */}
          <g className="transition-transform duration-300 origin-[34px_92px] group-hover:rotate-45">
            <InlineSteelBall x={14} y={72} scale={1.16} />
          </g>

          {/* Philippine Jeepney with Frieren Trunk on Roof */}
          <g className="transition-transform duration-200 group-hover:translate-x-1.5">
            <rect x="96" y="16" width="24" height="12" rx="2.5" fill="#8A5300" stroke="#3A2312" strokeWidth="1.3" />
            <path d="M102 16V28M114 16V28" stroke="#F4B400" strokeWidth="1.6" />
            <path d="M104 16V13.5H112V16" stroke="#3A2312" strokeWidth="1.4" />
            <path d="M78 31C78 28.5 80 27 83 27H141C144 27 146 29 147 32L153 43H78V31Z" fill="#5C3A21" stroke="#3A2312" strokeWidth="1.3" />
            <rect x="131" y="29" width="12" height="5" rx="1.5" fill="#F4B400" />
            <rect x="78" y="42" width="60" height="22" rx="3" fill="#5C3A21" />
            <path d="M138 43H155C158 43 160 45 160 48V61C160 63 158 64 155 64H138V43Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.3" />
            <rect x="84" y="34" width="14" height="9" rx="1.5" fill="#FFFDF9" />
            <rect x="102" y="34" width="14" height="9" rx="1.5" fill="#FFFDF9" />
            <rect x="120" y="34" width="14" height="9" rx="1.5" fill="#F4B400" />
            <path d="M78 52H159" stroke="#F4B400" strokeWidth="2.6" />
            <circle cx="158" cy="54" r="2.6" fill="#FEF08A" stroke="#8A5300" strokeWidth="0.9" />
            <circle cx="94" cy="66" r="6" fill="#231710" />
            <circle cx="94" cy="66" r="2.5" fill="#E2E8F0" />
            <circle cx="144" cy="66" r="6" fill="#231710" />
            <circle cx="144" cy="66" r="2.5" fill="#E2E8F0" />
          </g>

          {/* Mid-Path Official Genshin Mora Coin + JoJo Stand Arrow */}
          <image href="/assets/aistudio/360_b11e84cc.webp" x="134" y="73" width="36" height="36" />
          <InlineStandArrow x={154} y={18} rotate={18} scale={1.18} />

          {/* Saiki K. Green Glasses & Campus Destination Pin */}
          <InlineSaikiKGlasses x={184} y={10} rotate={-8} scale={1.22} />
          <g className="transition-transform duration-200 group-hover:-translate-y-1">
            <ellipse cx="204" cy="97" rx="11" ry="3.2" fill="#8A5300" fillOpacity="0.16" stroke="#D99B00" strokeWidth="1.1" />
            <path d="M204 56C195.7 56 189 62.7 189 71C189 81.2 204 94 204 94C204 94 219 81.2 219 71C219 62.7 212.3 56 204 56Z" fill="#5C3A21" stroke="#3A2312" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="204" cy="70.5" r="7.5" fill="#F4B400" />
            <polygon points="204,67 209,69.5 204,72 199,69.5" fill="#231710" />
            <path d="M201 71.2V73.2C201 73.2 202.5 74.2 204 74.2C205.5 74.2 207 73.2 207 73.2V71.2" stroke="#231710" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#F7EFE6" stroke="#5C3A21" strokeOpacity="0.18" />
          {/* Frieren Grimoire Checklist */}
          <rect x="24" y="20" width="76" height="90" rx="10" fill="#5C3A21" />
          <rect x="31" y="26" width="63" height="78" rx="6" fill="#FFFDF9" stroke="#F4B400" strokeWidth="1.3" />
          <path d="M24 28V20H32M92 20H100V28M24 102V110H32" stroke="#F4B400" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M42 42H83M42 55H78M42 68H74M42 81H68" stroke="#8A5300" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M75 104V117L79.5 113L84 117V104" fill="#DC2626" />

          {/* Saiki K Limiters & Coffee Jelly + Joestar Birthmark */}
          <g className="transition-transform duration-200 origin-[145px_42px] group-hover:scale-105">
            <InlineSaikiKLimiters x={118} y={10} rotate={-4} scale={1.28} />
          </g>
          <g className="transition-transform duration-200 origin-[145px_86px] group-hover:scale-105">
            <InlineJoestarBirthmark x={122} y={64} scale={1.22} />
          </g>

          {/* Straw Hat + Saiki K Coffee Jelly */}
          <InlineStrawHat x={176} y={12} rotate={8} scale={1.2} />
          <InlineSaikiKCoffeeJelly x={174} y={58} scale={1.26} />
        </svg>
      );
  }
}
