import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ACCENT_STYLE_MAP, PARTNERS, type PartnerItem } from '../data/siteData';
import { RevealItem } from './SectionReveal';

const PartnerLogoPlaque: React.FC<{ partner: PartnerItem }> = ({ partner }) => {
  const [imgError, setImgError] = useState(false);
  const accentHex = ACCENT_STYLE_MAP[partner.accent].hex;

  return (
    <div className="flex h-[84px] w-full items-center justify-center rounded-2xl border border-[#E8EAED] bg-white px-4 py-3 shadow-2xs transition-transform duration-300 group-hover:scale-[1.02] dark:border-white/20 dark:bg-white/95">
      {!imgError ? (
        <img
          src={partner.logoUrl}
          alt={`${partner.name} logo`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="max-h-12 w-auto max-w-full object-contain"
        />
      ) : (
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold text-white"
          style={{ backgroundColor: accentHex }}
        >
          {partner.monogram}
        </span>
      )}
    </div>
  );
};

export const PartnersSection: React.FC = () => {
  return (
    <section
      id="partners"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.08] sm:px-6 lg:px-8 lg:py-24"
    >
      <RevealItem className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#5F6368] dark:text-[#9AA0A6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" aria-hidden="true" />
          <span>ZYNEX · WITH THANKS</span>
        </p>

        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.025em] text-[#202124] sm:text-4xl dark:text-[#F1F3F4]">
          Built together with our partners.
        </h2>

        <p className="mt-3 text-base text-[#5F6368] dark:text-[#9AA0A6]">
          Organizations and student communities empowering workshops, mentorship, and ZYNEX
          at Cambridge Institute of Technology.
        </p>
      </RevealItem>

      {/* 5 Sponsor Logo Cards with actual logo above each sponsor name */}
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {PARTNERS.map((partner) => (
          <RevealItem key={partner.id}>
            <a
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`partner-card-${partner.id}`}
              className="group relative flex h-full flex-col justify-between rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#DADCE0] hover:bg-white hover:shadow-[0_16px_38px_rgba(32,33,36,0.08)] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:hover:border-white/[0.22] dark:hover:bg-[#121212] dark:hover:shadow-[0_20px_44px_rgba(0,0,0,0.75)]"
              aria-label={`Visit ${partner.name} official website`}
            >
              <PartnerLogoPlaque partner={partner} />

              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-[#202124] dark:text-[#F1F3F4]">
                    {partner.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                    {partner.category}
                  </p>
                </div>
                <ExternalLink
                  className="h-4 w-4 shrink-0 text-[#5F6368] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1A73E8] dark:text-[#9AA0A6] dark:group-hover:text-[#8AB4F8]"
                  aria-hidden="true"
                />
              </div>
            </a>
          </RevealItem>
        ))}
      </div>
    </section>
  );
};
