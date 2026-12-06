import React, { useState } from 'react';
import { Camera, Github, Instagram, Linkedin, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ACCENT_STYLE_MAP,
  type BrandAccent,
  type PersonProfile,
} from '../data/siteData';
import { hasActiveSocials, isPlaceholderPerson } from '../utils/dataHelpers';

interface PersonCardProps {
  person: PersonProfile;
  variant?: 'portrait' | 'compact' | 'horizontal';
  highlighted?: boolean;
  delay?: number;
  animateOnMount?: boolean;
}

const ACCENT_HOVER_GLOW: Record<BrandAccent, string> = {
  blue: 'hover:border-[#4285F4]/60 hover:shadow-[0_18px_40px_rgba(66,133,244,0.16),0_0_0_1px_rgba(66,133,244,0.22)] dark:hover:border-[#4285F4]/70 dark:hover:shadow-[0_20px_48px_rgba(66,133,244,0.22),0_0_0_1px_rgba(66,133,244,0.3)]',
  green:
    'hover:border-[#34A853]/60 hover:shadow-[0_18px_40px_rgba(52,168,83,0.16),0_0_0_1px_rgba(52,168,83,0.22)] dark:hover:border-[#34A853]/70 dark:hover:shadow-[0_20px_48px_rgba(52,168,83,0.22),0_0_0_1px_rgba(52,168,83,0.3)]',
  red: 'hover:border-[#EA4335]/60 hover:shadow-[0_18px_40px_rgba(234,67,53,0.16),0_0_0_1px_rgba(234,67,53,0.22)] dark:hover:border-[#EA4335]/70 dark:hover:shadow-[0_20px_48px_rgba(234,67,53,0.22),0_0_0_1px_rgba(234,67,53,0.3)]',
  yellow:
    'hover:border-[#FBBC04]/70 hover:shadow-[0_18px_40px_rgba(251,188,4,0.18),0_0_0_1px_rgba(251,188,4,0.26)] dark:hover:border-[#FBBC04]/75 dark:hover:shadow-[0_20px_48px_rgba(251,188,4,0.22),0_0_0_1px_rgba(251,188,4,0.32)]',
  purple:
    'hover:border-[#7C5CFF]/60 hover:shadow-[0_18px_40px_rgba(124,92,255,0.16),0_0_0_1px_rgba(124,92,255,0.22)] dark:hover:border-[#7C5CFF]/70 dark:hover:shadow-[0_20px_48px_rgba(124,92,255,0.24),0_0_0_1px_rgba(124,92,255,0.3)]',
};

export const PersonCard: React.FC<PersonCardProps> = ({
  person,
  variant = 'portrait',
  highlighted = false,
  delay = 0,
  animateOnMount = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const accent = ACCENT_STYLE_MAP[person.accent];
  const hoverGlow = ACCENT_HOVER_GLOW[person.accent];
  const isPlaceholder = isPlaceholderPerson(person) || imgError;
  const showSocials = !isPlaceholder && hasActiveSocials(person);

  const motionRevealProps = animateOnMount
    ? {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
      }
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
      };

  const renderSocialLinks = (compactSizing = false) => {
    const btnSize = compactSizing ? 'h-9 w-9' : 'h-10 w-10';
    return (
      <>
        {person.socials?.linkedin && (
          <a
            href={person.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${person.name} on LinkedIn`}
            className={`inline-flex ${btnSize} items-center justify-center rounded-xl border border-[#E8EAED] bg-white text-[#5F6368] transition-[transform,border-color,color,box-shadow] duration-150 hover:-translate-y-1 hover:border-[#4285F4]/50 hover:text-[#1A73E8] hover:shadow-sm dark:border-white/12 dark:bg-[#141414] dark:text-[#9AA0A6] dark:hover:border-[#4285F4]/60 dark:hover:text-[#8AB4F8]`}
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {person.socials?.github && (
          <a
            href={person.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${person.name} on GitHub`}
            className={`inline-flex ${btnSize} items-center justify-center rounded-xl border border-[#E8EAED] bg-white text-[#5F6368] transition-[transform,border-color,color,box-shadow] duration-150 hover:-translate-y-1 hover:border-[#202124]/40 hover:text-[#202124] hover:shadow-sm dark:border-white/12 dark:bg-[#141414] dark:text-[#9AA0A6] dark:hover:border-white/40 dark:hover:text-white`}
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {person.socials?.instagram && (
          <a
            href={person.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${person.name} on Instagram`}
            className={`inline-flex ${btnSize} items-center justify-center rounded-xl border border-[#E8EAED] bg-white text-[#5F6368] transition-[transform,border-color,color,box-shadow] duration-150 hover:-translate-y-1 hover:border-[#EA4335]/50 hover:text-[#D93025] hover:shadow-sm dark:border-white/12 dark:bg-[#141414] dark:text-[#9AA0A6] dark:hover:border-[#EA4335]/60 dark:hover:text-[#F28B82]`}
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </>
    );
  };

  if (variant === 'horizontal') {
    return (
      <motion.article
        {...motionRevealProps}
        transition={{ duration: 0.36, delay, ease: [0.16, 1, 0.3, 1] }}
        className={`group relative flex flex-col overflow-hidden rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:z-10 hover:-translate-y-1.5 hover:scale-[1.01] hover:bg-white dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:hover:bg-[#121212] sm:flex-row sm:items-center sm:gap-6 sm:p-6 ${hoverGlow}`}
      >
        {/* Subtle ambient corner glow fading in on hover */}
        <span
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${accent.glow}`}
          aria-hidden="true"
        />

        <span
          className={`absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-[0.2] transition-transform duration-300 group-hover:scale-x-100 ${accent.barBg}`}
          aria-hidden="true"
        />

        {/* Media box */}
        <div className="relative z-10 h-56 w-full shrink-0 overflow-hidden rounded-2xl border border-[#E8EAED] bg-white transition-transform duration-300 group-hover:scale-[1.02] dark:border-white/[0.1] dark:bg-[#111111] sm:h-44 sm:w-40">
          {isPlaceholder ? (
            <div className="shimmer-surface flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#EFEFEF]/80 px-3 text-center dark:bg-[#111111]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DADCE0] bg-white text-[#5F6368] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 dark:border-white/12 dark:bg-[#1A1A1A] dark:text-[#9AA0A6]">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                Photo to be added
              </span>
            </div>
          ) : (
            <img
              src={person.photoUrl ?? ''}
              alt={`${person.name} — ${person.role}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )}
        </div>

        {/* Info column */}
        <div className="relative z-10 mt-5 flex min-w-0 flex-1 flex-col justify-between sm:mt-0">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#5F6368] tabular-nums dark:text-[#9AA0A6]">
              <span className={accent.text}>{person.index}</span> · {person.role}
            </p>
            <h3
              className={`mt-2 font-display text-xl font-bold leading-snug tracking-tight transition-colors duration-200 ${
                isPlaceholder
                  ? 'text-[#5F6368] group-hover:text-[#202124] dark:text-[#9AA0A6] dark:group-hover:text-[#F1F3F4]'
                  : 'text-[#202124] dark:text-[#F1F3F4]'
              }`}
            >
              {person.name}
            </h3>
            {(person.bio || person.subtitle) && (
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
                {person.bio ?? person.subtitle}
              </p>
            )}
          </div>

          {showSocials && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {renderSocialLinks(false)}
            </div>
          )}
        </div>
      </motion.article>
    );
  }

  // Portrait (Core Team & Team Leadership) & Compact (Team Members)
  const isCompact = variant === 'compact';

  return (
    <motion.article
      {...motionRevealProps}
      transition={{ duration: 0.36, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-[#F8F9FA] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:z-10 hover:-translate-y-2 hover:scale-[1.015] hover:bg-white dark:bg-[#0A0A0A] dark:hover:bg-[#121212] ${hoverGlow} ${
        highlighted
          ? 'border-[#4285F4] ring-2 ring-[#4285F4]/30 dark:border-[#4285F4]'
          : 'border-[#E8EAED] dark:border-white/[0.1]'
      }`}
    >
      {/* Subtle accent radial sheen fading in on hover */}
      <span
        className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-b opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${accent.glow}`}
        aria-hidden="true"
      />

      {/* Top accent bar */}
      <span
        className={`absolute inset-x-0 top-0 z-20 h-1 origin-left transition-transform duration-300 ${
          highlighted ? 'scale-x-100' : 'scale-x-[0.22] group-hover:scale-x-100'
        } ${accent.barBg}`}
        aria-hidden="true"
      />

      {/* Image / Shimmer Slot */}
      <div
        className={`relative w-full overflow-hidden bg-[#EFEFEF] dark:bg-[#111111] ${
          isCompact ? 'aspect-[4/3.7]' : 'aspect-[4/3.6]'
        }`}
      >
        {isPlaceholder ? (
          <div className="shimmer-surface flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DADCE0] bg-white/90 text-[#5F6368] shadow-xs transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 dark:border-white/12 dark:bg-[#1A1A1A] dark:text-[#9AA0A6]">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
              Photo to be added
            </span>
          </div>
        ) : (
          <img
            src={person.photoUrl ?? ''}
            alt={`${person.name} — ${person.role}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
      </div>

      {/* Details */}
      <div
        className={`relative z-10 flex min-w-0 flex-1 flex-col justify-between ${
          isCompact ? 'p-4 sm:p-5' : 'p-6'
        }`}
      >
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold tracking-wider text-[#5F6368] tabular-nums dark:text-[#9AA0A6]">
            <span className={accent.text}>{person.index}</span> · {person.role}
          </p>

          <h3
            className={`mt-2 font-display font-bold leading-snug tracking-tight transition-colors duration-200 ${
              isCompact ? 'text-base' : 'text-xl'
            } ${
              isPlaceholder
                ? 'text-[#5F6368] group-hover:text-[#202124] dark:text-[#9AA0A6] dark:group-hover:text-[#F1F3F4]'
                : 'text-[#202124] dark:text-[#F1F3F4]'
            }`}
          >
            {person.name}
          </h3>

          {person.subtitle && (
            <p className="mt-1 text-xs leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
              {person.subtitle}
            </p>
          )}
        </div>

        {showSocials && (
          <div
            className={`mt-4 flex flex-wrap items-center border-t border-[#E8EAED] pt-3.5 dark:border-white/[0.08] ${
              isCompact ? 'gap-2' : 'mt-5 gap-2.5 pt-4'
            }`}
          >
            {renderSocialLinks(isCompact)}
          </div>
        )}
      </div>
    </motion.article>
  );
};
