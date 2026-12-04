import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Search, Volume2, VolumeX, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppRoute } from '../types/directory';
import { buildRouteHash } from '../utils/directory';
import {
  getSwipeStyle,
  getTapStyle,
  isTapSoundEnabled,
  setSwipeStyle,
  setTapSoundEnabled,
  setTapStyle,
  subscribeSwipeStylePref,
  subscribeTapSoundPref,
  subscribeTapStylePref,
  type SwipeStyleOption,
  type TapStyleOption,
} from '../utils/tapSound';
import {
  BACKDROP_VARIANTS,
  DROPDOWN_VARIANTS,
  PRESS,
  SPRING,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motion';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(isTapSoundEnabled);
  const [tapStyle, setTapStyleState] = useState<TapStyleOption>(getTapStyle);
  const [swipeStyle, setSwipeStyleState] = useState<SwipeStyleOption>(getSwipeStyle);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => subscribeTapSoundPref(setSoundEnabled), []);
  useEffect(() => subscribeTapStylePref(setTapStyleState), []);
  useEffect(() => subscribeSwipeStylePref(setSwipeStyleState), []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setTapSoundEnabled(next);
    setSoundEnabled(next);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const isActive = (
    target: 'home' | 'tracks' | 'universities' | 'tesda' | 'about',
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
    if (target === 'about') return currentRoute.view === 'about';
    return false;
  };

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const navItems: Array<{
    key: 'home' | 'tracks' | 'universities' | 'tesda' | 'about';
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
    { key: 'about', label: t.nav.about, route: { view: 'about' } },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#5C3A21] text-white shadow-[0_2px_0_rgba(35,23,16,0.2)] print:hidden">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-2.5 sm:gap-5 px-3 sm:px-6 lg:px-8">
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
              <img
                src="/assets/aistudio/received_4648486112095613_047fcebd.webp"
                alt="Mother Margherita De Brincat Catholic School, Inc. seal"
                className="h-full w-full rounded-full object-cover"
              />
            </a>
            <a
              href={buildRouteHash({ view: 'home' })}
              onClick={(e) => handleLinkClick(e, { view: 'home' })}
              className="font-display text-base sm:text-lg font-bold tracking-[-0.03em] text-white whitespace-nowrap shrink-0 transition-colors hover:text-[#F4B400]"
            >
              SHS Exit
            </a>
          </div>

          {/* Inline Top Search Bar inside Solid Brown Header (both Mobile & Desktop) */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenQuickSearch();
            }}
            aria-label={t.nav.searchPlaceholder}
            className="flex min-h-[36px] bg-[#FDF6EC] hover:bg-white flex-1 min-w-0 max-w-[210px] sm:max-w-xs lg:max-w-[230px] items-center gap-2 rounded-full px-3 py-1.5 text-left text-xs text-[#5C4738] transition-transform active:scale-[0.97]"
          >
            <Search
              className="h-3.5 w-3.5 shrink-0 text-[#8A5300]"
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
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#FDF6EC]"
          >
            {navItems.map((item) => {
              const active = isActive(item.key);
              return (
                <a
                  key={item.key}
                  href={buildRouteHash(item.route)}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-[#FDF6EC]/85 hover:text-[#F4B400]'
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
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher (EN | FIL) + Desktop CTA / Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={t.nav.langToggleAria}
              className="inline-flex h-8 items-center rounded-full bg-[#3A2312] p-0.5 shrink-0"
            >
              {(['en', 'fil'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`relative rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    lang === code
                      ? 'text-[#231710]'
                      : 'text-[#FDF6EC] hover:text-[#F4B400]'
                  }`}
                >
                  {lang === code && (
                    <motion.span
                      layoutId="lang-toggle-pill"
                      transition={SPRING.bouncy}
                      className="absolute inset-0 rounded-full bg-[#F4B400]"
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
              className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#3A2312] text-[#FDE68A] transition-colors hover:border-[#F4B400] hover:text-[#F4B400] active:scale-92"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 opacity-65" aria-hidden="true" />
              )}
            </button>

            <motion.button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartExplore();
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              transition={IOS_TAP}
              className="hidden lg:inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#F4B400] px-4 py-1.5 text-xs font-bold text-[#231710] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFC21A]"
            >
              {t.nav.explore}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={IOS_TAP}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-[#432815] border border-[#74492A] text-white lg:hidden hover:bg-[#3A2312] transition-colors"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={mobileMenuOpen ? 'close' : 'open'}
                  initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                  transition={SPRING.snappy}
                  className="inline-flex"
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Menu className="h-5 w-5" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Smooth Fixed Full-Screen Overlay Mobile Menu (does not shift or scroll the page) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 top-14 sm:top-16 z-[45] lg:hidden print:hidden">
            <motion.div
              aria-hidden="true"
              variants={BACKDROP_VARIANTS}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-14 sm:top-16 bg-[#231710]/55 backdrop-blur-xs"
            />

            <motion.nav
              id="mobile-navigation-drawer"
              aria-label="Mobile navigation"
              variants={DROPDOWN_VARIANTS}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ transformOrigin: 'top center' }}
              className="relative z-10 max-h-[calc(100svh-56px)] overflow-y-auto border-t border-white/10 bg-[#5C3A21] px-4 py-4 shadow-[0_22px_48px_rgba(20,10,4,0.52)]"
            >
              <motion.div
                className="flex flex-col gap-1.5"
                variants={STAGGER_CONTAINER}
                initial="hidden"
                animate="visible"
              >
                {navItems.map((item) => {
                  const active = isActive(item.key);
                  return (
                    <motion.a
                      variants={STAGGER_ITEM}
                      whileTap={{ scale: 0.96 }}
                      key={item.key}
                      href={buildRouteHash(item.route)}
                      onClick={(e) => handleLinkClick(e, item.route)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[46px] items-center justify-center rounded-2xl px-4 text-base font-medium transition-colors ${
                        active
                          ? 'bg-[#F4B400] text-[#231710] font-semibold'
                          : 'text-[#FDF6EC] hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </motion.a>
                  );
                })}
                <motion.div
                  variants={STAGGER_ITEM}
                  className="pt-3 mt-2 border-t border-white/10 space-y-2"
                >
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
                    <div className="mb-1.5 text-center font-semibold text-[#F4B400]">Tap Animation Style</div>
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

                  <div className="rounded-2xl border border-white/15 bg-[#3A2312] p-2.5 text-xs text-[#FDF6EC]">
                    <div className="mb-1.5 text-center font-semibold text-[#F4B400]">Swipe Trail Style</div>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { id: 'sparkles', label: 'Spark' },
                          { id: 'dust', label: 'Dust' },
                          { id: 'crystal', label: 'Crystal' },
                          { id: 'off', label: 'Off' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSwipeStyle(opt.id)}
                          className={`rounded-xl py-1.5 text-center font-bold transition-colors ${
                            swipeStyle === opt.id
                              ? 'bg-[#F4B400] text-[#231710]'
                              : 'bg-white/5 text-[#FDF6EC]/80 hover:bg-white/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={PRESS.whileTap}
                    transition={PRESS.transition}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onStartExplore();
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-2xl bg-[#F4B400] px-4 py-2.5 text-sm font-bold text-[#231710] transition-colors hover:bg-[#E0A300]"
                  >
                    {t.nav.explore}
                  </motion.button>
                </motion.div>
              </motion.div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
