import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
}

export function BottomNavBar({
  currentRoute,
  onNavigate,
  onOpenCommute,
}: BottomNavBarProps) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(isTapSoundEnabled);
  const [tapStyle, setTapStyleState] = useState<TapStyleOption>(getTapStyle);

  useEffect(() => subscribeTapSoundPref(setSoundEnabled), []);
  useEffect(() => subscribeTapStylePref(setTapStyleState), []);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentRoute.view]);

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
    onClick: () => void;
  }> = [
    {
      key: 'home',
      label: t.nav.home,
      active: !menuOpen && currentRoute.view === 'home',
      icon: Home,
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
      onClick: () => setMenuOpen((prev) => !prev),
    },
  ];

  const menuDestinations: Array<{
    key: string;
    label: string;
    icon: typeof Wrench;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'tesda',
      label: t.nav.tesda,
      icon: Wrench,
      active: currentRoute.view === 'tesda',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'tesda' });
      },
    },
    {
      key: 'work-business',
      label: t.nav.work,
      icon: Briefcase,
      active: currentRoute.view === 'work-business',
      onClick: () => {
        setMenuOpen(false);
        onNavigate({ view: 'work-business' });
      },
    },
    {
      key: 'commute',
      label: t.nav.commute,
      icon: Bus,
      active: false,
      onClick: () => {
        setMenuOpen(false);
        onOpenCommute();
      },
    },
    {
      key: 'about',
      label: t.nav.about,
      icon: Info,
      active: currentRoute.view === 'about',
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
              transition={{ duration: 0.16 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-30 bg-[#231710]/45 backdrop-blur-[2px] lg:hidden print:hidden"
            />
            <motion.div
              key="bottom-menu-sheet"
              role="dialog"
              aria-label="Mobile menu"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={SPRING.sheet}
              className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md lg:hidden print:hidden"
            >
              <div className="space-y-2.5 rounded-3xl border border-[#B88200]/65 bg-[#5C3A21] p-3.5 text-[#FDF6EC] shadow-[0_22px_48px_rgba(20,10,4,0.52)]">
                <div className="grid grid-cols-2 gap-2">
                  {menuDestinations.map((dest) => {
                    const DestIcon = dest.icon;
                    return (
                      <motion.button
                        key={dest.key}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING.snappy}
                        onClick={dest.onClick}
                        className={`flex min-h-[48px] items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                          dest.active
                            ? 'border-[#F4B400] bg-[#F4B400] text-[#231710] shadow-[0_2px_0_#966A00]'
                            : 'border-white/15 bg-[#3A2312] text-[#FDF6EC] hover:border-[#F4B400]/60 hover:bg-[#4A2E1A]'
                        }`}
                      >
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            dest.active
                              ? 'bg-[#231710]/12 text-[#231710]'
                              : 'bg-[#F4B400]/18 text-[#F4B400]'
                          }`}
                        >
                          <DestIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="truncate">{dest.label}</span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="space-y-2 border-t border-white/12 pt-2.5">
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    aria-pressed={soundEnabled}
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#3A2312] px-4 py-2 text-xs font-semibold text-[#FDF6EC] transition-colors hover:bg-[#2F1B0D]"
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="h-4 w-4 text-[#F4B400]" aria-hidden="true" />
                        <span>Tap Sound Effects: On</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-4 w-4 text-[#FDF6EC]/60" aria-hidden="true" />
                        <span>Tap Sound Effects: Muted</span>
                      </>
                    )}
                  </button>

                  <div className="rounded-2xl border border-white/15 bg-[#3A2312] p-2.5 text-xs text-[#FDF6EC]">
                    <div className="mb-1.5 text-center font-semibold text-[#F4B400]">
                      Tap Animation Style
                    </div>
                    <div className="grid grid-cols-4 gap-1">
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
                          onClick={() => setTapStyle(opt.id)}
                          className={`rounded-xl py-1.5 text-center font-bold transition-colors ${
                            tapStyle === opt.id
                              ? 'bg-[#F4B400] text-[#231710]'
                              : 'bg-white/5 text-[#FDF6EC]/80 hover:bg-white/15'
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
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md lg:hidden print:hidden"
      >
        <div className="ios-glass grid h-[62px] grid-cols-4 items-center rounded-full px-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.key}
                type="button"
                onClick={item.onClick}
                whileTap={{ scale: 0.9 }}
                transition={SPRING.snappy}
                aria-current={item.active && item.key !== 'menu' ? 'page' : undefined}
                aria-expanded={item.key === 'menu' ? menuOpen : undefined}
                className={`relative flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-1.5 transition-colors ${
                  item.active
                    ? 'text-[#8A5300] font-bold'
                    : 'text-[#4A3527] hover:text-[#231710] font-medium'
                }`}
              >
                {item.active && (
                  <motion.span
                    layoutId="bottom-nav-active-lens"
                    transition={SPRING.bouncy}
                    className="ios-lens absolute inset-0 rounded-full"
                    aria-hidden="true"
                  />
                )}
                <motion.span
                  className="relative inline-flex"
                  animate={{ scale: item.active ? 1.08 : 1 }}
                  transition={SPRING.bouncy}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </motion.span>
                <span className="relative max-w-full truncate text-[11px] leading-tight whitespace-nowrap">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
