'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Briefcase,
  Building2,
  Bus,
  Compass,
  Home,
  Info,
  Menu,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { SPRING } from '../utils/motion';
import { preloadRouteView, type PreloadTarget } from '../utils/routePreload';
import {
  getTapStyle,
  isTapSoundEnabled,
  setTapSoundEnabled,
  setTapStyle,
  subscribeTapSoundPref,
  subscribeTapStylePref,
  type TapStyleOption,
} from '../utils/tapSound';

interface BottomNavBarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: () => void;
  hiddenForKeyboard?: boolean;
}

export function BottomNavBar({
  currentRoute,
  onNavigate,
  onOpenCommute,
  hiddenForKeyboard = false,
}: BottomNavBarProps) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [tapStyle, setTapStyleState] = useState<TapStyleOption>('compass');

  useEffect(() => {
    setSoundEnabled(isTapSoundEnabled());
    return subscribeTapSoundPref(setSoundEnabled);
  }, []);
  useEffect(() => {
    setTapStyleState(getTapStyle());
    return subscribeTapStylePref(setTapStyleState);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentRoute.view]);

  useEffect(() => {
    if (hiddenForKeyboard && menuOpen) {
      setMenuOpen(false);
    }
  }, [hiddenForKeyboard, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setTapSoundEnabled(next);
    setSoundEnabled(next);
  };

  const isTracksActive =
    currentRoute.view === 'tracks' ||
    currentRoute.view === 'cluster-programs' ||
    currentRoute.view === 'strands' ||
    currentRoute.view === 'strand-programs' ||
    currentRoute.view === 'program-detail';

  const isMenuRouteActive =
    currentRoute.view === 'tesda' ||
    currentRoute.view === 'work-business' ||
    currentRoute.view === 'about';

  const items: Array<{
    key: string;
    label: string;
    active: boolean;
    icon: typeof Home;
    preload: PreloadTarget;
    onClick: () => void;
  }> = [
    {
      key: 'home',
      label: t.nav.home,
      active: !menuOpen && currentRoute.view === 'home',
      icon: Home,
      preload: 'home',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'home' });
      },
    },
    {
      key: 'tracks',
      label: t.nav.tracksShort,
      active: !menuOpen && isTracksActive,
      icon: Compass,
      preload: 'tracks',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'tracks' });
      },
    },
    {
      key: 'schools',
      label: t.nav.schools,
      active: !menuOpen && currentRoute.view === 'universities',
      icon: Building2,
      preload: 'universities',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'universities' });
      },
    },
    {
      key: 'menu',
      label: t.nav.menu,
      active: menuOpen || isMenuRouteActive,
      icon: menuOpen ? X : Menu,
      preload: 'menu-routes',
      onClick: () => {
        preloadRouteView('menu-routes');
        setMenuOpen((prev) => !prev);
      },
    },
  ];

  const menuDestinations: Array<{
    key: string;
    label: string;
    subtitle: string;
    badge: string;
    icon: typeof Wrench;
    active: boolean;
    preload: PreloadTarget;
    onClick: () => void;
  }> = [
    {
      key: 'tesda',
      label: t.nav.tesda,
      subtitle: 'NC II / NC III trades, diplomas & Bataan training centers',
      badge: 'Skills',
      icon: Wrench,
      active: currentRoute.view === 'tesda',
      preload: 'tesda',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'tesda' });
      },
    },
    {
      key: 'work-business',
      label: t.nav.work,
      subtitle: 'Jobs at AFAB & Clark plus DOLE, DTI & DOST youth grants',
      badge: 'Livelihood',
      icon: Briefcase,
      active: currentRoute.view === 'work-business',
      preload: 'work-business',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'work-business' });
      },
    },
    {
      key: 'commute',
      label: t.nav.commute,
      subtitle: 'MMDBCSI jeep & bus routes, travel time & 20% student fares',
      badge: 'Transit',
      icon: Bus,
      active: false,
      preload: 'commute-modal',
      onClick: () => {
        setMenuOpen(false);
        onOpenCommute();
      },
    },
    {
      key: 'about',
      label: t.nav.about,
      subtitle: 'Project guide, student researchers & verified school sources',
      badge: 'Info',
      icon: Info,
      active: currentRoute.view === 'about',
      preload: 'about',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'about' });
      },
    },
  ];

  return (
    <>
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="bottom-menu-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12, ease: 'easeOut' }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-30 bg-[#3B2312]/36 lg:hidden print:hidden"
            />
            <motion.div
              key="bottom-menu-sheet"
              role="dialog"
              aria-label="Mobile menu"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ ...SPRING.snappy, opacity: { duration: 0.12 } }}
              className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md will-change-transform lg:hidden print:hidden"
            >
              <div className="overflow-hidden rounded-3xl border border-[#DFD2BE] bg-[#FFFDF9] text-[#3B2312] shadow-[0_14px_32px_rgba(92,58,33,0.16)]">
                <div className="flex items-center justify-between border-b border-[#EDE3D4] bg-[#FAF4E8] px-4 py-3.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A6B00]">
                      More Pathways &amp; Tools
                    </p>
                    <p className="text-xs text-[#6B5342]">
                      Exit guides beyond college degrees
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                    className="ios26-btn-light inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C3A21] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2.5 p-3.5">
                  {menuDestinations.map((dest) => {
                    const DestIcon = dest.icon;
                    return (
                      <motion.button
                        key={dest.key}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING.snappy}
                        onPointerEnter={() => preloadRouteView(dest.preload)}
                        onTouchStart={() => preloadRouteView(dest.preload)}
                        onFocus={() => preloadRouteView(dest.preload)}
                        onClick={dest.onClick}
                        className={`group flex min-h-[60px] w-full items-center justify-between gap-3 rounded-full px-3.5 py-2.5 text-left cursor-pointer ${
                          dest.active
                            ? 'ios26-btn-gold text-[#3B2312]'
                            : 'ios26-btn-light text-[#3B2312]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                              dest.active
                                ? 'bg-[#5C3A21] text-[#FDE68A]'
                                : 'border border-[#D99B00]/45 bg-[#FFF6D6] text-[#854D0E]'
                            }`}
                          >
                            <DestIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-sm font-bold leading-tight text-[#3B2312]">
                              {dest.label}
                            </span>
                            <span
                              className={`mt-0.5 block truncate text-[11px] font-medium ${
                                dest.active ? 'text-[#4A2E1A]' : 'text-[#6B5342]'
                              }`}
                            >
                              {dest.subtitle}
                            </span>
                          </span>
                        </span>

                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                            dest.active
                              ? 'bg-[#5C3A21] text-[#FDE68A]'
                              : 'bg-[#FAF4E8] text-[#854D0E] group-hover:bg-[#F4B400] group-hover:text-[#3B2312]'
                          }`}
                        >
                          →
                        </span>
                      </motion.button>
                    );
                  })}

                  <div className="mt-1 flex items-center justify-between gap-2 rounded-2xl border border-[#EDE3D4] bg-[#FAF4E8] px-3 py-2.5 text-[11px]">
                    <button
                      type="button"
                      onClick={handleToggleSound}
                      aria-pressed={soundEnabled}
                      className="ios26-btn-light inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold text-[#5C3A21] cursor-pointer"
                    >
                      {soundEnabled ? (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#9A6B00]" aria-hidden="true" />
                          <span>Sound: On</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="h-3.5 w-3.5 text-[#6B5342]" aria-hidden="true" />
                          <span>Sound: Off</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1" role="group" aria-label="Tap animation style">
                      {(
                        [
                          { id: 'ring', label: 'Ring' },
                          { id: 'dot', label: 'Dot' },
                          { id: 'compass', label: 'Star' },
                          { id: 'none', label: 'Off' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={tapStyle === opt.id}
                          onClick={() => setTapStyle(opt.id)}
                          className={`min-h-[34px] rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            tapStyle === opt.id
                              ? 'ios26-btn-gold text-[#3B2312]'
                              : 'ios26-btn-light text-[#6B5342]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Mobile quick navigation"
        aria-hidden={hiddenForKeyboard && !menuOpen}
        className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md transition-[transform,opacity] duration-150 ease-out will-change-transform lg:hidden print:hidden ${
          hiddenForKeyboard && !menuOpen
            ? 'pointer-events-none translate-y-28 opacity-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <LayoutGroup id="bottom-nav-tabs">
          <div className="ios-glass grid h-[64px] grid-cols-4 items-center rounded-full px-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onPointerEnter={() => preloadRouteView(item.preload)}
                  onTouchStart={() => preloadRouteView(item.preload)}
                  onFocus={() => preloadRouteView(item.preload)}
                  onClick={item.onClick}
                  aria-current={item.active && item.key !== 'menu' ? 'page' : undefined}
                  aria-expanded={item.key === 'menu' ? menuOpen : undefined}
                  tabIndex={hiddenForKeyboard && !menuOpen ? -1 : undefined}
                  className={`relative flex h-[54px] items-center justify-center rounded-full px-1.5 transition-colors cursor-pointer ${
                    item.active
                      ? 'text-[#5C3A21] font-bold'
                      : 'text-[#4A3527] hover:text-[#3B2312] font-medium'
                  }`}
                >
                  {item.active && (
                    <motion.span
                      layoutId="bottom-nav-active-lens"
                      transition={SPRING.tab}
                      style={{ willChange: 'transform' }}
                      className="ios-lens absolute inset-0 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                  <motion.span
                    whileTap={{ scale: 0.92 }}
                    transition={SPRING.snappy}
                    className="relative flex w-full flex-col items-center justify-center gap-0.5"
                  >
                    <motion.span
                      className="inline-flex"
                      animate={{ scale: item.active ? 1.06 : 1 }}
                      transition={SPRING.tab}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                    <span className="max-w-full truncate text-[11px] leading-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  </motion.span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </nav>
    </>
  );
}
