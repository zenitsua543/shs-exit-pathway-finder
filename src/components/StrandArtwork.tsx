import { useId } from 'react';
import type { StrandId } from '../types/directory';

export function StrandArtwork({ strandId }: { strandId: StrandId }) {
  const uid = useId().replace(/:/g, '');
  const sbrGradId = `strand-sbr-${uid}`;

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
          {/* Ledger chart card */}
          <rect x="16" y="16" width="58" height="44" rx="8" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.4" />
          <rect x="24" y="40" width="9" height="14" rx="2" fill="#8A5300" fillOpacity="0.32" />
          <rect x="37" y="32" width="9" height="22" rx="2" fill="#8A5300" fillOpacity="0.6" />
          <rect x="50" y="24" width="9" height="30" rx="2" fill="#5C3A21" />
          <path d="M23 36L40 26L56 19L68 22" stroke="#D99B00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Inline Genshin Mora Coin stamped with ancient Triquetra */}
          <g transform="translate(81, 22)">
            <circle cx="16" cy="16" r="14.5" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="11" stroke="#8A5300" strokeOpacity="0.7" strokeWidth="1.2" />
            <path d="M16 8.3C19.6 11.7 19.6 17 16 20.4C12.4 17 12.4 11.7 16 8.3Z" stroke="#5C3A21" strokeWidth="1.65" strokeLinejoin="round" />
            <path d="M10 19.3C11.6 14.6 16.2 12.1 20.8 13.6C19.2 18.3 14.6 20.8 10 19.3Z" stroke="#5C3A21" strokeWidth="1.65" strokeLinejoin="round" />
            <path d="M22 19.3C17.4 20.8 12.8 18.3 11.2 13.6C15.8 12.1 20.4 14.6 22 19.3Z" stroke="#5C3A21" strokeWidth="1.65" strokeLinejoin="round" />
          </g>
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
          <rect x="16" y="17" width="60" height="41" rx="5" fill="#5C3A21" />
          <path d="M19 20C31 20 41 22 46 26V52C41 49 31 47 19 47V20Z" fill="#FFFDF9" stroke="#8A5300" strokeWidth="1.2" />
          <path d="M73 20C61 20 51 22 46 26V52C51 49 61 47 73 47V20Z" fill="#FFFDF9" stroke="#8A5300" strokeWidth="1.2" />
          <path d="M16 23V17H22M76 23V17H70" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" />
          <path d="M46 48V61L49 58.5L52 61V48" fill="#DC2626" />
          <path d="M25 28H39M25 34H38M25 40H36M53 28H67M53 34H66" stroke="#D99B00" strokeWidth="1.7" strokeLinecap="round" />
          {/* Triforce Wisdom crest */}
          <circle cx="99" cy="25" r="10.5" fill="#F4B400" stroke="#8A5300" strokeWidth="1.2" />
          <polygon points="99,18 102.3,24 95.7,24" fill="#5C3A21" />
          <polygon points="95.7,24 99,30 92.4,30" fill="#5C3A21" />
          <polygon points="102.3,24 105.6,30 99,30" fill="#5C3A21" />
          {/* Inline Frieren Blue-Moon Weed sprig */}
          <g transform="translate(86, 39)">
            <path d="M13 13V23M13 18.5C15.8 17.6 17.2 16 17.8 14.4" stroke="#15803D" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M13 2.5C15.1 5.1 15.1 8.4 13 11C10.9 8.4 10.9 5.1 13 2.5Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.1" />
            <path d="M5.2 8.2C8.3 7.5 11.1 9 12.2 11.7C9.1 12.4 6.4 10.9 5.2 8.2Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.1" />
            <path d="M20.8 8.2C19.6 10.9 16.9 12.4 13.8 11.7C14.9 9 17.7 7.5 20.8 8.2Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.1" />
            <circle cx="13" cy="11.2" r="1.7" fill="#FEF08A" />
          </g>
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
          <defs>
            <radialGradient id={sbrGradId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#065F46" />
            </radialGradient>
          </defs>
          <rect x="6" y="6" width="120" height="64" rx="16" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.4" />
          {/* Golden Ratio Spin orbits + inline Gyro Zeppeli Steel Ball */}
          <ellipse cx="44" cy="39" rx="25" ry="10.5" transform="rotate(28 44 39)" stroke="#5C3A21" strokeWidth="1.6" />
          <ellipse cx="44" cy="39" rx="25" ry="10.5" transform="rotate(-28 44 39)" stroke="#D99B00" strokeWidth="1.6" />
          <g transform="translate(29, 24)">
            <circle cx="15" cy="15" r="12.5" fill={`url(#${sbrGradId})`} stroke="#064E3B" strokeWidth="1.6" />
            <path d="M3.4 12.5C8.5 15.6 21.5 15.6 26.6 12.5" stroke="#FEF3C7" strokeWidth="1.35" strokeLinecap="round" />
            <path d="M5 19.8C9.8 17.2 20.2 17.2 25 19.8" stroke="#A7F3D0" strokeWidth="1.15" strokeLinecap="round" />
            <path d="M15 2.7C12.7 9 12.7 21 15 27.3" stroke="#ECFDF5" strokeOpacity="0.55" strokeWidth="1" />
            <circle cx="10.5" cy="8.7" r="2.1" fill="#ECFDF5" stroke="#065F46" strokeWidth="0.9" />
            <circle cx="19.5" cy="8.7" r="2.1" fill="#ECFDF5" stroke="#065F46" strokeWidth="0.9" />
            <circle cx="15" cy="21.8" r="2" fill="#FDE68A" stroke="#065F46" strokeWidth="0.9" />
            <circle cx="9" cy="17.2" r="1.5" fill="#A7F3D0" stroke="#065F46" strokeWidth="0.8" />
            <circle cx="21" cy="17.2" r="1.5" fill="#A7F3D0" stroke="#065F46" strokeWidth="0.8" />
          </g>
          {/* Chemistry flask + glowing Primogem crystal */}
          <path d="M91 27H103M94 27V36L84 54C83 56.5 84.8 59 87.5 59H106.5C109.2 59 111 56.5 110 54L100 36V27" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M87.5 49H106.5" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          <image href="/assets/aistudio/Item_Primogem_35004b4d.webp" x="88" y="9" width="18" height="18" />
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
          {/* Chef toque */}
          <path d="M21 36C16.5 36 14 32.5 14.8 28.5C15.6 24.5 19.2 22.8 23.2 23.6C25.2 19.5 32.8 19.5 34.8 23.6C38.8 22.8 42.4 24.5 43.2 28.5C44 32.5 41.5 36 37 36H21Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <rect x="20" y="36" width="18" height="14" rx="3" fill="#5C3A21" />
          <path d="M23.5 42.5H34.5" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" />
          {/* Domed Hospitality Cloche with floating Primogem above */}
          <image href="/assets/aistudio/Item_Primogem_35004b4d.webp" x="58" y="12" width="16" height="16" />
          <circle cx="66" cy="31" r="2.2" fill="#8A5300" />
          <path d="M50 48C50 38.5 57.2 32 66 32C74.8 32 82 38.5 82 48H50Z" fill="#F4B400" stroke="#8A5300" strokeWidth="1.4" />
          <path d="M47 52H85" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
          {/* Frieren strapped brown travel trunk neatly spaced on right */}
          <rect x="91" y="34" width="24" height="19" rx="3.2" fill="#8A5300" stroke="#3A2312" strokeWidth="1.4" />
          <path d="M97 34V53M109 34V53" stroke="#F4B400" strokeWidth="1.8" />
          <path d="M99 34V30.5H107V34" stroke="#3A2312" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="95.5" y="42" width="3" height="3.2" rx="0.8" fill="#FFFDF9" />
          <rect x="107.5" y="42" width="3" height="3.2" rx="0.8" fill="#FFFDF9" />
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
          {/* Terminal console */}
          <rect x="15" y="17" width="58" height="42" rx="8" fill="#231710" stroke="#5C3A21" strokeWidth="1.5" />
          <circle cx="23" cy="24" r="2.2" fill="#EF4444" />
          <circle cx="30" cy="24" r="2.2" fill="#F4B400" />
          <circle cx="37" cy="24" r="2.2" fill="#38BDF8" />
          <path d="M29 35L23 40L29 45M44 35L50 40L44 45M39 33L35 47" stroke="#F4B400" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* JJK Hollow Purple Limitless dual spheres overlapping */}
          <circle cx="94" cy="26.5" r="8.2" fill="#EF4444" fillOpacity="0.28" stroke="#EF4444" strokeWidth="1.2" />
          <circle cx="104" cy="26.5" r="8.2" fill="#38BDF8" fillOpacity="0.28" stroke="#0284C7" strokeWidth="1.2" />
          <circle cx="99" cy="26.5" r="6" fill="#9333EA" stroke="#F5D0FE" strokeWidth="1.3" />
          <circle cx="99" cy="26.5" r="2.3" fill="#FAF5FF" />
          {/* Unmistakable Mini Chainsaw Man Pochita Mascot */}
          <g transform="translate(82, 41)">
            {/* Chainsaw snout blade */}
            <path d="M1 8.5L9 6.5V12.5L1 10.5C0 10 0 9 1 8.5Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
            {/* Top handle */}
            <path d="M10.5 5.5V2C10.5 0.6 19.5 0.6 19.5 2V5.5" stroke="#231710" strokeWidth="1.8" strokeLinecap="round" />
            {/* Orange body */}
            <rect x="7.5" y="5" width="16.5" height="12.5" rx="6" fill="#F97316" stroke="#9A3412" strokeWidth="1.3" />
            <circle cx="14.5" cy="10.2" r="1.9" fill="#231710" />
            <circle cx="13.9" cy="9.6" r="0.6" fill="#FFFFFF" />
            <path d="M11 13.5C12 14.3 13 14.3 14 13.5" stroke="#231710" strokeWidth="1.1" strokeLinecap="round" />
            {/* Starter ring tail */}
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
          {/* Championship Trophy */}
          <path d="M31 20H55V31C55 37.6 49.6 43 43 43C36.4 43 31 37.6 31 31V20Z" fill="#F4B400" stroke="#5C3A21" strokeWidth="2" />
          <path d="M31 24H24C24 31 26.5 34.5 31 34.5M55 24H62C62 31 59.5 34.5 55 34.5" stroke="#5C3A21" strokeWidth="2" strokeLinecap="round" />
          <path d="M43 43V53M34 54H52" stroke="#5C3A21" strokeWidth="2.5" strokeLinecap="round" />
          {/* Blue Lock Pentagonal Stopwatch */}
          <circle cx="94" cy="39" r="16" fill="#0F172A" stroke="#1E40AF" strokeWidth="2.2" />
          <path d="M94 23V18M89 18H99" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="94,27 105,35 101,48 87,48 83,35" fill="#1D4ED8" fillOpacity="0.38" stroke="#60A5FA" strokeWidth="1.4" />
          <polygon points="94,32 100,36.5 97.7,43.5 90.3,43.5 88,36.5" fill="#93C5FD" />
          <path d="M94 39L101 31" stroke="#F4B400" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ShowcaseArtwork({ index }: { index: number }) {
  const uid = useId().replace(/:/g, '');
  const sbrShowGradId = `showcase-sbr-${uid}`;

  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.28" />
          {/* Layered Academic Track & Cluster Portfolio Cards */}
          <rect x="20" y="22" width="116" height="86" rx="12" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <rect x="20" y="22" width="116" height="22" rx="10" fill="#5C3A21" />
          <circle cx="32" cy="33" r="3" fill="#F4B400" />
          <path d="M42 33H112" stroke="#FDF6EC" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" />
          {/* Inner Cluster Mini-Cards */}
          <rect x="29" y="52" width="45" height="20" rx="5" fill="#F4B400" />
          <rect x="80" y="52" width="45" height="20" rx="5" fill="#FAF4E8" stroke="#5C3A21" strokeWidth="1.2" />
          <rect x="29" y="78" width="45" height="20" rx="5" fill="#FAF4E8" stroke="#D99B00" strokeWidth="1.2" />
          <rect x="80" y="78" width="45" height="20" rx="5" fill="#8A5300" />
          <path d="M36 62H67M87 62H118M36 88H67" stroke="#5C3A21" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
          <path d="M87 88H118" stroke="#FFFDF9" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />

          {/* Ornate Genshin Vision Frame + Radiant Gem on right */}
          <g className="transition-transform duration-200 origin-[182px_74px] group-hover:scale-105">
            <circle cx="182" cy="74" r="23" fill="#FFFDF9" stroke="#B88200" strokeWidth="3.2" />
            <circle cx="182" cy="74" r="18" stroke="#F4B400" strokeWidth="1.4" strokeDasharray="4 3" />
            <path d="M157 68L147 63L154 74L148 82L158 79M207 68L217 63L210 74L216 82L206 79" stroke="#B88200" strokeWidth="2" strokeLinejoin="round" fill="#F4B400" />
            <circle cx="182" cy="74" r="13" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
            <path d="M182 64C185 68 187 71.2 187 74.5C187 77.8 184.5 80.5 182 80.5C179.5 80.5 177 77.8 177 74.5C177 71.2 179 68 182 64Z" fill="#E0F2FE" />
          </g>

          {/* Inline Frieren Staff Head & Crimson Gem (contained cleanly inside top-right) */}
          <g transform="translate(148, 17) rotate(-14 14 14)">
            <path d="M14 18V27M11 18.5H17" stroke="#B88200" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 2.5C8.9 2.5 4.8 6.5 4.8 11.6C4.8 15.8 7.5 19.1 11.4 20C8.7 18.2 7.6 14.8 8.6 11.5C9.6 7.9 13.2 5.8 16.7 6.8C19.6 7.5 21.5 10.2 21.4 13.4C22.5 12.2 23.1 10.7 23.1 9.2C23.1 5.4 19 2.5 14 2.5Z" fill="#F4B400" stroke="#8A5300" strokeWidth="1.35" strokeLinejoin="round" />
            <circle cx="14.4" cy="12.2" r="3.8" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.15" />
            <circle cx="13.2" cy="11" r="1" fill="#FCA5A5" />
          </g>

          {/* Official Radiant Primogem */}
          <g className="transition-transform duration-200 group-hover:-translate-y-1">
            <image href="/assets/aistudio/Item_Primogem_35004b4d.webp" x="194" y="16" width="26" height="26" />
          </g>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#F4ECE2" stroke="#5C3A21" strokeOpacity="0.18" />
          {/* Sky & Campus Courtyard Horizon */}
          <path d="M18 106H222" stroke="#5C3A21" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          <path d="M98 106L110 88H130L142 106" fill="#E7D8C3" />

          {/* Grand Local University Campus Facade (Left Wing, Central Portico, Right Wing) */}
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

          {/* Central Classical University Hall & Bell Pediment */}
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

          {/* Clean Inline Blue-Moon Weed Blossoms flanking courtyard (no waypoint, no nested SVG) */}
          <g transform="translate(15, 81)">
            <path d="M10 13V24M10 19C12.5 18 14 16.5 14.5 14.8" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M10 3C12 5.6 12 8.8 10 11.4C8 8.8 8 5.6 10 3Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1" />
            <path d="M2.8 8.6C5.8 7.9 8.4 9.4 9.5 12C6.5 12.7 4 11.2 2.8 8.6Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1" />
            <path d="M17.2 8.6C16 11.2 13.5 12.7 10.5 12C11.6 9.4 14.2 7.9 17.2 8.6Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1" />
            <circle cx="10" cy="11.5" r="1.5" fill="#FEF08A" />
          </g>
          <g transform="translate(205, 81)">
            <path d="M10 13V24M10 19C7.5 18 6 16.5 5.5 14.8" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M10 3C12 5.6 12 8.8 10 11.4C8 8.8 8 5.6 10 3Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1" />
            <path d="M2.8 8.6C5.8 7.9 8.4 9.4 9.5 12C6.5 12.7 4 11.2 2.8 8.6Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1" />
            <path d="M17.2 8.6C16 11.2 13.5 12.7 10.5 12C11.6 9.4 14.2 7.9 17.2 8.6Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1" />
            <circle cx="10" cy="11.5" r="1.5" fill="#FEF08A" />
          </g>
          {/* Floating Gold Campus Pennants above side wings */}
          <path d="M56 44V34M56 34L65 37L56 40" stroke="#8A5300" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="#F4B400" />
          <path d="M184 44V34M184 34L193 37L184 40" stroke="#8A5300" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="#F4B400" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <defs>
            <radialGradient id={sbrShowGradId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#065F46" />
            </radialGradient>
          </defs>
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.28" />
          {/* Curved Transit Route Highway */}
          <path d="M34 94C74 94 88 50 124 50C156 50 170 90 204 90" stroke="#D99B00" strokeWidth="4.6" strokeLinecap="round" strokeDasharray="8 6" />

          {/* Origin: Inline Gyro Zeppeli Dimpled Steel Ball inside bounds */}
          <g className="transition-transform duration-300 origin-[34px_92px] group-hover:rotate-45">
            <g transform="translate(21, 79)">
              <circle cx="13" cy="13" r="12" fill={`url(#${sbrShowGradId})`} stroke="#064E3B" strokeWidth="1.5" />
              <path d="M2 10.5C6.8 13.5 19.2 13.5 24 10.5" stroke="#FEF3C7" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M3.5 17.2C8 14.8 18 14.8 22.5 17.2" stroke="#A7F3D0" strokeWidth="1.1" strokeLinecap="round" />
              <circle cx="8.8" cy="7.2" r="2" fill="#ECFDF5" stroke="#065F46" strokeWidth="0.85" />
              <circle cx="17.2" cy="7.2" r="2" fill="#ECFDF5" stroke="#065F46" strokeWidth="0.85" />
              <circle cx="13" cy="19.5" r="1.9" fill="#FDE68A" stroke="#065F46" strokeWidth="0.85" />
            </g>
          </g>

          {/* Classic Detailed Philippine Jeepney + Frieren Strapped Trunk on Roof */}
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

          {/* Mid-Path Inline Golden Mora Triquetra Fare Coin inside bounds */}
          <g transform="translate(141, 79)">
            <circle cx="12" cy="12" r="11" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.6" />
            <circle cx="12" cy="12" r="8.2" stroke="#8A5300" strokeOpacity="0.7" strokeWidth="1.1" />
            <path d="M12 6.2C14.7 8.8 14.7 12.8 12 15.4C9.3 12.8 9.3 8.8 12 6.2Z" stroke="#5C3A21" strokeWidth="1.35" strokeLinejoin="round" />
            <path d="M7.4 14.6C8.6 11 12.1 9.1 15.6 10.2C14.4 13.8 10.9 15.7 7.4 14.6Z" stroke="#5C3A21" strokeWidth="1.35" strokeLinejoin="round" />
            <path d="M16.6 14.6C13.1 15.7 9.6 13.8 8.4 10.2C11.9 9.1 15.4 11 16.6 14.6Z" stroke="#5C3A21" strokeWidth="1.35" strokeLinejoin="round" />
          </g>

          {/* Destination: Classic Campus Location Pin (no Teleport Waypoint) */}
          <g className="transition-transform duration-200 group-hover:-translate-y-1">
            <ellipse cx="204" cy="97" rx="11" ry="3.2" fill="#8A5300" fillOpacity="0.16" stroke="#D99B00" strokeWidth="1.1" />
            <path d="M204 56C195.7 56 189 62.7 189 71C189 81.2 204 94 204 94C204 94 219 81.2 219 71C219 62.7 212.3 56 204 56Z" fill="#5C3A21" stroke="#3A2312" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="204" cy="70.5" r="7.5" fill="#F4B400" />
            {/* Graduation Cap Crest inside Destination Pin */}
            <polygon points="204,67 209,69.5 204,72 199,69.5" fill="#231710" />
            <path d="M201 71.2V73.2C201 73.2 202.5 74.2 204 74.2C205.5 74.2 207 73.2 207 73.2V71.2" stroke="#231710" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 132" fill="none" aria-hidden="true" className="w-full max-w-[240px] h-auto mx-auto">
          <rect x="6" y="6" width="228" height="120" rx="22" fill="#F7EFE6" stroke="#5C3A21" strokeOpacity="0.18" />
          {/* Detailed Frieren Grimoire Checklist & Gold Clasp */}
          <rect x="26" y="20" width="76" height="90" rx="10" fill="#5C3A21" />
          <rect x="33" y="26" width="63" height="78" rx="6" fill="#FFFDF9" stroke="#F4B400" strokeWidth="1.3" />
          <path d="M26 28V20H34M94 20H102V28M26 102V110H34" stroke="#F4B400" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 42H85M44 55H80M44 68H76M44 81H70" stroke="#8A5300" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M77 104V117L81.5 113L86 117V104" fill="#DC2626" />

          {/* Bold JJK Gojo Hollow Purple / Limitless Emblem */}
          <g className="transition-transform duration-200 origin-[148px_58px] group-hover:scale-105">
            <circle cx="148" cy="58" r="24" fill="#1E1B4B" fillOpacity="0.08" />
            <circle cx="136" cy="58" r="14" fill="#38BDF8" fillOpacity="0.28" stroke="#0284C7" strokeWidth="1.4" />
            <circle cx="160" cy="58" r="14" fill="#EF4444" fillOpacity="0.28" stroke="#DC2626" strokeWidth="1.4" />
            <circle cx="148" cy="58" r="11.5" fill="#9333EA" stroke="#E9D5FF" strokeWidth="1.6" />
            <circle cx="148" cy="58" r="4.5" fill="#FAF5FF" />
            <circle cx="148" cy="58" r="19" stroke="#A855F7" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="4 3" />
          </g>

          {/* Cute Chainsaw Man Pochita Mini-Mascot beside badge */}
          <g transform="translate(178, 66)">
            <rect x="6" y="12" width="24" height="17" rx="8" fill="#F97316" stroke="#9A3412" strokeWidth="1.4" />
            <path d="M12 12V7.5C12 5.5 22 5.5 22 7.5V12" stroke="#3A2312" strokeWidth="2" strokeLinecap="round" />
            <path d="M2 18L10 16V23L2 21C1 20 1 19 2 18Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
            <circle cx="17" cy="19" r="2.1" fill="#231710" />
            <circle cx="16.3" cy="18.3" r="0.7" fill="#FFFFFF" />
            <path d="M30 20L35 17" stroke="#3A2312" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="37" cy="16" r="2.6" fill="none" stroke="#EA580C" strokeWidth="1.5" />
          </g>

          {/* Dandadan Golden Orb */}
          <circle cx="195" cy="32" r="7.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
          <circle cx="192.5" cy="29.5" r="2.1" fill="#FEF9C3" />
        </svg>
      );
  }
}
