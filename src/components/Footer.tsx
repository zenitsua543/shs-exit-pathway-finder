import { Mail } from 'lucide-react';
import { RESEARCH_PROJECT_INFO } from '../data/directory';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { buildRouteHash } from '../utils/directory';
import { DEVELOPER_CREDITS } from '../utils/feedback';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  bottomBarVisible?: boolean;
}

export function Footer({ onNavigate, bottomBarVisible = false }: FooterProps) {
  const { t } = useLanguage();

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
  ) => {
    event.preventDefault();
    onNavigate(route);
  };

  return (
    <footer
      className={`mt-14 border-t border-[#5C3A21]/[0.14] bg-[#FFFDF9]/90 ${
        bottomBarVisible ? 'pb-24 md:pb-0' : ''
      }`}
    >
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 text-center">
        <p className="font-sans text-base font-bold tracking-[-0.02em] text-[#231710]">
          {RESEARCH_PROJECT_INFO.projectName} ·{' '}
          {RESEARCH_PROJECT_INFO.schoolAbbreviation}
        </p>
        <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-[#5C4738]">
          {t.footer.desc}
        </p>

        <nav
          aria-label="Footer navigation"
          className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-[#433227]"
        >
          <a
            href={buildRouteHash({ view: 'home' })}
            onClick={(e) => handleLinkClick(e, { view: 'home' })}
            className="hover:text-[#8A5300] hover:underline"
          >
            {t.nav.home}
          </a>
          <a
            href={buildRouteHash({ view: 'tracks' })}
            onClick={(e) => handleLinkClick(e, { view: 'tracks' })}
            className="hover:text-[#8A5300] hover:underline"
          >
            {t.nav.tracks}
          </a>
          <a
            href={buildRouteHash({ view: 'universities' })}
            onClick={(e) => handleLinkClick(e, { view: 'universities' })}
            className="hover:text-[#8A5300] hover:underline"
          >
            {t.nav.schools}
          </a>
          <a
            href={buildRouteHash({ view: 'tesda' })}
            onClick={(e) => handleLinkClick(e, { view: 'tesda' })}
            className="hover:text-[#8A5300] hover:underline"
          >
            {t.nav.tesda}
          </a>
          <a
            href={buildRouteHash({ view: 'about' })}
            onClick={(e) => handleLinkClick(e, { view: 'about' })}
            className="hover:text-[#8A5300] hover:underline"
          >
            {t.footer.aboutLink}
          </a>
        </nav>

        <p className="mt-5 text-[11px] text-[#756153]">
          {t.footer.disclaimer}
        </p>

        <div className="mt-5 border-t border-[#5C3A21]/10 pt-4 text-xs text-[#433227]">
          <p className="font-display font-bold text-[#5C3A21]">
            {DEVELOPER_CREDITS.footerAttribution}
          </p>
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#5C4738]">
            <span>Grade 12 St. Stephen (TVL) &amp; St. Roch (Sports)</span>
            <span aria-hidden="true">·</span>
            <a
              href={buildRouteHash({ view: 'about' })}
              onClick={(e) => handleLinkClick(e, { view: 'about' })}
              className="font-semibold text-[#8A5300] hover:underline"
            >
              Project Credits &amp; Contact
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${DEVELOPER_CREDITS.email}`}
              className="inline-flex items-center gap-1 font-semibold text-[#8A5300] hover:underline"
            >
              <Mail className="h-3 w-3" aria-hidden="true" />
              <span>{DEVELOPER_CREDITS.email}</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

