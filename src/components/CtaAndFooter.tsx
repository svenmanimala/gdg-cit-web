import React from 'react';
import { ArrowRight, Instagram, Linkedin, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { NAV_ITEMS, SITE_META } from '../data/siteData';
import { GdgMark } from './GdgMark';

interface CtaAndFooterProps {
  onNavigate: (href: string) => void;
}

export const CtaAndFooter: React.FC<CtaAndFooterProps> = ({ onNavigate }) => {
  return (
    <>
      {/* Full-Width Diagonal Slash-Split CTA Banner: Blue Left / Theme-Adaptive Black & White Orbit Right */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <motion.div
          data-testid="cta-slash-banner"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[32px] border border-[#E8EAED] bg-white shadow-[0_24px_60px_rgba(32,33,36,0.12)] transition-colors duration-300 dark:border-white/[0.14] dark:bg-black dark:shadow-[0_28px_70px_rgba(0,0,0,0.85)]"
        >
          {/* Desktop Diagonal Slash Blue Panel on Left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-br from-[#1A73E8] via-[#2563EB] to-[#174EA6] md:block"
            style={{
              clipPath: 'polygon(0 0, 63% 0, 51% 100%, 0 100%)',
            }}
          />

          {/* Subtle Diagonal Slash Edge Accent Line (Desktop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          >
            <line
              x1="63"
              y1="0"
              x2="51"
              y2="100"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.45"
            />
          </svg>

          {/* Responsive Two-Column Layout */}
          <div className="relative z-10 grid md:grid-cols-12 md:items-stretch">
            {/* Left Side: Royal Blue Editorial Copy & CTA */}
            <div className="relative bg-gradient-to-br from-[#1A73E8] via-[#2563EB] to-[#174EA6] px-7 py-12 text-white md:col-span-7 md:bg-none md:px-12 md:py-16 lg:px-16">
              <div className="max-w-lg">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-white/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC04]" aria-hidden="true" />
                  <span>YOUR NEXT CHAPTER STARTS HERE</span>
                </p>

                <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.14] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.6rem]">
                  Bring your curiosity.
                  <br />
                  Leave with something built.
                </h2>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/88 sm:text-base">
                  Join workshops, ship open-source projects, and connect with student developers
                  across Cambridge Institute of Technology, Bengaluru.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={SITE_META.gdgExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3 text-sm font-bold text-[#1A73E8] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F8F9FA] hover:shadow-lg"
                  >
                    <span>Explore the GDG community</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              {/* Mobile Diagonal Slash Transition into Bottom Orbit Half */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 14"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-[1px] left-0 h-6 w-full md:hidden"
              >
                <polygon
                  points="0,14 100,0 100,14"
                  className="fill-white dark:fill-black"
                />
              </svg>
            </div>

            {/* Right Side: Pure White (Light Mode) / Pitch Black (Dark Mode) Concentric Orbit Stage */}
            <div
              data-testid="cta-orbit-side"
              className="relative flex min-h-[290px] items-center justify-center overflow-hidden bg-white px-6 py-10 transition-colors duration-300 dark:bg-black md:col-span-5 md:min-h-[340px] md:bg-transparent md:dark:bg-transparent md:py-12"
            >
              {/* Soft subtle ambient radial halo behind orbits */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(66,133,244,0.14)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(66,133,244,0.22)_0%,transparent_70%)]"
              />

              {/* Centered Unclipped Concentric Orbit Assembly */}
              <div
                aria-hidden="true"
                className="relative flex h-[248px] w-[248px] shrink-0 items-center justify-center sm:h-[268px] sm:w-[268px]"
              >
                {/* Outer Ring + Blue & Yellow Orbiting Dots */}
                <div className="animate-orbit-slow absolute inset-0 rounded-full border border-[#202124]/15 dark:border-white/20">
                  <span className="absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4285F4] shadow-[0_0_14px_rgba(66,133,244,0.85)]" />
                  <span className="absolute bottom-0 left-1/2 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#FBBC04] shadow-[0_0_14px_rgba(251,188,4,0.85)]" />
                </div>

                {/* Middle Dashed Ring + Red & Green Counter-Orbiting Dots */}
                <div className="animate-orbit-reverse absolute inset-9 rounded-full border border-dashed border-[#202124]/20 dark:border-white/25">
                  <span className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-[#EA4335] shadow-[0_0_14px_rgba(234,67,53,0.85)]" />
                  <span className="absolute left-0 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#34A853] shadow-[0_0_14px_rgba(52,168,83,0.85)]" />
                </div>

                {/* Inner Subtle Guide Ring */}
                <div className="absolute inset-[74px] rounded-full border border-[#202124]/10 dark:border-white/12" />

                {/* Center GDG Emblem Hub */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-[#E8EAED] bg-white shadow-[0_10px_28px_rgba(32,33,36,0.12)] dark:border-white/18 dark:bg-[#0A0A0A] dark:shadow-[0_12px_32px_rgba(0,0,0,0.9)]">
                  <GdgMark size={40} />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E8EAED] bg-[#F8F9FA]/80 transition-colors duration-200 dark:border-white/[0.1] dark:bg-black">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            {/* Brand + Tagline */}
            <div className="max-w-md">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#top');
                }}
                className="inline-flex items-center gap-3"
              >
                <GdgMark size={32} />
                <span className="flex flex-col leading-tight">
                  <span className="font-display text-sm font-bold text-[#202124] dark:text-[#F1F3F4]">
                    {SITE_META.chapterShort}
                  </span>
                  <span className="text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                    {SITE_META.campusName}
                  </span>
                </span>
              </a>
              <p className="mt-3 text-sm leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
                {SITE_META.tagline}
              </p>
            </div>

            {/* Social Links (Instagram @gdg.cit, LinkedIn, Email) */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={SITE_META.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GDG CIT on Instagram (${SITE_META.socials.instagramHandle})`}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E8EAED] bg-white px-4 text-xs font-semibold text-[#5F6368] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EA4335]/50 hover:text-[#EA4335] dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#9AA0A6] dark:hover:border-[#EA4335]/60 dark:hover:text-[#F28B82]"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{SITE_META.socials.instagramHandle}</span>
              </a>
              <a
                href={SITE_META.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GDG CIT on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4285F4]/50 hover:text-[#4285F4] dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#9AA0A6] dark:hover:border-[#4285F4]/60 dark:hover:text-[#8AB4F8]"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SITE_META.socials.email}
                aria-label="Email GDG CIT"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FBBC04]/60 hover:text-[#B06000] dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#9AA0A6] dark:hover:border-[#FBBC04]/60 dark:hover:text-[#FDD663]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Bottom Row: Copyright + Quick Links */}
          <div className="mt-10 flex flex-col justify-between gap-4 border-t border-[#E8EAED] pt-6 text-xs text-[#5F6368] dark:border-white/[0.08] dark:text-[#9AA0A6] sm:flex-row sm:items-center">
            <p>{SITE_META.copyright}</p>

            <nav aria-label="Footer quick links" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="transition-colors hover:text-[#202124] dark:hover:text-[#F1F3F4]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
};
