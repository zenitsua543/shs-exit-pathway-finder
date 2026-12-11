import { useState } from 'react';
import { Mail } from 'lucide-react';
import { RESEARCH_PROJECT_INFO } from '../data/projectInfo';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { buildRoutePath } from '../utils/routes';
import { DEVELOPER_CREDITS } from '../utils/feedback';
import { toggleFooterElementMap } from '../utils/lightHelpers';
import { preloadRouteView } from '../utils/routePreload';
import {
  AnemoElementIcon,
  CryoElementIcon,
  DendroElementIcon,
  ElectroElementIcon,
  GeoElementIcon,
  HydroElementIcon,
  PyroElementIcon,
  SaikiKGlassesIcon,
  SteelBallIcon,
} from './FandomMotifs';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  bottomBarVisible?: boolean;
}

const GENSHIN_FOOTER_ELEMENTS = [
  { id: 'pyro', label: 'Pyro', Icon: PyroElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(239,68,68,0.55)]' },
  { id: 'hydro', label: 'Hydro', Icon: HydroElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(14,165,233,0.55)]' },
  { id: 'anemo', label: 'Anemo', Icon: AnemoElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(16,185,129,0.55)]' },
  { id: 'electro', label: 'Electro', Icon: ElectroElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(168,85,247,0.55)]' },
  { id: 'dendro', label: 'Dendro', Icon: DendroElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(34,197,94,0.55)]' },
  { id: 'cryo', label: 'Cryo', Icon: CryoElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(6,182,212,0.55)]' },
  { id: 'geo', label: 'Geo', Icon: GeoElementIcon, glow: 'drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]' },
] as const;

export function Footer({ onNavigate, bottomBarVisible = true }: FooterProps) {
  const { t } = useLanguage();
  const [litIds, setLitIds] = useState<Record<string, boolean>>({});

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(route);
  };

  const toggleElement = (id: string) => {
    setLitIds((prev) => toggleFooterElementMap(prev, id));
  };

  return (
    <footer
      className={`below-fold-section mt-14 border-t border-[#5C3A21]/[0.14] bg-[#FFFDF9]/82 ${
        bottomBarVisible ? 'pb-24 lg:pb-0' : ''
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
          {(
            [
              { label: t.nav.home, route: { view: 'home' } as AppRoute },
              { label: t.nav.tracks, route: { view: 'tracks' } as AppRoute },
              { label: t.nav.schools, route: { view: 'universities' } as AppRoute },
              { label: t.nav.tesda, route: { view: 'tesda' } as AppRoute },
              { label: t.nav.work, route: { view: 'work-business' } as AppRoute },
              { label: t.footer.aboutLink, route: { view: 'about' } as AppRoute },
            ]
          ).map((item) => (
            <a
              key={item.route.view}
              href={buildRoutePath(item.route)}
              onPointerEnter={() => preloadRouteView(item.route.view)}
              onFocus={() => preloadRouteView(item.route.view)}
              onClick={(e) => handleLinkClick(e, item.route)}
              className="hover:text-[#9A6B00] hover:underline"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <p className="mt-5 text-[11px] text-[#756153]">
          {t.footer.disclaimer}
        </p>

        {/* Quiet clickable 7 Genshin Elemental Icons aligned on a single horizontal line */}
        <div className="mt-5 flex items-center justify-center gap-2 text-[#756153] sm:gap-3">
          <span
            aria-hidden="true"
            className="hidden h-px w-8 bg-[#5C3A21]/14 sm:block md:w-12"
          />
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex items-center justify-center opacity-35 transition-[transform,opacity] duration-200 hover:scale-125 hover:rotate-12 hover:opacity-100"
          >
            <SteelBallIcon className="h-5 w-5" />
          </span>
          <div
            role="group"
            aria-label="Elemental crests"
            className="flex flex-nowrap items-center justify-center gap-0.5 sm:gap-2"
          >
            {GENSHIN_FOOTER_ELEMENTS.map(({ id, label, Icon, glow }) => {
              const isLit = Boolean(litIds[id]);
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={`Toggle ${label} element`}
                  aria-pressed={isLit}
                  data-element={id}
                  data-lit={isLit ? 'true' : 'false'}
                  onClick={() => toggleElement(id)}
                  className={`flex h-9 w-9 shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center rounded-xl transition-[transform,opacity] duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400] active:scale-95 sm:h-10 sm:w-10 ${
                    isLit
                      ? `scale-115 opacity-100 ${glow}`
                      : 'scale-100 opacity-65 [@media(hover:hover)]:hover:opacity-85'
                  }`}
                >
                  <Icon muted={!isLit} className="pointer-events-none h-6 w-6 sm:h-7 sm:w-7" />
                </button>
              );
            })}
          </div>
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex items-center justify-center opacity-35 transition-[transform,opacity] duration-200 hover:scale-125 hover:-rotate-6 hover:opacity-100"
          >
            <SaikiKGlassesIcon className="h-5 w-5" />
          </span>
          <span className="hidden h-px w-8 bg-[#5C3A21]/14 sm:block md:w-12" />
        </div>

        <div className="mt-4 pt-1 text-xs text-[#433227]">
          <p className="font-display font-bold text-[#4A2E1A]">
            {DEVELOPER_CREDITS.footerAttribution}
          </p>
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#5C4738]">
            <span>Grade 12 St. Stephen (TVL) &amp; St. Roch (Sports)</span>
            <span aria-hidden="true">·</span>
            <a
              href={buildRoutePath({ view: 'about' })}
              onClick={(e) => handleLinkClick(e, { view: 'about' })}
              className="font-semibold text-[#9A6B00] hover:underline"
            >
              Project Credits &amp; Contact
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${DEVELOPER_CREDITS.email}`}
              className="inline-flex items-center gap-1 font-semibold text-[#9A6B00] hover:underline"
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
