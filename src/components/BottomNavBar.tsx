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
    subtitle: string;
    badge: string;
    icon: typeof Wrench;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'tesda',
      label: t.nav.tesda,
      subtitle: 'NC II / NC III trades, diplomas & Bataan training centers',
      badge: 'Skills',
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
      subtitle: 'Jobs at AFAB & Clark plus DOLE, DTI & DOST youth grants',
      badge: 'Livelihood',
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
      subtitle: 'MMDBCSI jeep & bus routes, travel time & 20% student fares',
      badge: 'Transit',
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
      subtitle: 'Project guide, student researchers & verified school sources',
      badge: 'Info',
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
              className="fixed inset-0 z-30 bg-[#3B2312]/30 backdrop-blur-[2px] lg:hidden print:hidden"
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
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFD2BE] bg-white text-[#5C3A21] hover:bg-[#FFFBEB]"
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
                        onClick={dest.onClick}
                        className={`group flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                          dest.active
                            ? 'border-[#D99B00]/75 bg-[#F4B400] text-[#3B2312]'
                            : 'border-[#EDE3D4] bg-white text-[#3B2312] hover:border-[#D99B00]/65 hover:bg-[#FFFBEB]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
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
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DFD2BE] bg-white px-3 py-1.5 font-semibold text-[#5C3A21] hover:border-[#D99B00]"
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
                          onClick={() => setTapStyle(opt.id)}
                          className={`min-h-[34px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            tapStyle === opt.id
                              ? 'bg-[#F4B400] text-[#3B2312]'
                              : 'bg-white/80 text-[#6B5342] hover:bg-white'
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
        <div className="ios-glass grid h-[64px] grid-cols-4 items-center rounded-full px-1.5">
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
                className={`relative flex h-[54px] flex-col items-center justify-center gap-0.5 rounded-full px-1.5 transition-colors ${
                  item.active
                    ? 'text-[#5C3A21] font-bold'
                    : 'text-[#4A3527] hover:text-[#3B2312] font-medium'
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
