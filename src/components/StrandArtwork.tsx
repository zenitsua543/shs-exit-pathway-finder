'use client';

import { useId } from 'react';
import type { StrandId } from '../types/directory';

function InlineMoraCoin({ x, y, size = 48 }: { x: number; y: number; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const rimId = `in-mora-rim-${uid}`;
  const dishId = `in-mora-dish-${uid}`;
  const knotId = `in-mora-knot-${uid}`;
  const clipId = `in-mora-clip-${uid}`;
  const scale = size / 36;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={rimId} x1="12%" y1="10%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#FFFDE7" />
          <stop offset="28%" stopColor="#F4B400" />
          <stop offset="65%" stopColor="#D99B00" />
          <stop offset="100%" stopColor="#9A6008" />
        </linearGradient>
        <radialGradient id={dishId} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="52%" stopColor="#E0A106" />
          <stop offset="100%" stopColor="#854D0E" />
        </radialGradient>
        <linearGradient id={knotId} x1="18%" y1="12%" x2="84%" y2="88%">
          <stop offset="0%" stopColor="#FFF7B2" />
          <stop offset="42%" stopColor="#F4B400" />
          <stop offset="100%" stopColor="#B47209" />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx="18" cy="18" r="13.2" />
        </clipPath>
      </defs>
      <circle cx="18" cy="18" r="16.4" fill={`url(#${rimId})`} stroke="#6B3E07" strokeWidth="1.15" />
      <path d="M 4.4 13.6 A 14.5 14.5 0 0 1 13.6 4.4" stroke="#FFFFFF" strokeOpacity="0.88" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M 22.8 31.4 A 14.5 14.5 0 0 0 28.6 26.8" stroke="#FFFBEB" strokeOpacity="0.72" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="18" cy="18" r="13.2" fill={`url(#${dishId})`} stroke="#784606" strokeWidth="0.95" />
      <g clipPath={`url(#${clipId})`}>
        <polygon points="18,6.2 28.2,23.8 7.8,23.8" fill={`url(#${knotId})`} stroke="#784606" strokeWidth="0.95" strokeLinejoin="round" />
        <polygon points="18,29.8 7.8,12.2 28.2,12.2" fill={`url(#${knotId})`} stroke="#784606" strokeWidth="0.95" strokeLinejoin="round" />
      </g>
      {[0, 120, 240].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 18 18.4)`}>
          <path
            fillRule="evenodd"
            d="M 18 3.6 C 23.6 7.5 23.8 14.8 18 18.8 C 12.2 14.8 12.4 7.5 18 3.6 Z M 18 6.9 C 15.1 9.5 15 13.7 18 16.2 C 21 13.7 20.9 9.5 18 6.9 Z"
            fill={`url(#${knotId})`}
            stroke="#6B3E07"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </g>
      ))}
      {[0, 120, 240].map((deg) => (
        <g key={`over-${deg}`} transform={`rotate(${deg} 18 18.4)`}>
          <path d="M 21.8 12.6 C 21.4 15 20.2 17.1 18 18.8" stroke="#6B3E07" strokeWidth="4.2" strokeLinecap="butt" />
          <path d="M 22.1 12.1 C 21.6 14.8 20.3 17.1 17.6 19.1" stroke={`url(#${knotId})`} strokeWidth="2.55" strokeLinecap="butt" />
        </g>
      ))}
    </g>
  );
}

function InlineAotWings({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <InlineWingsOfFreedom x={x} y={y} scale={scale} />;
}

function InlineSanjiChef({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M 18 22 C 20.2 16 19.2 10.6 25.5 5.4 C 24.6 10.6 27.6 14 25.2 19.2 C 28 16.8 29.8 14.2 30.2 11.5 C 32.5 16.8 29.4 23.6 23.2 25.2 Z"
        fill="#FB923C"
        stroke="#C2410C"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M 8.5 24.5 L 15.8 21.2 L 19 25.8 L 28.4 26.2 C 29.8 26.4 30.4 28.8 28.8 30.2 C 24.8 31.8 14.5 32.2 8.2 30 Z"
        fill="#18181B"
        stroke="#09090B"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M 15.6 21.5 L 17.4 24.8 L 19.2 22" stroke="#F8FAFC" strokeWidth="1.15" strokeLinecap="round" />
      <path
        d="M 6.8 15.2 C 9.2 11 15.4 9.8 18.2 13 C 19.8 14.8 18.6 18.2 15.6 17.6 C 13.6 17.2 13.5 14.8 15 14.2 C 16 13.8 16.8 14.7 16.2 15.5"
        stroke="#D99B00"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </g>
  );
}

function InlineDrStoneFlask({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 13.5 5 H 22.5 M 15.8 5 V 11.2 L 7.6 27.2 C 6.8 29.2 8.6 31.2 11.6 31.2 H 24.4 C 27.4 31.2 29.2 29.2 28.4 27.2 L 20.2 11.2 V 5" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.55" strokeLinejoin="round" />
      <path d="M 9.2 25.2 C 12.2 23.6 23.8 23.6 26.8 25.2 C 27.8 28 25.2 29.6 18 29.6 C 10.8 29.6 8.2 28 9.2 25.2 Z" fill="#22C55E" fillOpacity="0.92" />
      <circle cx="15" cy="26.8" r="1" fill="#DCFCE7" />
      <circle cx="20.6" cy="27.4" r="0.8" fill="#DCFCE7" />
      <circle cx="18" cy="22.4" r="0.9" fill="#4ADE80" />
      <text x="18" y="20" fill="#0F172A" fontSize="6.4" fontWeight="bold" fontFamily="monospace" textAnchor="middle">E=mc²</text>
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
      <path
        d="M 5.4 4.8 H 30.6 V 27.3 L 18 33.1 L 5.4 27.3 Z"
        fill="#FFFFFF"
        stroke="#52525B"
        strokeWidth="0.65"
        strokeLinejoin="round"
      />
      <g fill="#C4C7CE" stroke="#52525B" strokeWidth="0.38" strokeLinejoin="round">
        <rect x="6.4" y="5.8" width="10.9" height="9.2" />
        <rect x="18.7" y="5.8" width="10.9" height="9.2" />
        <path d="M 6.4 16.5 H 17.3 V 31.1 L 6.4 26.2 Z" />
        <path d="M 18.7 16.5 H 29.6 V 26.2 L 18.7 31.1 Z" />
      </g>
      <g fill="#00428A" stroke="#111827" strokeWidth="0.52" strokeLinejoin="round">
        <path d="M 20.8 29.5 L 22.9 29.4 L 26.3 32.5 Z" />
        <path d="M 7.8 2.9 C 9.4 3.9 11.4 5.4 13.0 7.1 L 12.6 8.3 C 10.6 6.8 9.0 5.3 7.8 2.9 Z" />
        <path d="M 6.2 6.2 C 8.3 7.1 10.6 8.6 12.7 10.5 L 12.3 11.9 C 10.0 10.2 8.0 8.5 6.2 6.2 Z" />
        <path d="M 5.9 9.7 C 8.2 10.3 10.7 11.6 13.0 13.4 L 12.6 14.8 C 10.1 13.2 7.8 11.8 5.9 9.7 Z" />
        <path d="M 6.2 12.7 C 8.7 13.1 11.2 14.3 13.5 16.0 L 13.1 17.4 C 10.5 15.9 8.1 14.6 6.2 12.7 Z" />
        <path d="M 6.3 16.3 C 8.8 16.4 11.4 17.4 13.8 18.9 L 13.4 20.3 C 10.8 19.0 8.3 17.9 6.3 16.3 Z" />
        <path d="M 6.9 19.4 C 9.3 19.5 11.8 20.3 14.0 21.6 L 13.6 22.9 C 11.2 21.8 8.9 20.9 6.9 19.4 Z" />
        <path d="M 7.7 22.4 C 9.9 22.3 12.1 23.0 14.1 24.1 L 13.7 25.2 C 11.5 24.5 9.5 23.7 7.7 22.4 Z" />
        <path d="M 8.8 25.0 C 10.7 24.9 12.5 25.4 14.2 26.3 L 13.7 27.3 C 12.0 26.8 10.2 26.1 8.8 25.0 Z" />
        <path d="M 10.3 27.4 C 11.7 27.2 13.1 27.5 14.2 28.2 L 13.4 29.4 C 12.2 29.0 11.2 28.4 10.3 27.4 Z" />
        <path d="M 13.4 7.3 C 15.2 8.7 16.8 10.2 18.1 11.6 L 16.2 13.3 C 14.9 11.6 13.8 9.9 13.0 8.5 Z" />
        <path d="M 13.1 10.7 C 14.5 11.8 15.6 13.0 16.2 13.8 L 15.2 15.3 C 14.3 14.0 13.4 12.9 12.7 12.1 Z" />
        <path d="M 13.4 13.6 C 14.4 14.5 15.0 15.3 15.5 16.0 L 15.0 17.5 C 14.2 16.4 13.6 15.6 13.0 15.0 Z" />
        <path d="M 13.8 16.3 C 14.5 17.1 14.9 17.8 15.3 18.5 L 14.9 20.0 C 14.3 19.1 13.9 18.3 13.4 17.6 Z" />
        <path d="M 14.1 19.1 C 14.6 19.9 14.9 20.6 15.2 21.2 L 14.8 22.7 C 14.3 21.9 14.0 21.1 13.7 20.4 Z" />
        <path d="M 14.2 21.8 C 14.6 22.5 14.8 23.1 15.0 23.7 L 14.6 25.1 C 14.2 24.4 14.0 23.7 13.8 23.0 Z" />
        <path d="M 14.3 24.4 C 14.6 25.0 14.8 25.6 14.9 26.2 L 14.3 27.6 C 14.0 26.8 13.9 26.1 13.8 25.3 Z" />
      </g>
      <g fill="#FFFFFF" stroke="#111827" strokeWidth="0.52" strokeLinejoin="round">
        <path d="M 28.5 3.1 C 26.7 4.4 24.8 6.1 23.3 8.0 L 23.6 9.5 C 25.4 7.8 27.1 6.0 28.5 3.1 Z" />
        <path d="M 30.1 6.4 C 27.9 7.6 25.7 9.3 23.8 11.3 L 24.1 12.7 C 26.3 11.0 28.3 9.1 30.1 6.4 Z" />
        <path d="M 30.5 9.8 C 28.2 10.6 25.7 12.2 23.6 14.1 L 23.9 15.6 C 26.3 13.8 28.6 12.1 30.5 9.8 Z" />
        <path d="M 30.1 12.8 C 27.7 13.4 25.2 14.8 23.0 16.7 L 23.3 18.1 C 25.8 16.5 28.2 15.0 30.1 12.8 Z" />
        <path d="M 30.0 16.5 C 27.5 16.8 24.9 17.9 22.6 19.6 L 22.9 21.0 C 25.5 19.6 27.9 18.3 30.0 16.5 Z" />
        <path d="M 29.4 19.6 C 27.0 19.8 24.5 20.8 22.2 22.2 L 22.5 23.5 C 24.9 22.4 27.4 21.2 29.4 19.6 Z" />
        <path d="M 28.6 22.6 C 26.3 22.6 23.9 23.4 21.7 24.6 L 22.0 25.8 C 24.3 25.0 26.7 24.0 28.6 22.6 Z" />
        <path d="M 27.4 25.2 C 25.3 25.2 23.2 25.8 21.2 26.7 L 21.5 27.8 C 23.6 27.2 25.7 26.4 27.4 25.2 Z" />
        <path d="M 25.9 27.5 C 24.1 27.5 22.3 27.9 20.6 28.6 L 20.9 29.5 C 22.8 29.2 24.4 28.6 25.9 27.5 Z" />
        <path d="M 23.0 8.3 C 21.4 9.7 19.8 11.2 18.6 12.6 L 18.9 14.3 C 20.4 12.7 21.9 11.1 23.3 9.7 Z" />
        <path d="M 23.5 11.6 C 21.8 13.0 20.1 14.4 18.8 15.8 L 19.1 17.4 C 20.6 15.8 22.2 14.3 23.8 13.0 Z" />
        <path d="M 23.3 14.4 C 21.6 15.7 19.9 17.0 18.5 18.3 L 18.8 19.8 C 20.4 18.3 22.0 16.9 23.6 15.8 Z" />
        <path d="M 22.7 17.0 C 21.0 18.1 19.4 19.3 18.1 20.5 L 18.4 21.9 C 20.0 20.6 21.5 19.4 23.0 18.3 Z" />
        <path d="M 22.3 19.8 C 20.6 20.8 19.1 21.8 17.8 22.9 L 18.1 24.2 C 19.7 23.1 21.2 22.0 22.6 21.2 Z" />
        <path d="M 21.9 22.4 C 20.3 23.2 18.8 24.1 17.5 25.0 L 17.8 26.2 C 19.3 25.3 20.8 24.4 22.2 23.7 Z" />
        <path d="M 21.4 24.8 C 19.9 25.4 18.5 26.1 17.3 26.9 L 17.5 27.9 C 19.0 27.2 20.3 26.6 21.7 26.0 Z" />
        <path d="M 20.9 26.9 C 19.5 27.3 18.3 27.8 17.1 28.4 L 17.3 29.4 C 18.7 29.0 19.9 28.5 21.2 28.0 Z" />
        <path d="M 18.3 12.9 C 17.1 14.1 16.1 15.3 15.4 16.4 L 15.5 18.2 C 16.4 17.1 17.4 15.9 18.6 14.6 Z" />
        <path d="M 18.4 16.1 C 17.2 17.2 16.1 18.3 15.3 19.3 L 15.2 20.9 C 16.2 19.8 17.3 18.8 18.6 17.6 Z" />
        <path d="M 18.1 18.6 C 16.9 19.6 15.8 20.6 15.0 21.6 L 14.9 23.1 C 15.9 22.1 17.0 21.1 18.2 20.0 Z" />
        <path d="M 17.7 20.8 C 16.5 21.7 15.5 22.7 14.7 23.6 L 14.5 25.0 C 15.5 24.1 16.7 23.1 17.9 22.1 Z" />
        <path d="M 17.4 23.1 C 16.2 23.9 15.2 24.7 14.4 25.5 L 14.1 26.8 C 15.2 26.0 16.3 25.2 17.6 24.4 Z" />
        <path d="M 17.1 25.2 C 15.9 25.8 14.9 26.5 14.0 27.2 L 13.6 28.4 C 14.8 27.8 16.0 27.1 17.3 26.4 Z" />
        <path d="M 16.8 27.0 C 15.6 27.5 14.5 28.0 13.5 28.6 L 12.9 29.7 C 14.3 29.3 15.6 28.7 17.0 28.1 Z" />
        <path d="M 16.9 28.5 C 15.1 28.9 13.6 29.4 12.6 30.1 L 9.8 32.8 L 14.8 30.2 C 15.9 29.7 16.8 29.5 20.4 29.5 L 20.3 28.6 C 18.9 28.7 17.8 28.6 16.9 28.5 Z" />
      </g>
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

export function StrandArtwork({ strandId }: { strandId: StrandId }) {
  const cls =
    'h-[76px] w-full max-w-[168px] mx-auto transition-transform duration-200 group-hover:scale-[1.03]';
  switch (strandId) {
    case 'abm':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.38" />
          <path d="M 14 14 H 20 M 14 14 V 20 M 138 64 H 132 M 138 64 V 58" stroke="#B8741A" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
          {/* Two-tone Ledger & Equity Growth Card */}
          <rect x="16" y="15" width="76" height="48" rx="8" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.35" />
          <path d="M 16 24 H 92" stroke="#5C3A21" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="22.5" cy="19.5" r="1.4" fill="#D99B00" />
          <circle cx="27.5" cy="19.5" r="1.4" fill="#5C3A21" fillOpacity="0.35" />
          <path d="M 24 32 H 84 M 24 41 H 84 M 24 50 H 84" stroke="#E5D8C4" strokeWidth="0.8" strokeDasharray="2 2.5" />
          <rect x="26" y="44" width="10" height="13" rx="2" fill="#E8C678" stroke="#8A5300" strokeWidth="0.9" />
          <rect x="41" y="37" width="10" height="20" rx="2" fill="#D99B00" stroke="#784606" strokeWidth="0.9" />
          <rect x="56" y="29" width="10" height="28" rx="2" fill="#5C3A21" stroke="#3A2312" strokeWidth="0.9" />
          <path d="M 71 42 L 77 33 L 84 36" stroke="#8A5300" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="77" cy="33" r="2.2" fill="#F4B400" stroke="#3A2312" strokeWidth="0.9" />
          <path d="M 24 40 L 46 31 L 61 24.5 L 77 33" stroke="#D99B00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Proportional Mora Coin Emblem */}
          <ellipse cx="118" cy="56.5" rx="11" ry="2.1" fill="#8A5300" fillOpacity="0.18" />
          <InlineMoraCoin x={104} y={24} size={28} />
        </svg>
      );
    case 'humss':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F8EFE7" stroke="#8C3B2B" strokeOpacity="0.26" />
          {/* Sculpted Scholar's Grimoire & Fountain Quill */}
          <rect x="14" y="17" width="66" height="45" rx="6" fill="#4A2B16" stroke="#2D190B" strokeWidth="1.15" />
          <path d="M 18 20 C 31 19 41 21 47 26 V 56 C 41 52 31 50 18 51 Z" fill="#FFFDF9" stroke="#8A5300" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 76 20 C 63 19 53 21 47 26 V 56 C 53 52 63 50 76 51 Z" fill="#FAF2E4" stroke="#8A5300" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 23 27 H 39 M 23 33 H 38 M 23 39 H 35 M 54 27 H 70 M 54 33 H 68" stroke="#C48829" strokeWidth="1.4" strokeLinecap="round" />
          {/* Ribbon Bookmark + Brass Corner Caps */}
          <path d="M 44 54 V 66 L 47 63.2 L 50 66 V 54 Z" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.7" />
          <path d="M 14 24 V 17 H 21 M 80 24 V 17 H 73" stroke="#F4B400" strokeWidth="1.8" strokeLinecap="round" />
          {/* Fountain Pen Nib Accent */}
          <path d="M 70 43 L 82 26 L 85 28.5 L 73 45.5 L 68 47 Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="75.5" cy="37" r="1.2" fill="#D99B00" />
          {/* Proportional Wings of Freedom */}
          <InlineAotWings x={96} y={20} scale={1.04} />
        </svg>
      );
    case 'stem':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F3F5EC" stroke="#166534" strokeOpacity="0.28" />
          {/* Lab Bench Grid Line */}
          <path d="M 16 61 H 136" stroke="#166534" strokeOpacity="0.22" strokeWidth="1.1" strokeLinecap="round" />
          {/* Precision Astrolabe Orbits */}
          <circle cx="52" cy="38" r="24" stroke="#166534" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2.5 3.5" />
          <ellipse cx="52" cy="38" rx="30" ry="11.5" transform="rotate(26 52 38)" stroke="#3F6212" strokeWidth="1.3" />
          <ellipse cx="52" cy="38" rx="30" ry="11.5" transform="rotate(-26 52 38)" stroke="#D99B00" strokeWidth="1.3" />
          <circle cx="27" cy="24" r="2.2" fill="#16A34A" stroke="#14532D" strokeWidth="0.8" />
          <circle cx="77" cy="52" r="2.2" fill="#F4B400" stroke="#784606" strokeWidth="0.8" />
          {/* Proportional Steel Ball & Dr. Stone Flask */}
          <InlineSteelBall x={34} y={20} scale={0.96} />
          <InlineDrStoneFlask x={96} y={20} scale={1.06} />
        </svg>
      );
    case 'he':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#FAF1E3" stroke="#9A4D08" strokeOpacity="0.3" />
          <path d="M 14 60 H 138" stroke="#9A4D08" strokeOpacity="0.2" strokeWidth="1.1" strokeLinecap="round" />
          {/* Pleated Chef Toque + Copper Saucepan / Whisk Accent */}
          <g transform="translate(14, 15)">
            <path
              d="M 10 23 C 5 23 2.5 18.5 3.6 13.8 C 4.6 9.5 8.8 7.5 12.6 8.5 C 14.8 3.6 23.2 3.6 25.4 8.5 C 29.2 7.5 33.4 9.5 34.4 13.8 C 35.5 18.5 33 23 28 23 Z"
              fill="#FFFDF9"
              stroke="#5C3A21"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <path d="M 12 10.5 L 13.5 20.5 M 19 8.5 V 20.5 M 26 10.5 L 24.5 20.5" stroke="#D6C4AA" strokeWidth="1.1" strokeLinecap="round" />
            <rect x="9.5" y="23" width="19" height="14" rx="2.5" fill="#5C3A21" stroke="#3A2312" strokeWidth="1.15" />
            <path d="M 9.5 27.5 H 28.5" stroke="#F4B400" strokeWidth="1.8" />
            <path d="M 33 34 C 35 28 39 24 44 21 M 38 25 C 40 22 43 22 44.5 24.5 C 42 28 38.5 28.5 38 25 Z" stroke="#9A4D08" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Silver Serving Cloche + Sanji Chef */}
          <g transform="translate(66, 20)">
            <circle cx="18" cy="18" r="14.5" fill="#FFFDF9" stroke="#9A4D08" strokeOpacity="0.28" strokeWidth="1.2" />
            <circle cx="18" cy="11.5" r="2.2" fill="#F4B400" stroke="#5C3A21" strokeWidth="1" />
            <path d="M 7.5 23 C 7.5 16.5 12 13 18 13 C 24 13 28.5 16.5 28.5 23 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 11.5 19 C 12 16.5 14 15.2 16 14.8" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
            <rect x="6" y="23" width="24" height="3.2" rx="1.5" fill="#8A5300" stroke="#5C3A21" strokeWidth="1" />
          </g>
          <InlineSanjiChef x={103} y={19} scale={1.04} />
        </svg>
      );
    case 'ict':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F3EFEA" stroke="#1E40AF" strokeOpacity="0.26" />
          {/* Architectural Terminal Window + Circuit Traces */}
          <path d="M 10 30 H 16 M 10 38 H 16 M 10 46 H 16" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="16" y="15" width="68" height="48" rx="8" fill="#1E140E" stroke="#3A2312" strokeWidth="1.4" />
          <path d="M 16 26 H 84" stroke="#3A2312" strokeWidth="1.2" />
          <circle cx="24" cy="20.5" r="2" fill="#EF4444" />
          <circle cx="31" cy="20.5" r="2" fill="#F4B400" />
          <circle cx="38" cy="20.5" r="2" fill="#4ADE80" />
          <path d="M 34 36 L 26.5 42.5 L 34 49 M 52 36 L 59.5 42.5 L 52 49 M 45 34 L 41 51" stroke="#F4B400" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 65 40 H 76 M 65 46 H 73" stroke="#60A5FA" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
          {/* Connected Network Topology + Gold Microchip Node */}
          <path d="M 96 24 H 136 M 116 14 V 60 M 96 42 H 136" stroke="#3B82F6" strokeOpacity="0.32" strokeWidth="1.2" />
          <rect x="103" y="25" width="26" height="26" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.3" />
          <rect x="108" y="30" width="16" height="16" rx="2.5" fill="#F4B400" stroke="#784606" strokeWidth="1" />
          <circle cx="116" cy="38" r="2.8" fill="#1E140E" />
          <path d="M 109 21 V 25 M 116 21 V 25 M 123 21 V 25 M 109 51 V 55 M 116 51 V 55 M 123 51 V 55 M 99 31 H 103 M 99 38 H 103 M 99 45 H 103 M 129 31 H 133 M 129 38 H 133 M 129 45 H 133" stroke="#64748B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'sports':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F7F0EA" stroke="#991B1B" strokeOpacity="0.26" />
          {/* Curved Track Lanes Horizon */}
          <path d="M 12 58 Q 76 47 140 58" stroke="#DC2626" strokeOpacity="0.22" strokeWidth="1.4" />
          <path d="M 16 63 Q 76 54 136 63" stroke="#1E3A8A" strokeOpacity="0.2" strokeWidth="1.2" />
          {/* Sculpted Two-Tone Championship Trophy */}
          <g transform="translate(56, 15)">
            <path d="M 11 6 H 29 V 18 C 29 24.5 25 29 20 29 C 15 29 11 24.5 11 18 Z" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 20 6 H 29 V 18 C 29 24.5 25 29 20 29 Z" fill="#D99B00" fillOpacity="0.55" />
            <path d="M 11 10 H 6 C 5.5 16.5 7.5 20.5 11 21 M 29 10 H 34 C 34.5 16.5 32.5 20.5 29 21" stroke="#5C3A21" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 20 29 V 39" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="12" y="39" width="16" height="6" rx="1.5" fill="#5C3A21" />
            <rect x="15" y="41" width="10" height="2" rx="1" fill="#F4B400" />
          </g>
          {/* Proportional Haikyuu Volleyball + Football Pentagon Emblem */}
          <InlineHaikyuuVolleyball x={16} y={20} scale={1.02} />
          <g transform="translate(104, 21)">
            <circle cx="17" cy="17" r="14" fill="#0F172A" stroke="#1E40AF" strokeWidth="1.7" />
            <polygon points="17,7.5 26,14 22.5,24.5 11.5,24.5 8,14" fill="#1D4ED8" fillOpacity="0.42" stroke="#60A5FA" strokeWidth="1.2" />
            <polygon points="17,12 22,15.6 20.2,21.4 13.8,21.4 12,15.6" fill="#93C5FD" />
          </g>
        </svg>
      );
    case 'gas':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F8F2E6" stroke="#8A5300" strokeOpacity="0.28" />
          {/* Multidisciplinary Compass & Folio Emblem */}
          <g transform="translate(14, 15)">
            <circle cx="24" cy="24" r="19" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.3" />
            <circle cx="24" cy="24" r="15" stroke="#D99B00" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2 3" />
            <path d="M 24 8 L 27.5 20.5 L 40 24 L 27.5 27.5 L 24 40 L 20.5 27.5 L 8 24 L 20.5 20.5 Z" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.15" strokeLinejoin="round" />
            <circle cx="24" cy="24" r="3" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1" />
          </g>
          {/* Open Multidisciplinary Folio + Bright Idea Bulb */}
          <g transform="translate(68, 22)">
            <path d="M 2 6 C 9 4 15 6 19 9 C 23 6 29 4 36 6 V 32 C 29 30 23 31 19 34 C 15 31 9 30 2 32 Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.25" strokeLinejoin="round" />
            <line x1="19" y1="9" x2="19" y2="34" stroke="#5C3A21" strokeWidth="1" />
            <path d="M 6 13 H 14 M 6 18 H 14 M 24 13 H 32 M 24 18 H 30" stroke="#D99B00" strokeWidth="1.4" strokeLinecap="round" />
          </g>
          <g transform="translate(110, 17)">
            <path d="M 14 6 C 8.5 6 4.5 10 4.5 15 C 4.5 18.6 6.8 21.4 8.5 23.6 V 26.5 H 19.5 V 23.6 C 21.2 21.4 23.5 18.6 23.5 15 C 23.5 10 19.5 6 14 6 Z" fill="#F4B400" stroke="#784606" strokeWidth="1.25" />
            <rect x="9.5" y="27" width="9" height="4" rx="1.4" fill="#5C3A21" />
            <path d="M 14 1.5 V 3.5 M 24.5 6 L 23 7.5 M 3.5 6 L 5 7.5 M 27 15 H 25 M 1 15 H 3" stroke="#D99B00" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'arts-design':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F7EFF8" stroke="#6D28D9" strokeOpacity="0.26" />
          {/* Minimalist Bezier Drafting Curve + Swatch Dots */}
          <path d="M 16 57 C 34 25 60 62 82 22" stroke="#6D28D9" strokeOpacity="0.38" strokeWidth="1.3" strokeDasharray="3 3" />
          <rect x="14" y="55" width="4" height="4" rx="0.8" fill="#FFFDF9" stroke="#6D28D9" strokeWidth="1.1" />
          <rect x="80" y="20" width="4" height="4" rx="0.8" fill="#FFFDF9" stroke="#6D28D9" strokeWidth="1.1" />
          <circle cx="114" cy="61" r="2.6" fill="#9333EA" />
          <circle cx="123" cy="61" r="2.6" fill="#EC4899" />
          <circle cx="132" cy="61" r="2.6" fill="#F4B400" />
          {/* Artist Wooden Palette & Brass Drafting Pen Nib */}
          <g transform="translate(18, 17)">
            <path d="M 21 3 C 10.5 3 3 10.5 3 20.5 C 3 30.5 10.5 37 21 37 C 25.5 37 28 34.8 28 32.2 C 28 30.2 26.5 29 26.5 27.2 C 26.5 25 28.5 23.6 31 23.6 H 34.5 C 37.8 23.6 40 21.2 40 17.8 C 40 9.4 31.4 3 21 3 Z" fill="#FDE68A" stroke="#5C3A21" strokeWidth="1.35" strokeLinejoin="round" />
            <circle cx="12" cy="15" r="3" fill="#DC2626" />
            <circle cx="21" cy="10.5" r="3" fill="#2563EB" />
            <circle cx="30" cy="14" r="3" fill="#9333EA" />
            <circle cx="12" cy="25" r="3" fill="#16A34A" />
            <circle cx="32.5" cy="29.5" r="2.8" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.1" />
          </g>
          <g transform="translate(88, 17)">
            <path d="M 22 4 L 36 18 L 21 38 L 15 32 Z" fill="#FFFDF9" stroke="#3B0764" strokeWidth="1.3" strokeLinejoin="round" />
            <line x1="28.5" y1="11" x2="18" y2="35" stroke="#6D28D9" strokeWidth="1.1" />
            <circle cx="22.5" cy="24" r="2.4" fill="#F4B400" stroke="#3B0764" strokeWidth="0.9" />
          </g>
        </svg>
      );
    case 'afa':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F3F6EC" stroke="#15803D" strokeOpacity="0.28" />
          {/* Botanical Terraced Leaf + Golden Wheat Stalk */}
          <path d="M 18 59 Q 44 54 74 59" stroke="#15803D" strokeOpacity="0.26" strokeWidth="1.2" strokeLinecap="round" />
          <g transform="translate(16, 15)">
            <path d="M 10 42 C 14 25 24 14 38 14 C 35 28 24 41 10 42 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 10 42 C 19 32 28 22 36 15" stroke="#DCFCE7" strokeWidth="1.1" strokeLinecap="round" />
            {/* Golden Grain Stalk */}
            <path d="M 38 42 V 14" stroke="#B45309" strokeWidth="1.35" strokeLinecap="round" />
            <ellipse cx="34.5" cy="28" rx="2.4" ry="4" transform="rotate(-28 34.5 28)" fill="#F4B400" stroke="#8A5300" strokeWidth="0.8" />
            <ellipse cx="41.5" cy="24" rx="2.4" ry="4" transform="rotate(28 41.5 24)" fill="#F4B400" stroke="#8A5300" strokeWidth="0.8" />
            <ellipse cx="34.5" cy="19" rx="2.2" ry="3.5" transform="rotate(-28 34.5 19)" fill="#F4B400" stroke="#8A5300" strokeWidth="0.8" />
          </g>
          {/* Proportional Blue-Moon Weed + Tilapia Aquaculture Crest */}
          <InlineBlueMoonWeed x={66} y={20} scale={1.04} />
          <g transform="translate(102, 22)">
            <path d="M 2 17 C 8 9 20 9 26 17 C 20 25 8 25 2 17 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.25" strokeLinejoin="round" />
            <path d="M 25.5 17 L 32 12 V 22 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.1" strokeLinejoin="round" />
            <circle cx="8.5" cy="15.5" r="1.3" fill="#FFFDF9" />
            <path d="M 4 29 Q 11 26 18 29 Q 25 32 32 29" stroke="#0284C7" strokeOpacity="0.5" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'ia':
      return (
        <svg viewBox="0 0 152 78" fill="none" aria-hidden="true" className={cls}>
          <rect x="4" y="4" width="144" height="70" rx="15" fill="#F9EFE8" stroke="#9A3412" strokeOpacity="0.28" />
          {/* Precision Machined Gear & Drafting Caliper Rule */}
          <g transform="translate(15, 16)">
            <rect x="2" y="38" width="44" height="7" rx="1.5" fill="#FFFDF9" stroke="#334155" strokeWidth="1.1" />
            <path d="M 9 38 V 41.5 M 16 38 V 42.5 M 23 38 V 41.5 M 30 38 V 42.5 M 37 38 V 41.5" stroke="#64748B" strokeWidth="1" />
            {/* 8-Tooth Machined Gear */}
            <path
              d="M 21 3 H 27 L 28.2 7.2 A 14 14 0 0 1 32 8.8 L 35.8 6.6 L 40 10.8 L 37.8 14.6 A 14 14 0 0 1 39.4 18.4 L 43.6 19.6 V 25.6 L 39.4 26.8 A 14 14 0 0 1 37.8 30.6 L 40 34.4 L 35.8 38.6 L 32 36.4 A 14 14 0 0 1 28.2 38 L 27 42.2 H 21 L 19.8 38 A 14 14 0 0 1 16 36.4 L 12.2 38.6 L 8 34.4 L 10.2 30.6 A 14 14 0 0 1 8.6 26.8 L 4.4 25.6 V 19.6 L 8.6 18.4 A 14 14 0 0 1 10.2 14.6 L 8 10.8 L 12.2 6.6 L 16 8.8 A 14 14 0 0 1 19.8 7.2 Z"
              fill="#FFFDF9"
              stroke="#334155"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="22.6" r="8.2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.1" />
            <circle cx="24" cy="22.6" r="4" fill="#F4B400" stroke="#334155" strokeWidth="1.15" />
          </g>
          {/* Steel Open-End Wrench + Industrial Circuit Bolt */}
          <g transform="translate(68, 20)">
            <path d="M 9 14 C 5 14 2.5 11 3.5 7 L 7 10.5 L 10.5 9.5 L 11.5 6 L 8 2.5 C 12 1.5 15 4 15 8.5 C 15 10 14.4 11.4 13.4 12.6 L 26 25.2 C 27.5 26.7 27.5 29 26 30.5 C 24.5 32 22.2 32 20.7 30.5 L 8.1 17.9 C 8.7 16.7 9 15.4 9 14 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="23.4" cy="27.8" r="1.4" fill="#475569" />
          </g>
          <g transform="translate(106, 20)">
            <circle cx="17" cy="17" r="14" fill="#FEF3C7" stroke="#9A3412" strokeWidth="1.3" />
            <path d="M 19 7 L 11 19 H 17 L 15 28 L 24 16 H 18 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.15" strokeLinejoin="round" />
          </g>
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

          {/* Graduation Mortarboard & Academic Merit Crest */}
          <g transform="translate(36, 12)">
            <polygon points="18,4 34,11 18,18 2,11" fill="#231710" stroke="#F4B400" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M 9 14.5 V 22 C 9 25 27 25 27 22 V 14.5" fill="#5C3A21" stroke="#3A2312" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M 31 12.5 V 22" stroke="#F4B400" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="31" cy="23" r="1.8" fill="#F4B400" />
          </g>
          <g transform="translate(174, 12)">
            <path d="M 6 6 H 28 V 18 C 28 24.5 17 29 17 29 C 17 29 6 24.5 6 18 Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M 17 9 L 19.3 14 H 24.5 L 20.3 17.2 L 21.8 22.4 L 17 19.2 L 12.2 22.4 L 13.7 17.2 L 9.5 14 H 14.7 Z" fill="#F4B400" stroke="#8A5300" strokeWidth="0.9" strokeLinejoin="round" />
          </g>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.28" />
          <path d="M36 94C74 94 88 50 124 50C156 50 170 90 204 90" stroke="#D99B00" strokeWidth="4.6" strokeLinecap="round" strokeDasharray="8 6" />

          {/* Clean GPS Origin Starting Pin */}
          <g className="transition-transform duration-200 group-hover:-translate-y-1">
            <ellipse cx="36" cy="96" rx="10" ry="3" fill="#8A5300" fillOpacity="0.18" stroke="#D99B00" strokeWidth="1" />
            <path d="M36 60C28.8 60 23 65.8 23 73C23 81.8 36 93.5 36 93.5C36 93.5 49 81.8 49 73C49 65.8 43.2 60 36 60Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="36" cy="72.5" r="5.5" fill="#16A34A" stroke="#14532D" strokeWidth="1.1" />
            <circle cx="36" cy="72.5" r="2" fill="#FFFDF9" />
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
            <circle cx="158" cy="54" r="2.6" fill="#FDE68A" stroke="#8A5300" strokeWidth="0.9" />
            <circle cx="94" cy="66" r="6" fill="#231710" />
            <circle cx="94" cy="66" r="2.5" fill="#E2E8F0" />
            <circle cx="144" cy="66" r="6" fill="#231710" />
            <circle cx="144" cy="66" r="2.5" fill="#E2E8F0" />
          </g>

          {/* Proportional Mora Fare Coin + 20% Student Discount Badge */}
          <InlineMoraCoin x={112} y={76} size={24} />
          <g transform="translate(174, 16)">
            <rect x="0" y="0" width="46" height="24" rx="8" fill="#16A34A" stroke="#14532D" strokeWidth="1.3" />
            <text x="23" y="15.5" fill="#FFFFFF" fontSize="10.5" fontWeight="bold" textAnchor="middle">-20%</text>
          </g>

          {/* Campus Destination Pin */}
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
          {/* Admission Requirements Checklist Card */}
          <rect x="18" y="20" width="68" height="90" rx="10" fill="#5C3A21" />
          <rect x="24" y="26" width="56" height="78" rx="6" fill="#FFFDF9" stroke="#F4B400" strokeWidth="1.2" />
          {[42, 58, 74, 90].map((cy, idx) => (
            <g key={cy}>
              <circle cx="34" cy={cy} r="4.2" fill={idx < 3 ? '#16A34A' : '#E7D8C3'} />
              {idx < 3 && (
                <path d={`M32 ${cy} L33.5 ${cy + 1.6} L36.3 ${cy - 1.5}`} stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              )}
              <path d={`M43 ${cy} H${72 - idx * 3}`} stroke="#8A5300" strokeOpacity="0.78" strokeWidth="2.1" strokeLinecap="round" />
            </g>
          ))}

          {/* Side-by-Side Course Comparison Cards */}
          <g className="transition-transform duration-200 origin-[130px_65px] group-hover:scale-[1.03]">
            <rect x="96" y="28" width="68" height="74" rx="9" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.4" />
            <rect x="103" y="36" width="24" height="30" rx="4" fill="#FEF7E0" stroke="#D99B00" strokeWidth="1.1" />
            <rect x="133" y="36" width="24" height="30" rx="4" fill="#FAF4E8" stroke="#5C3A21" strokeWidth="1.1" />
            <path d="M108 45 H122 M108 52 H119 M138 45 H152 M138 52 H149" stroke="#8A5300" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="104" y="75" width="52" height="6" rx="3" fill="#F4B400" />
            <rect x="104" y="86" width="38" height="5" rx="2.5" fill="#5C3A21" fillOpacity="0.35" />
          </g>

          {/* Mini White & Gold QR Poster Card */}
          <g className="transition-transform duration-200 origin-[196px_65px] group-hover:-translate-y-0.5">
            <rect x="174" y="22" width="46" height="86" rx="8" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.4" />
            <rect x="174" y="22" width="46" height="14" rx="6" fill="#5C3A21" />
            <path d="M183 29 H211" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" />
            <rect x="183" y="44" width="28" height="28" rx="3" fill="#FAF4E8" stroke="#5C3A21" strokeWidth="1.1" />
            <rect x="187" y="48" width="7" height="7" fill="#231710" />
            <rect x="200" y="48" width="7" height="7" fill="#231710" />
            <rect x="187" y="61" width="7" height="7" fill="#231710" />
            <rect x="197" y="58" width="4" height="4" fill="#D99B00" />
            <rect x="203" y="63" width="4" height="5" fill="#231710" />
            <path d="M185 82 H209 M189 90 H205" stroke="#8A5300" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
}
