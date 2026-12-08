'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Search, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { buildRoutePath } from '../utils/directory';
import {
  isTapSoundEnabled,
  setTapSoundEnabled,
  subscribeTapSoundPref,
} from '../utils/tapSound';
import { SPRING } from '../utils/motion';
import { preloadRouteView } from '../utils/routePreload';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenQuickSearch: () => void;
  onStartExplore: () => void;
}

const IOS_TAP = SPRING.snappy;

export function Header({
  currentRoute,
  onNavigate,
  onOpenQuickSearch,
  onStartExplore,
}: HeaderProps) {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    setSoundEnabled(isTapSoundEnabled());
    return subscribeTapSoundPref(setSoundEnabled);
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setTapSoundEnabled(next);
    setSoundEnabled(next);
  };

  const isActive = (
    target: 'home' | 'tracks' | 'universities' | 'tesda' | 'work-business' | 'about',
  ) => {
    if (target === 'home') return currentRoute.view === 'home';
    if (target === 'tracks') {
      return (
        currentRoute.view === 'tracks' ||
        currentRoute.view === 'cluster-programs' ||
        currentRoute.view === 'strands' ||
        currentRoute.view === 'strand-programs' ||
        currentRoute.view === 'program-detail'
      );
    }
    if (target === 'universities') return currentRoute.view === 'universities';
    if (target === 'tesda') return currentRoute.view === 'tesda';
    if (target === 'work-business') return currentRoute.view === 'work-business';
    if (target === 'about') return currentRoute.view === 'about';
    return false;
  };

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

  const navItems: Array<{
    key: 'home' | 'tracks' | 'universities' | 'tesda' | 'work-business' | 'about';
    label: string;
    route: AppRoute;
  }> = [
    { key: 'home', label: t.nav.home, route: { view: 'home' } },
    { key: 'tracks', label: t.nav.tracks, route: { view: 'tracks' } },
    {
      key: 'universities',
      label: t.nav.schools,
      route: { view: 'universities' },
    },
    { key: 'tesda', label: t.nav.tesda, route: { view: 'tesda' } },
    {
      key: 'work-business',
      label: t.nav.work,
      route: { view: 'work-business' },
    },
    { key: 'about', label: t.nav.about, route: { view: 'about' } },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#5C3A21] text-white shadow-[0_2px_0_rgba(74,46,26,0.25)] print:hidden">
      <div className="mx-auto flex h-15 sm:h-17 max-w-6xl items-center justify-between gap-2.5 sm:gap-5 px-3 sm:px-6 lg:px-8">
        {/* Zone 1: MMDBCSI Seal (links to School Facebook) + SHS Exit Brand Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="https://www.facebook.com/share/1EWYbU6Aw7/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Mother Margherita De Brincat Catholic School, Inc. on Facebook"
            title="MMDBCSI Official Facebook Page"
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-white p-0.5 ring-2 ring-[#F4B400] transition-transform hover:scale-105 active:scale-95"
          >
            <Image
              src="/assets/aistudio/received_4648486112095613_047fcebd.webp"
              alt="Mother Margherita De Brincat Catholic School, Inc. seal"
              width={40}
              height={40}
              priority
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-cover"
            />
          </a>
          <Link
            href={buildRoutePath({ view: 'home' })}
            onClick={(e) => handleLinkClick(e, { view: 'home' })}
            className="font-display text-base sm:text-lg font-bold tracking-[-0.03em] text-white whitespace-nowrap shrink-0 transition-colors hover:text-[#FDE68A]"
          >
            SHS Exit
          </Link>
        </div>

        {/* Inline Top Search Bar inside Solid Brown Header (both Mobile & Desktop) */}
        <button
          type="button"
          onPointerEnter={() => preloadRouteView('search-modal')}
          onFocus={() => preloadRouteView('search-modal')}
          onClick={onOpenQuickSearch}
          title={`${t.nav.searchPlaceholder} (/ or Ctrl+K)`}
          aria-label={t.nav.searchPlaceholder}
          className="flex min-h-[40px] bg-[#FEFDF8] hover:bg-white flex-1 min-w-0 max-w-[215px] sm:max-w-xs lg:max-w-[240px] items-center gap-2 rounded-full px-3.5 py-2 text-left text-xs text-[#5C4738] transition-transform active:scale-[0.97]"
        >
          <Search
            className="h-3.5 w-3.5 shrink-0 text-[#9A6B00]"
            aria-hidden="true"
          />
          <span className="truncate font-sans font-medium">
            <span className="sm:hidden">{t.nav.searchShortPlaceholder}</span>
            <span className="hidden sm:inline">{t.nav.searchPlaceholder}</span>
          </span>
        </button>

        {/* Zone 2: Clean Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-[#FDF6EC]"
        >
          {navItems.map((item) => {
            const active = isActive(item.key);
            return (
              <Link
                key={item.key}
                href={buildRoutePath(item.route)}
                onPointerEnter={() => preloadRouteView(item.route.view)}
                onFocus={() => preloadRouteView(item.route.view)}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-white font-semibold'
                    : 'text-[#FDF6EC]/85 hover:text-[#FDE68A]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#F4B400]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher (EN | FIL) + Desktop Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.nav.langToggleAria}
            className="ios-smoked-track inline-flex h-9 items-center rounded-full p-0.5 shrink-0"
          >
            {(['en', 'fil'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`relative rounded-full px-3 py-1 text-[11px] font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FFFDF9] focus-visible:outline-offset-1 cursor-pointer ${
                  lang === code
                    ? 'text-[#2D1A0E]'
                    : 'text-[#FDF6EC]/90 hover:text-[#FDE68A]'
                }`}
              >
                {lang === code && (
                  <motion.span
                    layoutId="lang-toggle-pill"
                    transition={SPRING.bouncy}
                    className="absolute inset-0 rounded-full bg-gradient-to-b from-[#FFD447] to-[#F4B400] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),inset_0_-1.5px_2px_rgba(168,116,0,0.45),0_2px_6px_rgba(0,0,0,0.28)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{code.toUpperCase()}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute tap sound effects' : 'Enable tap sound effects'}
            title={soundEnabled ? 'Tap sounds: On' : 'Tap sounds: Muted'}
            className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#4A2E1A] text-[#FDE68A] transition-colors hover:border-[#F4B400] hover:text-[#F4B400] active:scale-92"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-65" aria-hidden="true" />
            )}
          </button>

          <motion.button
            type="button"
            onPointerEnter={() => preloadRouteView('tracks')}
            onFocus={() => preloadRouteView('tracks')}
            onClick={onStartExplore}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={IOS_TAP}
            className="hidden lg:inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#F4B400] px-5 py-2 text-xs font-bold text-[#3B2312] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFC41C]"
          >
            {t.nav.explore}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
