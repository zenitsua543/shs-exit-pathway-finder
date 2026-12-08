'use client';

import type { ClusterId } from '../types/directory';
import {
  CodeTerminalChipIcon,
  CreativePaletteIcon,
  HaikyuuVolleyballIcon,
  HospitalityKeyBellIcon,
  IndustrialGearsIcon,
  MoraTriquetraIcon,
  ScholarGrimoireIcon,
  StemAtomFlaskIcon,
  StrawHatIcon,
  WingsOfFreedomIcon,
} from './FandomMotifs';

export function ElectiveAnimeIcon({
  clusterId,
  className = 'h-9 w-9',
}: {
  clusterId: ClusterId;
  className?: string;
}) {
  switch (clusterId) {
    /* 1. Arts, Social Sciences, and Humanities -> Scholar Book & Brass Quill */
    case 'arts-social-sciences-humanities':
      return <ScholarGrimoireIcon className={className} />;

    /* 2. Business and Entrepreneurship -> Genshin Mora Triquetra Coin */
    case 'business-entrepreneurship':
      return <MoraTriquetraIcon className={className} />;

    /* 3. STEM -> Atom Orbit & Laboratory Flask */
    case 'stem':
      return <StemAtomFlaskIcon className={className} />;

    /* 4. Sports, Health, and Wellness -> Haikyuu!! Volleyball */
    case 'sports-health-wellness':
      return <HaikyuuVolleyballIcon className={className} />;

    /* 5. Field Experience -> Attack on Titan Survey Corps Wings of Freedom */
    case 'field-experience':
      return <WingsOfFreedomIcon className={className} />;

    /* 6. Aesthetic, Wellness, and Human Care -> Tony Tony Chopper's Doctor Hat & Antlers */
    case 'aesthetic-wellness-human-care':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path
            d="M 8.6 19 C 5.4 17.6 3.2 13.8 4.4 7.8 M 5.4 14.8 L 8.2 11.4 M 4.2 11.6 L 2.2 9.4 M 6.4 17.2 L 9.2 14.8"
            stroke="#78350F"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 23.4 19 C 26.6 17.6 28.8 13.8 27.6 7.8 M 26.6 14.8 L 23.8 11.4 M 27.8 11.6 L 29.8 9.4 M 25.6 17.2 L 22.8 14.8"
            stroke="#78350F"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 8.8 20.8 V 11.6 C 8.8 7.8 12 5.8 16 5.8 C 20 5.8 23.2 7.8 23.2 11.6 V 20.8 Z"
            fill="#F472B6"
            stroke="#9D174D"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <ellipse cx="16" cy="21.8" rx="10.8" ry="4" fill="#FB7185" stroke="#9D174D" strokeWidth="1.4" />
          <path
            d="M 13.1 10.8 L 18.9 16.6 M 18.9 10.8 L 13.1 16.6"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );

    /* 7. Agri-Fishery Business & Food Innovation -> Naruto Ichiraku Ramen Bowl */
    case 'agri-fishery-business-food-innovation':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M 10.5 8.5 L 26.5 4.8 M 11.2 11.6 L 27.2 8.2" stroke="#92400E" strokeWidth="1.45" strokeLinecap="round" />
          <ellipse cx="16" cy="15.6" rx="10.8" ry="4.4" fill="#F4B400" stroke="#A16207" strokeWidth="1.2" />
          <path d="M 7.8 14.2 L 12 12 L 13.2 14.8 L 8.8 16.4 Z" fill="#14532D" stroke="#052E16" strokeWidth="0.7" />
          <circle cx="20.4" cy="14.6" r="2.7" fill="#FFFFFF" stroke="#F472B6" strokeWidth="1.15" />
          <path d="M 19.4 14.6 C 20 13.8 21.2 14 21 14.9 C 20.8 15.6 19.6 15.5 20.1 14.6" stroke="#EC4899" strokeWidth="0.95" strokeLinecap="round" />
          <path
            d="M 4.8 15.6 H 27.2 C 26.6 22.8 22 26.8 16 26.8 C 10 26.8 5.4 22.8 4.8 15.6 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M 8.2 19 H 23.8" stroke="#FFF6D6" strokeWidth="1.4" strokeDasharray="2.8 1.8" />
          <rect x="11" y="26.8" width="10" height="2.4" rx="1" fill="#7F1D1D" />
        </svg>
      );

    /* 8. Artisanry and Creative Enterprise -> Handcrafted Rising-Sun Hanafuda Craft Tag */
    case 'artisanry-creative-enterprise':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="3.8" r="1.7" stroke="#64748B" strokeWidth="1.35" />
          <rect x="8.2" y="5.6" width="15.6" height="23" rx="2.2" fill="#FFFDF9" stroke="#231710" strokeWidth="1.5" />
          <path
            d="M 16 14.5 L 16 6.2 M 16 14.5 L 10.2 6.8 M 16 14.5 L 21.8 6.8 M 16 14.5 L 8.8 11.4 M 16 14.5 L 23.2 11.4 M 16 14.5 L 8.8 16.4 M 16 14.5 L 23.2 16.4"
            stroke="#DC2626"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="16" cy="14.8" r="4.8" fill="#FFFDF9" />
          <circle cx="16" cy="14.8" r="3.6" fill="#DC2626" />
          <path
            d="M 8.4 22.8 L 12 18.6 L 15.2 21.4 L 19.6 17.8 L 23.6 22.4 V 28.4 H 8.4 Z"
            fill="#1E293B"
          />
          <path d="M 8.4 23.8 L 12.6 20 L 16 22.6 L 19.8 19.4 L 23.6 23.4" stroke="#64748B" strokeWidth="0.9" fill="none" />
        </svg>
      );

    /* 9. Automotive & Small Engine Tech -> Chainsaw Man Pochita (Small Engine) */
    case 'automotive-small-engine-technologies':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path
            d="M 1.8 17.2 L 4 15.4 L 5.6 16.6 L 7.4 14.6 L 9.2 16 L 12.2 14 V 21 L 4.4 19.4 Z"
            fill="#E2E8F0"
            stroke="#334155"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M 13.5 11.8 V 7.4 C 13.5 5.8 23.2 5.8 23.2 7.4 V 11.8" stroke="#231710" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="9.8" y="11.2" width="17.4" height="14.6" rx="7" fill="#F97316" stroke="#9A3412" strokeWidth="1.4" />
          <circle cx="17.8" cy="17.2" r="2.2" fill="#231710" />
          <circle cx="17.1" cy="16.5" r="0.7" fill="#FFFFFF" />
          <path d="M 13.2 21.2 C 14.4 22.2 15.8 22.2 16.8 21.2" stroke="#231710" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 27.2 18.2 L 29.5 16.4" stroke="#231710" strokeWidth="1.4" />
          <circle cx="29.8" cy="15.4" r="1.9" fill="none" stroke="#EA580C" strokeWidth="1.4" />
        </svg>
      );

    /* 10. Construction & Building Tech -> Diamond Pickaxe Tool */
    case 'construction-building-technologies':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M7.5 24.5L21.5 10.5" stroke="#8A5300" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M7.5 24.5L21.5 10.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M11 6.5C16.5 6 22 9 25.5 12.5C26 16.5 25.5 19.5 24.5 21.5L21.5 19.5C22.2 17 21.5 14 19.5 12C17.5 10 14.5 9.3 12 10L11 6.5Z"
            fill="#22D3EE"
            stroke="#0E7490"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="21.5" cy="10.5" r="2.2" fill="#67E8F9" stroke="#0E7490" strokeWidth="1.1" />
        </svg>
      );

    /* 11. Creative Arts & Design Tech -> Artist Palette & Paint Wells */
    case 'creative-arts-design-technologies':
      return <CreativePaletteIcon className={className} />;

    /* 12. Hospitality & Tourism -> Brass Concierge Bell */
    case 'hospitality-tourism':
      return <HospitalityKeyBellIcon className={className} />;

    /* 13. ICT Support & Programming -> Dark Code Terminal </> */
    case 'ict-support-computer-programming-technologies':
      return <CodeTerminalChipIcon className={className} />;

    /* 14. Industrial Technologies -> Interlocked Twin Gears */
    case 'industrial-technologies':
      return <IndustrialGearsIcon className={className} />;

    /* 15. Maritime Transport -> One Piece Luffy's Straw Hat */
    case 'maritime':
      return <StrawHatIcon className={className} />;
  }
}
