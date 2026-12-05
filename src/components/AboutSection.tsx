import React from 'react';
import { Code2, Rocket, Users } from 'lucide-react';
import { ABOUT_PILLARS, ACCENT_STYLE_MAP, type AboutPillar } from '../data/siteData';
import { RevealItem } from './SectionReveal';

const ICON_MAP: Record<AboutPillar['iconKey'], React.ComponentType<{ className?: string }>> = {
  code: Code2,
  users: Users,
  rocket: Rocket,
};

const CHAPTER_METRICS = [
  { value: '05', label: 'Specialized tracks' },
  { value: '03', label: 'Core organizers' },
] as const;

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.08] sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left 5 Columns: Architectural Editorial Header & Metric Ledger */}
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <RevealItem>
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#1A73E8] dark:text-[#8AB4F8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" aria-hidden="true" />
              <span>A LITTLE ABOUT US</span>
            </p>

            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202124] sm:text-4xl lg:text-[2.85rem] dark:text-[#F1F3F4]">
              A place to learn.
              <br />
              <span className="text-[#5F6368] dark:text-[#9AA0A6]">
                A community to grow.
              </span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#5F6368] sm:text-[17px] dark:text-[#9AA0A6]">
              Google Developer Groups on Campus at Cambridge Institute of Technology bridges
              classroom theory with hands-on software engineering. Whether you are writing
              your first script or shipping cloud architectures, you belong here.
            </p>
          </RevealItem>

          {/* Clean Unboxed Architectural Ledger */}
          <RevealItem className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E8EAED] pt-6 dark:border-white/[0.08]">
            {CHAPTER_METRICS.map((metric) => (
              <div key={metric.label}>
                <p className="font-mono text-2xl font-bold tracking-tight text-[#202124] tabular-nums sm:text-3xl dark:text-[#F1F3F4]">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs leading-snug text-[#5F6368] dark:text-[#9AA0A6]">
                  {metric.label}
                </p>
              </div>
            ))}
          </RevealItem>
        </div>

        {/* Right 7 Columns: Numbered Editorial Manifesto Rows */}
        <div className="divide-y divide-[#E8EAED] border-y border-[#E8EAED] dark:divide-white/[0.08] dark:border-white/[0.08] lg:col-span-7">
          {ABOUT_PILLARS.map((pillar, idx) => {
            const Icon = ICON_MAP[pillar.iconKey];
            const accent = ACCENT_STYLE_MAP[pillar.accent];
            const chapterNum = String(idx + 1).padStart(2, '0');

            return (
              <RevealItem key={pillar.id}>
                <article className="group relative py-8 transition-colors sm:py-9">
                  {/* Subtle expanding top hairline accent on hover */}
                  <span
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 ${accent.barBg}`}
                    aria-hidden="true"
                  />

                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
                    <div className="flex shrink-0 items-center gap-4">
                      <span
                        className={`font-mono text-sm font-bold tracking-wider tabular-nums ${accent.text}`}
                      >
                        {chapterNum}
                      </span>
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3 ${accent.softBg} ${accent.softBorder} ${accent.text}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="flex-1">
                      <h3 className="font-display text-xl font-bold tracking-tight text-[#202124] sm:text-2xl dark:text-[#F1F3F4]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368] sm:text-base dark:text-[#9AA0A6]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </article>
              </RevealItem>
            );
          })}
        </div>
      </div>
    </section>
  );
};
