import React, { memo, useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { NAV_ITEMS, SITE_META } from '../data/siteData';
import type { ThemeMode } from '../utils/themeUtils';
import { computeSegmentedProgress } from '../utils/dataHelpers';
import {
  computeScrollProgressRatio,
  findActiveSectionId,
} from '../utils/scrollUtils';
import { GdgMark } from './GdgMark';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string) => void;
}

const PROGRESS_COLORS = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'] as const;

export const Navbar: React.FC<NavbarProps> = memo(
  ({ theme, onToggleTheme, onNavigate }) => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [activeSection, setActiveSection] = useState<string>('');
    const ctaRef = useRef<HTMLAnchorElement | null>(null);
    const progressBarRef = useRef<HTMLDivElement | null>(null);
    const segmentRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileOpen(false);
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    // Direct-DOM scroll progress bar + cached section offset tracking (zero layout reads during scroll)
    useEffect(() => {
      let rafId = 0;
      let cacheTimer = 0;
      let cachedDocHeight = 1;
      let cachedViewportHeight = window.innerHeight;
      let cachedPositions: { id: string; docTop: number }[] = [];

      const refreshSectionCache = () => {
        const currentY = window.scrollY;
        cachedDocHeight = document.documentElement.scrollHeight;
        cachedViewportHeight = window.innerHeight;
        const next: { id: string; docTop: number }[] = [];
        for (const item of NAV_ITEMS) {
          const el = document.getElementById(item.id);
          if (el) {
            next.push({
              id: item.id,
              docTop: el.getBoundingClientRect().top + currentY,
            });
          }
        }
        cachedPositions = next;
      };

      const syncScrollUi = () => {
        rafId = 0;
        const currentY = window.scrollY;
        const progress = computeScrollProgressRatio(
          currentY,
          cachedDocHeight,
          cachedViewportHeight
        );

        const segments = computeSegmentedProgress(progress);
        for (let i = 0; i < segments.length; i++) {
          const segEl = segmentRefs.current[i];
          if (segEl) {
            segEl.style.transform = `scaleX(${segments[i]})`;
          }
        }
        if (progressBarRef.current) {
          progressBarRef.current.setAttribute(
            'aria-valuenow',
            String(Math.round(progress * 100))
          );
        }

        const triggerY = currentY + 200;
        const nextId = findActiveSectionId(cachedPositions, triggerY);
        setActiveSection((prev) => (prev === nextId ? prev : nextId));
      };

      const scheduleSync = () => {
        if (!rafId) {
          rafId = window.requestAnimationFrame(syncScrollUi);
        }
      };

      const scheduleCacheRefresh = () => {
        if (cacheTimer) window.clearTimeout(cacheTimer);
        cacheTimer = window.setTimeout(() => {
          cacheTimer = 0;
          refreshSectionCache();
          scheduleSync();
        }, 180);
      };

      refreshSectionCache();
      syncScrollUi();

      const resizeObserver =
        typeof ResizeObserver !== 'undefined' && document.body
          ? new ResizeObserver(scheduleCacheRefresh)
          : null;
      if (resizeObserver && document.body) {
        resizeObserver.observe(document.body);
      }

      window.addEventListener('scroll', scheduleSync, { passive: true });
      window.addEventListener('resize', scheduleCacheRefresh, { passive: true });

      return () => {
        window.removeEventListener('scroll', scheduleSync);
        window.removeEventListener('resize', scheduleCacheRefresh);
        resizeObserver?.disconnect();
        if (cacheTimer) window.clearTimeout(cacheTimer);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }, []);

    const handleCtaPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (e.pointerType === 'touch' || !ctaRef.current) return;
      const rect = ctaRef.current.getBoundingClientRect();
      const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5;
      const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3.5;
      ctaRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
    };

    const resetCtaOffset = () => {
      if (ctaRef.current) {
        ctaRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      setMobileOpen(false);
      onNavigate(href);
    };

    return (
      <header className="sticky top-0 z-50 w-full bg-white/95 shadow-[0_1px_0_rgba(32,33,36,0.06)] transition-colors duration-200 dark:bg-black/95 dark:shadow-[0_1px_0_rgba(255,255,255,0.08)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand lockup */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
            className="group flex shrink-0 items-center gap-3 rounded-lg py-1 focus-visible:outline-[#4285F4]"
            aria-label="Google Developer Groups — Cambridge Institute of Technology Home"
          >
            <GdgMark
              size={34}
              className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-105"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-bold tracking-tight text-[#202124] whitespace-nowrap dark:text-[#F1F3F4]">
                {SITE_META.chapterShort}
              </span>
              <span className="text-[11px] font-medium text-[#5F6368] whitespace-nowrap dark:text-[#9AA0A6]">
                {SITE_META.campusName}
              </span>
            </span>
          </a>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex xl:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`relative whitespace-nowrap shrink-0 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
                      : 'text-[#5F6368] hover:text-[#202124] dark:text-[#9AA0A6] dark:hover:text-[#F1F3F4]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-[#4285F4]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Actions: Theme Toggle + Magnetic CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            {/* Animated Sun / Moon Dark Mode toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={theme === 'dark'}
              className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8EAED] bg-[#F8F9FA] text-[#202124] transition-all duration-300 hover:border-[#4285F4]/60 hover:ring-4 hover:ring-[#4285F4]/15 dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#F1F3F4] dark:hover:border-[#FBBC04]/60 dark:hover:ring-[#FBBC04]/15"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -80, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 80, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center text-[#FBBC04]"
                  >
                    <Sun className="h-[18px] w-[18px]" strokeWidth={2.2} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 80, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -80, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center text-[#4285F4]"
                  >
                    <Moon className="h-[18px] w-[18px]" strokeWidth={2.2} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Primary magnetic blue CTA pill */}
            <a
              ref={ctaRef}
              href="#contact"
              onClick={(e) => handleLinkClick(e, '#contact')}
              onPointerMove={handleCtaPointerMove}
              onPointerLeave={resetCtaOffset}
              style={{ transform: 'translate3d(0px, 0px, 0)' }}
              className="group hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1A73E8] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(66,133,244,0.32)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-[#1765CC] hover:shadow-[0_6px_20px_rgba(66,133,244,0.42)] dark:bg-[#4285F4] dark:text-black dark:hover:bg-[#5B98F6] sm:inline-flex"
            >
              <span>Join the community</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E8EAED] bg-[#F8F9FA] text-[#202124] transition-colors hover:bg-[#EFEFEF] dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#F1F3F4] dark:hover:bg-[#161616] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Live 4-Color Scroll Progress Bar (driven directly via DOM refs) */}
        <div
          ref={progressBarRef}
          className="grid h-[3px] w-full grid-cols-4 bg-[#E8EAED]/80 dark:bg-white/[0.08]"
          role="progressbar"
          aria-label="Page reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          {PROGRESS_COLORS.map((color, idx) => (
            <div key={color} className="relative h-full overflow-hidden">
              <div
                className="absolute inset-0 opacity-25 dark:opacity-30"
                style={{ backgroundColor: color }}
              />
              <div
                ref={(el) => {
                  segmentRefs.current[idx] = el;
                }}
                className="h-full w-full origin-left transition-transform duration-75 ease-out"
                style={{
                  backgroundColor: color,
                  transform: 'scaleX(0)',
                }}
              />
            </div>
          ))}
        </div>

        {/* Mobile Drawer Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-b border-[#E8EAED] bg-white/95 backdrop-blur-xl dark:border-white/12 dark:bg-black/95 lg:hidden"
            >
              <nav
                aria-label="Mobile navigation"
                className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-[#4285F4]/10 text-[#1A73E8] dark:bg-[#4285F4]/15 dark:text-[#8AB4F8]'
                          : 'text-[#202124] hover:bg-[#F8F9FA] dark:text-[#F1F3F4] dark:hover:bg-white/5'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" />}
                    </a>
                  );
                })}

                <div className="mt-3 flex flex-col gap-3 border-t border-[#E8EAED] pt-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#E8EAED] bg-[#F8F9FA] px-4 py-2.5 text-sm font-medium text-[#202124] dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#F1F3F4]"
                  >
                    <span>Appearance</span>
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A73E8] dark:text-[#FBBC04]">
                      {theme === 'dark' ? (
                        <>
                          <Sun className="h-4 w-4" /> Dark Mode
                        </>
                      ) : (
                        <>
                          <Moon className="h-4 w-4" /> Light Mode
                        </>
                      )}
                    </span>
                  </button>

                  <a
                    href="#contact"
                    onClick={(e) => handleLinkClick(e, '#contact')}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-5 py-3 text-sm font-semibold text-white dark:bg-[#4285F4] dark:text-black"
                  >
                    <span>Join the community</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    );
  }
);
Navbar.displayName = 'Navbar';
