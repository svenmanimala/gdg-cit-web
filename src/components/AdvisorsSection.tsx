import React from 'react';
import { ADVISORS } from '../data/siteData';
import { PersonCard } from './PersonCard';
import { RevealItem } from './SectionReveal';

export const AdvisorsSection: React.FC = () => {
  return (
    <section
      id="advisors"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.08] sm:px-6 lg:px-8 lg:py-24"
    >
      <RevealItem className="max-w-2xl">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#B06000] dark:text-[#FDD663]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FBBC04]" aria-hidden="true" />
          <span>GUIDANCE &amp; SUPPORT</span>
        </p>

        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.025em] text-[#202124] sm:text-4xl dark:text-[#F1F3F4]">
          Advisors
        </h2>

        <p className="mt-3 text-base leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
          Mentors who champion student initiatives, connect us with campus departments, and
          help every cohort raise the bar.
        </p>
      </RevealItem>

      <RevealItem className="mt-10 grid gap-6 lg:grid-cols-2">
        {ADVISORS.map((advisor, idx) => (
          <PersonCard
            key={advisor.id}
            person={advisor}
            variant="horizontal"
            delay={idx * 0.08}
          />
        ))}
      </RevealItem>
    </section>
  );
};
