import React, { useCallback } from 'react';
import { ArrowLeft, ArrowRight, Users, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACCENT_STYLE_MAP,
  TEAM_ROSTERS,
  TEAMS,
} from '../data/siteData';
import { summarizeTeamRoster } from '../utils/dataHelpers';
import { stepCircularIndex } from '../utils/paletteMath';
import type { ThemeMode } from '../utils/themeUtils';
import { PersonCard } from './PersonCard';
import { RevealItem } from './SectionReveal';
import { TeamPaletteCanvas } from './TeamPaletteCanvas';

interface TeamsSectionProps {
  theme: ThemeMode;
  activeTeamIndex: number | null;
  onChangeTeamIndex: (index: number | null) => void;
}

export const TeamsSection: React.FC<TeamsSectionProps> = ({
  theme,
  activeTeamIndex,
  onChangeTeamIndex,
}) => {
  const paletteIndex = activeTeamIndex ?? 0;
  const activeTeam =
    activeTeamIndex !== null ? (TEAMS[activeTeamIndex] ?? TEAMS[0]) : null;
  const activeRoster = activeTeam
    ? (TEAM_ROSTERS[activeTeam.id] ?? TEAM_ROSTERS[TEAMS[0].id])
    : null;
  const activeAccent = activeTeam ? ACCENT_STYLE_MAP[activeTeam.accent] : null;
  const rosterSummary = activeRoster ? summarizeTeamRoster(activeRoster) : null;

  const handleSelectTeam = useCallback(
    (idx: number) => {
      onChangeTeamIndex(idx);
    },
    [onChangeTeamIndex]
  );

  const handleToggleTab = useCallback(
    (idx: number) => {
      onChangeTeamIndex(activeTeamIndex === idx ? null : idx);
    },
    [activeTeamIndex, onChangeTeamIndex]
  );

  const handleStep = useCallback(
    (delta: number) => {
      const base = activeTeamIndex ?? 0;
      onChangeTeamIndex(stepCircularIndex(base, delta, TEAMS.length));
    },
    [activeTeamIndex, onChangeTeamIndex]
  );

  return (
    <section
      id="teams"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.1] sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Section Header */}
      <RevealItem className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-[#188038] dark:text-[#81C995]">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[#34A853]"
              aria-hidden="true"
            />
            <span>OUR FIVE TEAMS</span>
          </p>

          <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202124] sm:text-4xl lg:text-[2.85rem] dark:text-[#F1F3F4]">
            Five teams.{' '}
            <span className="text-[#5F6368] dark:text-[#9AA0A6]">
              One curious community.
            </span>
          </h2>
        </div>

        {/* Revolving Palette Step Controls */}
        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous team in palette"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DADCE0] bg-[#F8F9FA] text-[#202124] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-[0.94] dark:border-white/[0.12] dark:bg-[#0D1017] dark:text-[#F1F3F4] dark:hover:bg-[#161B26]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            data-testid="palette-index-indicator"
            className="min-w-[76px] text-center font-mono text-xs font-semibold text-[#5F6368] tabular-nums dark:text-[#9AA0A6]"
          >
            {activeTeam ? `${activeTeam.index} / 05` : '05 TEAMS'}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next team in palette"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DADCE0] bg-[#F8F9FA] text-[#202124] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-[0.94] dark:border-white/[0.12] dark:bg-[#0D1017] dark:text-[#F1F3F4] dark:hover:bg-[#161B26]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </RevealItem>

      {/* Interactive 3D Revolving Round-Table Palette (kept outside RevealItem transform for stutter-free scrolling) */}
      <div className="relative mt-10">
        <TeamPaletteCanvas
          theme={theme}
          activeIndex={paletteIndex}
          onSelectIndex={handleSelectTeam}
        />

        {/* 5 Team Selector Tabs */}
        <div
          role="tablist"
          aria-label="Select a team from the revolving palette"
          className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
        >
          {TEAMS.map((team, idx) => {
            const isSelected = activeTeamIndex === idx;
            const accent = ACCENT_STYLE_MAP[team.accent];
            return (
              <button
                key={team.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`palette-tab-${team.id}`}
                onClick={() => handleToggleTab(idx)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                  isSelected
                    ? 'border-[#202124] bg-[#202124] text-white shadow-sm dark:border-white dark:bg-white dark:text-[#0A0A0A]'
                    : 'border-[#DADCE0] bg-[#F8F9FA] text-[#3C4043] hover:border-[#BDC1C6] hover:bg-white dark:border-white/[0.12] dark:bg-[#0B0E14] dark:text-[#C9D1D9] dark:hover:border-white/25 dark:hover:bg-[#141923]'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accent.hex }}
                  className="h-2 w-2 shrink-0 rounded-full"
                />
                <span className="font-mono text-[11px] opacity-70">{team.index}</span>
                <span>{team.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Team Overview & Member Roster Panel */}
      <AnimatePresence mode="wait">
        {activeTeam && activeRoster && activeAccent && rosterSummary && (
          <motion.div
            key={activeTeam.id}
            data-testid="team-roster-panel"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 overflow-hidden rounded-[28px] border border-[#DADCE0] bg-white shadow-[0_20px_54px_rgba(32,33,36,0.07)] dark:border-white/[0.12] dark:bg-[#0A0C10] dark:shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
          >
            {/* Top Team Accent Bar */}
            <div className={`h-1.5 w-full ${activeAccent.barBg}`} aria-hidden="true" />

            <div className="p-6 sm:p-8 lg:p-10">
              {/* Team Summary Header */}
              <div className="flex flex-col justify-between gap-6 border-b border-[#E8EAED] pb-7 dark:border-white/[0.08] lg:flex-row lg:items-start">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs font-semibold">
                    <span className={activeAccent.text}>{activeTeam.index} / 05</span>
                    <span className="text-[#BDC1C6] dark:text-white/25">·</span>
                    <span className="inline-flex items-center gap-1.5 text-[#5F6368] dark:text-[#9AA0A6]">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{rosterSummary.summaryLabel}</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-[#202124] sm:text-3xl dark:text-[#F1F3F4]">
                    {activeTeam.name}
                  </h3>

                  <p className="mt-1.5 text-sm font-medium text-[#3C4043] sm:text-base dark:text-[#C9D1D9]">
                    {activeTeam.tagline}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#5F6368] dark:text-[#9AA0A6]">
                    {activeTeam.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeTeam.focusAreas.map((area) => (
                      <span
                        key={area}
                        className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${activeAccent.softBg} ${activeAccent.softBorder} ${activeAccent.text}`}
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onChangeTeamIndex(null)}
                  aria-label="Close team roster"
                  className="inline-flex h-10 items-center gap-1.5 self-start rounded-full border border-[#DADCE0] bg-[#F8F9FA] px-4 text-xs font-semibold text-[#3C4043] transition-colors hover:bg-[#F1F3F4] hover:text-[#202124] dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-[#C9D1D9] dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>

              {/* Team Leadership Grid */}
              <div className="mt-8">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#5F6368] dark:text-[#9AA0A6]">
                    Team Leadership
                  </h4>
                  <span className="font-mono text-xs text-[#70757A] tabular-nums dark:text-[#7D8590]">
                    0{activeRoster.leaders.length} Leads
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {activeRoster.leaders.map((leader, idx) => (
                    <PersonCard
                      key={leader.id}
                      person={leader}
                      variant="portrait"
                      highlighted={idx === 0}
                      delay={idx * 0.04}
                      animateOnMount
                    />
                  ))}
                </div>
              </div>

              {/* Core Team Members Grid */}
              {activeRoster.teammates.length > 0 && (
                <div className="mt-10 border-t border-[#E8EAED] pt-8 dark:border-white/[0.08]">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#5F6368] dark:text-[#9AA0A6]">
                      Team Members
                    </h4>
                    <span className="font-mono text-xs text-[#70757A] tabular-nums dark:text-[#7D8590]">
                      0{activeRoster.teammates.length} Members
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {activeRoster.teammates.map((member, idx) => (
                      <PersonCard
                        key={member.id}
                        person={member}
                        variant="compact"
                        delay={idx * 0.03}
                        animateOnMount
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
