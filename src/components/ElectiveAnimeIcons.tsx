import type { ClusterId } from '../types/directory';
import {
  FrierenStaffIcon,
  GojoGlassesIcon,
  HaikyuuVolleyballIcon,
  MoraTriquetraIcon,
  NoFaceIcon,
  SteelBallIcon,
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
    /* 1. Arts, Social Sciences, and Humanities -> Ornate Frieren Staff & Crimson Ruby */
    case 'arts-social-sciences-humanities':
      return <FrierenStaffIcon className={className} />;

    /* 2. Business and Entrepreneurship -> Genshin Mora Triquetra Coin */
    case 'business-entrepreneurship':
      return <MoraTriquetraIcon className={className} />;

    /* 3. STEM -> JoJo SBR Gyro Zeppeli's Steel Ball */
    case 'stem':
      return <SteelBallIcon className={className} />;

    /* 4. Sports, Health, and Wellness -> Haikyuu!! Red, White & Green Volleyball */
    case 'sports-health-wellness':
      return <HaikyuuVolleyballIcon className={className} />;

    /* 5. Field Experience -> Attack on Titan Survey Corps Wings of Freedom */
    case 'field-experience':
      return <WingsOfFreedomIcon className={className} />;

    /* 6. Aesthetic, Wellness, and Human Care -> Tony Tony Chopper's Pink Medical Hat & Reindeer Antlers */
    case 'aesthetic-wellness-human-care':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path
            d="M8 18.5C5.2 17 3.2 13.5 4.2 8.2M5.2 14.5L7.6 11.5M4 11.5L2.4 9.5"
            stroke="#78350F"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 18.5C26.8 17 28.8 13.5 27.8 8.2M26.8 14.5L24.4 11.5M28 11.5L29.6 9.5"
            stroke="#78350F"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 20.5V12C9 8.6 12 6.8 16 6.8C20 6.8 23 8.6 23 12V20.5H9Z"
            fill="#F472B6"
            stroke="#9D174D"
            strokeWidth="1.4"
          />
          <ellipse cx="16" cy="21.5" rx="10.5" ry="3.8" fill="#FB7185" stroke="#9D174D" strokeWidth="1.4" />
          <path
            d="M13.2 11.2L18.8 16.8M18.8 11.2L13.2 16.8"
            stroke="#FFFFFF"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        </svg>
      );

    /* 7. Agri-Fishery Business & Food Innovation -> Naruto Ichiraku Ramen Bowl */
    case 'agri-fishery-business-food-innovation':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M9 9L25 5M10 12L26 8.5" stroke="#8A5300" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="16" cy="16" rx="10.5" ry="4" fill="#FDE047" stroke="#A16207" strokeWidth="1.2" />
          <circle cx="19.5" cy="15.2" r="2.6" fill="#FFFFFF" stroke="#F472B6" strokeWidth="1.1" />
          <path d="M18.6 15.2C19.2 14.5 20.2 14.8 19.8 15.6" stroke="#EC4899" strokeWidth="0.9" strokeLinecap="round" />
          <path
            d="M5 16H27C26.5 22.5 22 26.5 16 26.5C10 26.5 5.5 22.5 5 16Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <rect x="11" y="26.5" width="10" height="2.2" rx="1" fill="#7F1D1D" />
          <path d="M9 19.5H23" stroke="#FEF08A" strokeWidth="1.3" strokeDasharray="3 2" />
        </svg>
      );

    /* 8. Artisanry and Creative Enterprise -> Demon Slayer Tanjiro's Hanafuda Earring */
    case 'artisanry-creative-enterprise':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="4.2" r="1.8" stroke="#5C3A21" strokeWidth="1.3" />
          <rect x="8.5" y="6" width="15" height="22" rx="2.5" fill="#FFFDF9" stroke="#231710" strokeWidth="1.5" />
          <path d="M8.5 22.5L13 18.5L16.5 21.5L20 18L23.5 22.5V28H8.5V22.5Z" fill="#334155" />
          <circle cx="16" cy="14" r="4" fill="#DC2626" />
          <path
            d="M16 7.5V9.5M10.5 14H12M20 14H21.5M11.5 9.5L13 11M20.5 9.5L19 11"
            stroke="#DC2626"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    /* 9. Automotive & Small Engine Tech -> Chainsaw Man Pochita */
    case 'automotive-small-engine-technologies':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path
            d="M3 16.5L11.5 14V21L3 18.5C1.8 18 1.8 17 3 16.5Z"
            fill="#CBD5E1"
            stroke="#475569"
            strokeWidth="1.3"
          />
          <path d="M13 12V7.5C13 5.8 23 5.8 23 7.5V12" stroke="#231710" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="9.5" y="11.5" width="17.5" height="14.5" rx="7" fill="#F97316" stroke="#9A3412" strokeWidth="1.4" />
          <circle cx="17.5" cy="17.5" r="2.2" fill="#231710" />
          <circle cx="16.8" cy="16.8" r="0.7" fill="#FFFFFF" />
          <path d="M13 21.2C14.2 22.2 15.5 22.2 16.5 21.2" stroke="#231710" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M27 18.5L29.5 16.5" stroke="#231710" strokeWidth="1.4" />
          <circle cx="29.8" cy="15.5" r="2" fill="none" stroke="#EA580C" strokeWidth="1.4" />
        </svg>
      );

    /* 10. Construction & Building Tech -> Minecraft Diamond Pickaxe */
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

    /* 11. Creative Arts & Design Tech -> Oshi no Ko Starry Idol Eye */
    case 'creative-arts-design-technologies':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path
            d="M3.5 16C7 9.8 11.8 7 16 7C20.2 7 25 9.8 28.5 16C25 22.2 20.2 25 16 25C11.8 25 7 22.2 3.5 16Z"
            fill="#FFFFFF"
            stroke="#4C1D95"
            strokeWidth="1.5"
          />
          <circle cx="16" cy="16" r="7.2" fill="#A855F7" stroke="#581C87" strokeWidth="1.2" />
          <circle cx="16" cy="16" r="5" fill="#EC4899" fillOpacity="0.6" />
          <path
            d="M16 10.2L17.6 14.4L21.8 16L17.6 17.6L16 21.8L14.4 17.6L10.2 16L14.4 14.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    /* 12. Hospitality & Tourism -> Spirited Away Kaonashi (No-Face) Mask */
    case 'hospitality-tourism':
      return <NoFaceIcon className={className} />;

    /* 13. ICT Support & Programming -> Jujutsu Kaisen Satoru Gojo's Round Sunglasses */
    case 'ict-support-computer-programming-technologies':
      return <GojoGlassesIcon className={className} />;

    /* 14. Industrial Technologies -> Fullmetal Alchemist Flamel Winged Cross */
    case 'industrial-technologies':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="13" fill="#FEF2F2" stroke="#991B1B" strokeWidth="1.4" />
          <path d="M16 6V26M11 11H21" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11 11C7.5 10 6 12.5 8.5 14.5M21 11C24.5 10 26 12.5 23.5 14.5" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M13 24C13 21.5 19 20.5 19 18.5C19 16.5 13 15.5 13 13.5"
            stroke="#991B1B"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <polygon points="16,4.5 18,7 14,7" fill="#F59E0B" />
        </svg>
      );

    /* 15. Maritime Transport -> One Piece Luffy's Straw Hat */
    case 'maritime':
      return <StrawHatIcon className={className} />;
  }
}
