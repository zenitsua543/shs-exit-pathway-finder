import { AnimatePresence, motion } from 'motion/react';
import { Briefcase, Building2, Bus, Compass, Home, Wrench } from 'lucide-react';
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

  const isTracksActive =
    currentRoute.view === 'tracks' ||
    currentRoute.view === 'cluster-programs' ||
    currentRoute.view === 'strands' ||
    currentRoute.view === 'strand-programs' ||
    currentRoute.view === 'program-detail';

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
      active: currentRoute.view === 'home',
      icon: Home,
      onClick: () => onNavigate({ view: 'home' }),
    },
    {
      key: 'tracks',
      label: t.nav.tracks,
      active: isTracksActive,
      icon: Compass,
      onClick: () => onNavigate({ view: 'tracks' }),
    },
    {
      key: 'schools',
      label: t.nav.schools,
      active: currentRoute.view === 'universities',
      icon: Building2,
      onClick: () => onNavigate({ view: 'universities' }),
    },
    {
      key: 'tesda',
      label: t.nav.tesda,
      active: currentRoute.view === 'tesda',
      icon: Wrench,
      onClick: () => onNavigate({ view: 'tesda' }),
    },
    {
      key: 'work-business',
      label: t.nav.workShort,
      active: currentRoute.view === 'work-business',
      icon: Briefcase,
      onClick: () => onNavigate({ view: 'work-business' }),
    },
    {
      key: 'commute',
      label: t.nav.commute,
      active: false,
      icon: Bus,
      onClick: onOpenCommute,
    },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Mobile quick navigation"
          initial={{ opacity: 0, y: 64 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 64 }}
          transition={{ ...SPRING.sheet, opacity: { duration: 0.2 } }}
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md md:hidden print:hidden"
        >
          <div className="ios-glass grid h-[62px] grid-cols-6 items-center rounded-full px-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  whileTap={{ scale: 0.88 }}
                  transition={SPRING.snappy}
                  aria-current={item.active ? 'page' : undefined}
                  className={`relative flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-colors ${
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
                    animate={{ scale: item.active ? 1.1 : 1 }}
                    transition={SPRING.bouncy}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </motion.span>
                  <span className="relative max-w-full truncate text-[10px] leading-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
