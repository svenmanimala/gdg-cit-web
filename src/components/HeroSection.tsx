import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { ThemeMode } from '../utils/themeUtils';
import { GoogleFourDots } from './GdgMark';
import { HeroSculptureCanvas } from './HeroSculptureCanvas';

interface HeroSectionProps {
  theme: ThemeMode;
  onNavigate: (href: string) => void;
}

const MARQUEE_REPEATS = [0, 1, 2, 3];

export const HeroSection: React.FC<HeroSectionProps> = ({ theme, onNavigate }) => {
  return (
    <section
      id="top"
      className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16 lg:pb-18"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left 6 Columns: Quote, One-Line Intro & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <h1 className="font-display text-[clamp(2.75rem,5.4vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.032em] text-[#202124] dark:text-[#F1F3F4]">
            Code together.
            <br />
            <span className="relative inline-block">
              Build together.
              <svg
                viewBox="0 0 380 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="pointer-events-none absolute -bottom-1.5 left-0 w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="heroGoogleStroke"
                    x1="0"
                    y1="0"
                    x2="380"
                    y2="0"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#4285F4" />
                    <stop offset="35%" stopColor="#EA4335" />
                    <stop offset="68%" stopColor="#FBBC04" />
                    <stop offset="100%" stopColor="#34A853" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M3 10.5C94 3.2 268 2.4 377 9.2"
                  stroke="url(#heroGoogleStroke)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-relaxed text-[#5F6368] sm:text-lg dark:text-[#9AA0A6]">
            A student-led developer community at Cambridge Institute of Technology turning
            campus curiosity into real software.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="#teams"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#teams');
              }}
              className="group inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-[#1A73E8] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(66,133,244,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1765CC] hover:shadow-[0_12px_28px_rgba(66,133,244,0.38)] dark:bg-[#4285F4] dark:text-black dark:hover:bg-[#5B98F6]"
            >
              <span>Explore our teams</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>

            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#about');
              }}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full border border-[#E8EAED] bg-white px-6 py-3 text-sm font-semibold text-[#202124] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4285F4]/40 hover:bg-[#F8F9FA] dark:border-white/15 dark:bg-[#0A0A0A] dark:text-[#F1F3F4] dark:hover:border-[#4285F4]/60 dark:hover:bg-[#141414]"
            >
              Get to know us
            </a>
          </div>
        </motion.div>

        {/* Right 6 Columns: Live Three.js Kinetic GDG Studio Sculpture */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <HeroSculptureCanvas theme={theme} />

          <div className="mt-3 flex items-center justify-between px-1 text-xs text-[#5F6368] dark:text-[#9AA0A6]">
            <span className="font-mono">Think it. Build it.</span>
            <span className="font-mono tabular-nums">gdgcit.in</span>
          </div>
        </motion.div>
      </div>

      {/* Full-Width Continuous Marquee Strip below CTAs & 3D Scene */}
      <div
        data-testid="hero-marquee"
        aria-label="GDG on Campus CIT Bengaluru"
        className="hero-marquee-wrapper relative mt-12 overflow-hidden border-y border-[#E8EAED] py-3.5 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] dark:border-white/[0.08] lg:mt-16"
      >
        <div className="animate-hero-marquee flex w-max items-center">
          {[0, 1].map((trackIdx) => (
            <div
              key={trackIdx}
              aria-hidden={trackIdx === 1}
              className="flex shrink-0 items-center"
            >
              {MARQUEE_REPEATS.map((itemIdx) => (
                <div
                  key={`${trackIdx}-${itemIdx}`}
                  className="flex shrink-0 items-center gap-6 pr-12 sm:gap-8 sm:pr-16"
                >
                  <GoogleFourDots dotClassName="h-1.5 w-1.5 rounded-full" />
                  <span className="whitespace-nowrap font-mono text-xs font-semibold tracking-[0.2em] text-[#202124] sm:text-[13px] dark:text-[#E8EAED]">
                    GDG ON CAMPUS · CIT BENGALURU
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
