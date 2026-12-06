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
  Wrench,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { SPRING } from '../utils/motion';

interface BottomNavBarProps {
  visible: boolean;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenCommute: () => void;
}

export function BottomNavBar({
  visible,
  currentRoute,
  onNavigate,
  onOpenCommute,
}: BottomNavBarProps) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentRoute.view]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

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
    <AnimatePresence>
      {visible && (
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
                  className="fixed inset-0 z-20 bg-[#231710]/35 backdrop-blur-[2px] md:hidden print:hidden"
                />
                <motion.div
                  key="bottom-menu-sheet"
                  role="dialog"
                  aria-label="More pathways menu"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.96 }}
                  transition={SPRING.sheet}
                  className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md md:hidden print:hidden"
                >
                  <div className="rounded-3xl border border-[#B88200]/65 bg-[#FFFDF9] p-3 shadow-[0_18px_42px_rgba(35,23,16,0.28)]">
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
                                ? 'border-[#B88200] bg-[#F4B400] text-[#231710] shadow-[0_2px_0_#966A00]'
                                : 'border-[#D99B00]/40 bg-[#FEF7E0] text-[#5C3A21] hover:border-[#B88200] hover:bg-[#FDE68A]'
                            }`}
                          >
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                dest.active
                                  ? 'bg-[#231710]/10 text-[#231710]'
                                  : 'bg-[#F4B400]/25 text-[#8A5300]'
                              }`}
                            >
                              <DestIcon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="truncate">{dest.label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <motion.nav
            aria-label="Mobile quick navigation"
            initial={{ opacity: 0, y: 64 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 64 }}
            transition={{ ...SPRING.sheet, opacity: { duration: 0.2 } }}
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md md:hidden print:hidden"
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
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
