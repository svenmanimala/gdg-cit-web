import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ACCENT_STYLE_MAP, FAQ_ITEMS } from '../data/siteData';
import { RevealItem } from './SectionReveal';

interface FaqSectionProps {
  onNavigateToContact?: (prefillTopic?: string) => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onNavigateToContact }) => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.1] sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left 4 Columns: Editorial Heading */}
        <RevealItem className="lg:col-span-4">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#1A73E8] dark:text-[#8AB4F8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4285F4]" aria-hidden="true" />
            <span>COMMON QUESTIONS</span>
          </p>

          <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202124] sm:text-4xl dark:text-[#F1F3F4]">
            Joining GDG,{' '}
            <span className="text-[#5F6368] dark:text-[#9AA0A6]">answered.</span>
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#5F6368] sm:text-base dark:text-[#9AA0A6]">
            Everything students usually ask before attending their first session or joining
            one of our five campus teams.
          </p>

          {onNavigateToContact && (
            <button
              type="button"
              onClick={() => onNavigateToContact('General Community Question')}
              className="group mt-7 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E8EAED] bg-[#F8F9FA] px-5 py-2.5 text-sm font-semibold text-[#202124] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4285F4]/50 hover:bg-white dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#F1F3F4] dark:hover:border-[#4285F4]/60 dark:hover:bg-[#141414]"
            >
              <span>Still have a question?</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          )}
        </RevealItem>

        {/* Right 8 Columns: Accordion Stack */}
        <RevealItem className="space-y-3 lg:col-span-8">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            const accent = ACCENT_STYLE_MAP[item.accent];
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div
                key={item.id}
                data-testid={`faq-item-${item.id}`}
                className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                  isOpen
                    ? 'border-[#4285F4]/45 bg-white shadow-[0_10px_28px_rgba(32,33,36,0.05)] dark:border-white/20 dark:bg-[#0D0D0D]'
                    : 'border-[#E8EAED] bg-[#F8F9FA] hover:border-[#DADCE0] hover:bg-white dark:border-white/[0.1] dark:bg-[#080808] dark:hover:border-white/[0.18] dark:hover:bg-[#0D0D0D]'
                }`}
              >
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                  >
                    <span className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 font-mono text-xs font-bold tabular-nums ${accent.text}`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-sm font-bold leading-snug text-[#202124] sm:text-base dark:text-[#F1F3F4]">
                        {item.question}
                      </span>
                    </span>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] transition-transform duration-250 dark:border-white/12 dark:bg-[#141414] dark:text-[#9AA0A6] ${
                        isOpen ? 'rotate-180 border-[#4285F4]/40 text-[#1A73E8] dark:text-[#8AB4F8]' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#E8EAED] px-5 pt-4 pb-5 pl-12 text-sm leading-relaxed text-[#5F6368] dark:border-white/[0.08] dark:text-[#9AA0A6] sm:px-6 sm:pl-14 sm:text-[15px]">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </RevealItem>
      </div>
    </section>
  );
};
