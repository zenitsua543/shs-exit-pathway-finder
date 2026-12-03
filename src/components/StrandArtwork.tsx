import type { StrandId } from '../types/directory';

export function StrandArtwork({ strandId }: { strandId: StrandId }) {
  switch (strandId) {
    case 'abm':
      return (
        <svg
          viewBox="0 0 120 72"
          fill="none"
          aria-hidden="true"
          className="h-16 w-28 mx-auto"
        >
          <rect x="8" y="10" width="104" height="52" rx="14" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.35" />
          {/* Rising bar chart */}
          <rect x="24" y="40" width="11" height="14" rx="3" fill="#8A5300" fillOpacity="0.3" />
          <rect x="40" y="32" width="11" height="22" rx="3" fill="#8A5300" fillOpacity="0.55" />
          <rect x="56" y="23" width="11" height="31" rx="3" fill="#5C3A21" />
          {/* Growth arrow */}
          <path d="M24 35L45 25L62 17L76 20" stroke="#D99B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Gold coin / ledger seal */}
          <circle cx="90" cy="37" r="14" fill="#F4B400" />
          <circle cx="90" cy="37" r="10" stroke="#5C3A21" strokeWidth="1.6" strokeDasharray="3 2" />
          <path d="M87 37.5H93M90 32V42" stroke="#5C3A21" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'humss':
      return (
        <svg
          viewBox="0 0 120 72"
          fill="none"
          aria-hidden="true"
          className="h-16 w-28 mx-auto"
        >
          <rect x="8" y="10" width="104" height="52" rx="14" fill="#F7EFE6" stroke="#5C3A21" strokeOpacity="0.22" />
          {/* Open book */}
          <path d="M24 23C34 23 44 25 48 29V51C44 48 34 46 24 46V23Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2" strokeLinejoin="round" />
          <path d="M72 23C62 23 52 25 48 29V51C52 48 62 46 72 46V23Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2" strokeLinejoin="round" />
          <path d="M30 31H41M30 37H41M55 31H66M55 37H66" stroke="#D99B00" strokeWidth="2" strokeLinecap="round" />
          {/* Speech / law pillar */}
          <circle cx="92" cy="31" r="10" fill="#F4B400" />
          <path d="M87 40L85 48L93 41" fill="#F4B400" />
          <path d="M88 30H96M88 34H93" stroke="#5C3A21" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'stem':
      return (
        <svg
          viewBox="0 0 120 72"
          fill="none"
          aria-hidden="true"
          className="h-16 w-28 mx-auto"
        >
          <rect x="8" y="10" width="104" height="52" rx="14" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.35" />
          {/* Atom orbit */}
          <ellipse cx="42" cy="36" rx="19" ry="8" transform="rotate(30 42 36)" stroke="#5C3A21" strokeWidth="2" />
          <ellipse cx="42" cy="36" rx="19" ry="8" transform="rotate(-30 42 36)" stroke="#8A5300" strokeWidth="2" />
          <circle cx="42" cy="36" r="4.5" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.5" />
          {/* Engineering blueprint / medical flask */}
          <path d="M82 22H94M85 22V32L76 48C75 50 76.5 52 79 52H97C99.5 52 101 50 100 48L91 32V22" stroke="#5C3A21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M79 44H97" stroke="#F4B400" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'he':
      return (
        <svg
          viewBox="0 0 120 72"
          fill="none"
          aria-hidden="true"
          className="h-16 w-28 mx-auto"
        >
          <rect x="8" y="10" width="104" height="52" rx="14" fill="#FBF3E4" stroke="#D99B00" strokeOpacity="0.35" />
          {/* Chef toque */}
          <path d="M31 35C26 35 23 31 24 27C25 23 29 21 33 22C35 18 43 18 45 22C49 21 53 23 54 27C55 31 52 35 47 35H31Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2" />
          <rect x="30" y="35" width="18" height="13" rx="3" fill="#5C3A21" />
          <path d="M34 40H44" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" />
          {/* Compass / Hospitality cloche */}
          <path d="M70 43C70 33 77 26 86 26C95 26 102 33 102 43H70Z" fill="#F4B400" />
          <circle cx="86" cy="23" r="3" fill="#5C3A21" />
          <path d="M66 47H106" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'ict':
      return (
        <svg
          viewBox="0 0 120 72"
          fill="none"
          aria-hidden="true"
          className="h-16 w-28 mx-auto"
        >
          <rect x="8" y="10" width="104" height="52" rx="14" fill="#F3EAE0" stroke="#5C3A21" strokeOpacity="0.22" />
          {/* Terminal window */}
          <rect x="20" y="18" width="54" height="36" rx="7" fill="#5C3A21" />
          <circle cx="28" cy="24" r="2" fill="#F4B400" />
          <circle cx="34" cy="24" r="2" fill="#FDF6EC" fillOpacity="0.6" />
          <path d="M32 34L27 38L32 42M44 34L49 38L44 42M39 33L37 43" stroke="#F4B400" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Network nodes */}
          <circle cx="94" cy="25" r="5" fill="#F4B400" stroke="#5C3A21" strokeWidth="1.5" />
          <circle cx="85" cy="44" r="5" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <circle cx="101" cy="46" r="4" fill="#5C3A21" />
          <path d="M92 29L87 39M96 29L100 42" stroke="#8A5300" strokeWidth="1.8" />
        </svg>
      );
    case 'sports':
      return (
        <svg
          viewBox="0 0 120 72"
          fill="none"
          aria-hidden="true"
          className="h-16 w-28 mx-auto"
        >
          <rect x="8" y="10" width="104" height="52" rx="14" fill="#FEF7E0" stroke="#D99B00" strokeOpacity="0.38" />
          {/* Trophy */}
          <path d="M34 22H54V31C54 36.5 49.5 41 44 41C38.5 41 34 36.5 34 31V22Z" fill="#F4B400" stroke="#5C3A21" strokeWidth="2" />
          <path d="M34 25H28C28 31 30 34 34 34M54 25H60C60 31 58 34 54 34" stroke="#5C3A21" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 41V49M37 50H51" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
          {/* Track & stopwatch arc */}
          <circle cx="88" cy="37" r="13" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2" />
          <path d="M88 24V20M84 20H92" stroke="#5C3A21" strokeWidth="2" strokeLinecap="round" />
          <path d="M88 37L94 31" stroke="#D99B00" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="88" cy="37" r="2.5" fill="#5C3A21" />
        </svg>
      );
  }
}

export function ShowcaseArtwork({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full max-w-[220px] h-auto mx-auto">
          <rect x="8" y="10" width="204" height="100" rx="22" fill="#FEF7E0" />
          <rect x="24" y="26" width="52" height="28" rx="9" fill="#5C3A21" />
          <rect x="84" y="26" width="52" height="28" rx="9" fill="#F4B400" />
          <rect x="144" y="26" width="52" height="28" rx="9" fill="#8A5300" />
          <rect x="24" y="64" width="52" height="28" rx="9" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <rect x="84" y="64" width="52" height="28" rx="9" fill="#FFFDF9" stroke="#D99B00" strokeWidth="1.8" />
          <rect x="144" y="64" width="52" height="28" rx="9" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="1.8" />
          <path d="M36 40H64M96 40H124M156 40H184M36 78H64M96 78H124M156 78H184" stroke="#FFFDF9" strokeOpacity="0.9" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 78H64M96 78H124M156 78H184" stroke="#5C3A21" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full max-w-[220px] h-auto mx-auto">
          <rect x="8" y="10" width="204" height="100" rx="22" fill="#F4ECE2" />
          <path d="M55 92V48L110 24L165 48V92H55Z" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="97" y="64" width="26" height="28" rx="4" fill="#F4B400" />
          <rect x="70" y="56" width="16" height="16" rx="3" fill="#5C3A21" fillOpacity="0.2" />
          <rect x="134" y="56" width="16" height="16" rx="3" fill="#5C3A21" fillOpacity="0.2" />
          <circle cx="164" cy="36" r="14" fill="#166534" />
          <path d="M158 36L162 40L170 32" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full max-w-[220px] h-auto mx-auto">
          <rect x="8" y="10" width="204" height="100" rx="22" fill="#FEF7E0" />
          <path d="M34 84C68 84 82 38 118 38C148 38 158 72 186 72" stroke="#D99B00" strokeWidth="5" strokeLinecap="round" strokeDasharray="8 6" />
          <circle cx="38" cy="82" r="12" fill="#5C3A21" />
          <circle cx="38" cy="82" r="4.5" fill="#F4B400" />
          <rect x="92" y="25" width="46" height="28" rx="8" fill="#5C3A21" />
          <rect x="98" y="31" width="14" height="10" rx="2" fill="#F4B400" />
          <rect x="116" y="31" width="16" height="10" rx="2" fill="#FFFDF9" />
          <circle cx="102" cy="54" r="4.5" fill="#231710" />
          <circle cx="128" cy="54" r="4.5" fill="#231710" />
          <path d="M182 40C173 40 166 47 166 56C166 68 182 82 182 82C182 82 198 68 198 56C198 47 191 40 182 40Z" fill="#5C3A21" />
          <circle cx="182" cy="56" r="5" fill="#F4B400" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full max-w-[220px] h-auto mx-auto">
          <rect x="8" y="10" width="204" height="100" rx="22" fill="#F7EFE6" />
          <rect x="34" y="24" width="66" height="72" rx="12" fill="#FFFDF9" stroke="#5C3A21" strokeWidth="2" />
          <path d="M46 42H88M46 54H82M46 66H76" stroke="#8A5300" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="118" y="32" width="70" height="56" rx="14" fill="#F4B400" />
          <circle cx="153" cy="54" r="12" fill="#5C3A21" />
          <path d="M148 54L152 58L159 50" stroke="#F4B400" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
