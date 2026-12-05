/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { AdvisorsSection } from './components/AdvisorsSection';
import { AmbientBackground } from './components/AmbientBackground';
import { BackToTopButton } from './components/BackToTopButton';
import { HeroSection } from './components/HeroSection';
import { LeadershipSection } from './components/LeadershipSection';
import { Navbar } from './components/Navbar';
import { PartnersSection } from './components/PartnersSection';
import { ScrollTrailOverlay } from './components/ScrollTrailOverlay';
import { SectionReveal } from './components/SectionReveal';
import { TeamsSection } from './components/TeamsSection';
import { TrailingCursor } from './components/TrailingCursor';
import {
  getNextTheme,
  resolveInitialTheme,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from './utils/themeUtils';

const EventsSection = lazy(() =>
  import('./components/EventsSection').then((m) => ({ default: m.EventsSection }))
);
const FaqSection = lazy(() =>
  import('./components/FaqSection').then((m) => ({ default: m.FaqSection }))
);
const ContactSection = lazy(() =>
  import('./components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const CtaAndFooter = lazy(() =>
  import('./components/CtaAndFooter').then((m) => ({ default: m.CtaAndFooter }))
);

function SectionPlaceholder({ id, minHeight }: { id?: string; minHeight: string }) {
  return (
    <section
      id={id}
      style={{ minHeight }}
      className="mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.08] sm:px-6 lg:px-8"
      aria-busy="true"
    />
  );
}

function getInitialThemeFromClient(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    stored = null;
  }
  const systemDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return resolveInitialTheme(stored, systemDark);
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialThemeFromClient);
  const [activeTeamIndex, setActiveTeamIndex] = useState<number | null>(null);
  const [contactTopicPrefill, setContactTopicPrefill] = useState<string | undefined>(
    undefined
  );
  const lenisRef = useRef<Lenis | null>(null);

  // Sync `.dark` class on <html> and persist to localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in private sandboxes
    }
  }, [theme]);

  // Smooth scrolling via Lenis (auto-pauses on hidden tabs & when modal is open)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    let modalOpen = false;

    const stopRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const raf = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(raf);
      }
    };

    const onModalState = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      modalOpen = Boolean(detail?.open);
      if (modalOpen) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopRaf();
      } else {
        if (!modalOpen) lenis.start();
        startRaf();
      }
    };

    window.addEventListener('gdg-modal-state', onModalState);
    document.addEventListener('visibilitychange', onVisibilityChange);
    startRaf();

    return () => {
      window.removeEventListener('gdg-modal-state', onModalState);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopRaf();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => getNextTheme(prev));
  }, []);

  const handleNavigate = useCallback((href: string) => {
    const id = href.replace(/^#/, '');
    if (id === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleScrollTop = useCallback(() => {
    handleNavigate('#top');
  }, [handleNavigate]);

  const handleNavigateToContact = useCallback(
    (prefillTopic?: string) => {
      if (prefillTopic) {
        setContactTopicPrefill(prefillTopic);
      }
      handleNavigate('#contact');
    },
    [handleNavigate]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-white text-[#202124] transition-colors duration-150 dark:bg-black dark:text-[#F1F3F4]">
        <AmbientBackground />
        <ScrollTrailOverlay
          theme={theme}
          revealVersion={activeTeamIndex === null ? 0 : activeTeamIndex + 1}
        />
        <TrailingCursor theme={theme} />

        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
        />

        <main className="relative z-10">
          {/* 1. Intro Quote, One Line & Three.js Animation */}
          <HeroSection theme={theme} onNavigate={handleNavigate} />

          {/* 2. A Little About Us */}
          <SectionReveal staggerChildren={0.1}>
            <AboutSection />
          </SectionReveal>

          {/* 3. Five Teams, One Curious Community + Expandable Team Members Roster */}
          <SectionReveal staggerChildren={0.09}>
            <TeamsSection
              theme={theme}
              activeTeamIndex={activeTeamIndex}
              onChangeTeamIndex={setActiveTeamIndex}
            />
          </SectionReveal>

          {/* 4. Three Main Core Leaders */}
          <SectionReveal staggerChildren={0.08}>
            <LeadershipSection />
          </SectionReveal>

          {/* 5. Advisors (Faculty Advisor & Student Counselor) */}
          <SectionReveal staggerChildren={0.09}>
            <AdvisorsSection />
          </SectionReveal>

          {/* 6. Workshops & Events (CLI Terminal Window) — Lazy Loaded */}
          <Suspense fallback={<SectionPlaceholder id="events" minHeight="680px" />}>
            <SectionReveal staggerChildren={0.09}>
              <EventsSection onNavigateToContact={handleNavigateToContact} />
            </SectionReveal>
          </Suspense>

          {/* 7. Sponsors & Partners */}
          <SectionReveal staggerChildren={0.08}>
            <PartnersSection />
          </SectionReveal>

          {/* 8. Student FAQ Accordion — Lazy Loaded */}
          <Suspense fallback={<SectionPlaceholder id="faq" minHeight="520px" />}>
            <SectionReveal staggerChildren={0.08}>
              <FaqSection onNavigateToContact={handleNavigateToContact} />
            </SectionReveal>
          </Suspense>

          {/* 9. Contact Us — Lazy Loaded */}
          <Suspense fallback={<SectionPlaceholder id="contact" minHeight="560px" />}>
            <SectionReveal staggerChildren={0.09}>
              <ContactSection prefillTopic={contactTopicPrefill} />
            </SectionReveal>
          </Suspense>
        </main>

        <div className="relative z-10">
          <Suspense fallback={<div style={{ minHeight: '460px' }} aria-busy="true" />}>
            <SectionReveal staggerChildren={0.08}>
              <CtaAndFooter onNavigate={handleNavigate} />
            </SectionReveal>
          </Suspense>
        </div>

        {/* Floating Back to Top button with circular progress ring (after 500px) */}
        <BackToTopButton onScrollTop={handleScrollTop} />
      </div>
    </MotionConfig>
  );
}
