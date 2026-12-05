import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { CORE_TEAM } from '../data/siteData';
import { PersonCard } from './PersonCard';
import { RevealItem } from './SectionReveal';

export const LeadershipSection: React.FC = () => {
  const counterRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(counterRef, { once: true, amount: 0.1 });
  const targetCount = CORE_TEAM.length;
  const [displayCount, setDisplayCount] = useState(targetCount);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayCount(targetCount);
      return;
    }

    setDisplayCount(1);
    let current = 1;
    const timer = window.setInterval(() => {
      current += 1;
      setDisplayCount(current);
      if (current >= targetCount) {
        window.clearInterval(timer);
      }
    }, 140);

    return () => window.clearInterval(timer);
  }, [inView, targetCount]);

  return (
    <section
      id="leadership"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.1] sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Header Row with Animated Counter */}
      <RevealItem className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#D93025] dark:text-[#F28B82]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" aria-hidden="true" />
            <span>CORE LEADERSHIP</span>
          </p>

          <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202124] sm:text-4xl lg:text-[2.85rem] dark:text-[#F1F3F4]">
            Led by students.{' '}
            <span className="text-[#5F6368] dark:text-[#9AA0A6]">
              Built for students.
            </span>
          </h2>
        </div>

        {/* Animated Counter Badge */}
        <div
          ref={counterRef}
          className="inline-flex shrink-0 items-center gap-3 self-start rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] px-4 py-3 dark:border-white/[0.1] dark:bg-[#0A0A0A] md:self-auto"
        >
          <span className="font-mono text-2xl font-bold tracking-tight text-[#1A73E8] tabular-nums dark:text-[#8AB4F8]">
            {String(displayCount).padStart(2, '0')}
          </span>
          <span className="text-sm font-medium text-[#5F6368] dark:text-[#9AA0A6]">
            Core leaders
          </span>
        </div>
      </RevealItem>

      {/* Main Core Leaders Grid (3 Cards) */}
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CORE_TEAM.map((member, idx) => (
          <PersonCard
            key={member.id}
            person={member}
            variant="portrait"
            delay={idx * 0.08}
          />
        ))}
      </div>
    </section>
  );
};
