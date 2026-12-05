import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Globe,
  Megaphone,
  Palette,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACCENT_STYLE_MAP,
  TEAM_ROSTERS,
  TEAMS,
  type TeamItem,
} from '../data/siteData';
import { summarizeTeamRoster } from '../utils/dataHelpers';
import { stepCircularIndex } from '../utils/paletteMath';
import type { ThemeMode } from '../utils/themeUtils';
import { PersonCard } from './PersonCard';
import { RevealItem } from './SectionReveal';

const LazyTeamPaletteCanvas = lazy(() =>
  import('./TeamPaletteCanvas').then((m) => ({ default: m.TeamPaletteCanvas }))
);

interface TeamsSectionProps {
  theme: ThemeMode;
  activeTeamIndex: number | null;
  onChangeTeamIndex: (index: number | null) => void;
}

const TEAM_ICON_MAP: Record<
  TeamItem['iconKey'],
  React.ComponentType<{ className?: string }>
> = {
  cpu: Cpu,
  globe: Globe,
  shield: ShieldCheck,
  megaphone: Megaphone,
  palette: Palette,
};

const PaletteStagePlaceholder: React.FC = () => (
  <div
    data-testid="team-palette-placeholder"
    className="relative flex h-[370px] w-full items-center justify-center overflow-hidden rounded-[28px] border border-[#E8EAED] bg-[#F8F9FA] dark:border-white/[0.1] dark:bg-[#080808] sm:h-[440px] lg:h-[500px]"
  >
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#4285F4]/25 border-t-[#4285F4]" />
      <p className="font-mono text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
        Loading interactive 3D stage…
      </p>
    </div>
  </div>
);

export const TeamsSection: React.FC<TeamsSectionProps> = ({
  theme,
  activeTeamIndex,
  onChangeTeamIndex,
}) => {
  const stageSentinelRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const [focusedTeamIndex, setFocusedTeamIndex] = useState<number>(activeTeamIndex ?? 0);

  useEffect(() => {
    if (activeTeamIndex !== null) {
      setFocusedTeamIndex(activeTeamIndex);
    }
  }, [activeTeamIndex]);

  useEffect(() => {
    if (shouldMount3D) return;
    if (activeTeamIndex !== null) {
      setShouldMount3D(true);
      return;
    }
    const el = stageSentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMount3D(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount3D, activeTeamIndex]);

  const hasSelection = activeTeamIndex !== null;
  const activeTeam = hasSelection ? TEAMS[activeTeamIndex] ?? TEAMS[0] : null;
  const activeAccent = activeTeam ? ACCENT_STYLE_MAP[activeTeam.accent] : null;
  const ActiveIcon = activeTeam ? TEAM_ICON_MAP[activeTeam.iconKey] : null;
  const activeRoster = activeTeam
    ? TEAM_ROSTERS[activeTeam.id] ?? TEAM_ROSTERS[TEAMS[0].id]
    : null;
  const rosterSummary = activeRoster ? summarizeTeamRoster(activeRoster) : null;

  const leaderGridClass = !activeRoster
    ? ''
    : activeRoster.leaders.length >= 3
      ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:max-w-5xl'
      : activeRoster.leaders.length === 2
        ? 'grid gap-5 sm:grid-cols-2 lg:max-w-2xl'
        : 'grid gap-5 max-w-sm';

  const memberGridClass = !activeRoster
    ? ''
    : activeRoster.teammates.length >= 5
      ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
      : activeRoster.teammates.length === 4
        ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'
        : activeRoster.teammates.length === 3
          ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
          : 'grid grid-cols-1 gap-4 sm:grid-cols-2';

  const handleStep = (delta: number) => {
    if (activeTeamIndex === null) {
      onChangeTeamIndex(delta > 0 ? 0 : TEAMS.length - 1);
      return;
    }
    onChangeTeamIndex(stepCircularIndex(activeTeamIndex, delta, TEAMS.length));
  };

  const handleToggleTeam = (idx: number) => {
    onChangeTeamIndex(activeTeamIndex === idx ? null : idx);
  };

  return (
    <section
      id="teams"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.1] sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Section Header */}
      <RevealItem className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#188038] dark:text-[#81C995]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" aria-hidden="true" />
            <span>OUR FIVE TEAMS</span>
          </p>

          <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-[-0.025em] text-[#202124] sm:text-4xl lg:text-[2.85rem] dark:text-[#F1F3F4]">
            Five teams.{' '}
            <span className="text-[#5F6368] dark:text-[#9AA0A6]">
              One curious community.
            </span>
          </h2>
        </div>

        {/* Turntable Step Controls */}
        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous team in palette"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8EAED] bg-[#F8F9FA] text-[#202124] transition-colors hover:border-[#4285F4]/50 hover:bg-white dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#F1F3F4] dark:hover:border-[#4285F4]/60 dark:hover:bg-[#141414]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-[64px] text-center font-mono text-xs font-semibold text-[#5F6368] tabular-nums dark:text-[#9AA0A6]">
            {activeTeam ? `${activeTeam.index} / 05` : '05 TEAMS'}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next team in palette"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8EAED] bg-[#F8F9FA] text-[#202124] transition-colors hover:border-[#4285F4]/50 hover:bg-white dark:border-white/12 dark:bg-[#0A0A0A] dark:text-[#F1F3F4] dark:hover:border-[#4285F4]/60 dark:hover:bg-[#141414]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </RevealItem>

      {/* Full-Width Interactive 3D Palette Stage + 5-Team Swatch Dock */}
      <RevealItem className="mt-10 flex flex-col gap-4">
        <div ref={stageSentinelRef} className="w-full">
          {shouldMount3D ? (
            <Suspense fallback={<PaletteStagePlaceholder />}>
              <LazyTeamPaletteCanvas
                theme={theme}
                activeIndex={focusedTeamIndex}
                onSelectIndex={(idx) => onChangeTeamIndex(idx)}
              />
            </Suspense>
          ) : (
            <PaletteStagePlaceholder />
          )}
        </div>

        {/* Tactile Swatch Dock beneath the 3D Stage */}
        <div
          role="tablist"
          aria-label="Select a team from the revolving palette"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-5"
        >
          {TEAMS.map((team, idx) => {
            const selected = idx === activeTeamIndex;
            const accent = ACCENT_STYLE_MAP[team.accent];
            return (
              <button
                key={team.id}
                type="button"
                role="tab"
                aria-selected={selected}
                data-testid={`team-tab-${team.id}`}
                onClick={() => handleToggleTeam(idx)}
                className={`group relative flex min-h-[68px] flex-col items-start justify-center overflow-hidden rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm ${
                  selected
                    ? 'border-[#4285F4]/70 bg-white shadow-xs dark:border-[#4285F4]/80 dark:bg-white'
                    : 'border-[#E8EAED] bg-[#F8F9FA] hover:border-[#DADCE0] dark:border-white/[0.12] dark:bg-[#080808] dark:hover:border-white/40 dark:hover:bg-white'
                }`}
              >
                <span
                  className={`absolute inset-x-0 top-0 h-[3px] transition-opacity duration-200 ${
                    selected ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'
                  } ${accent.barBg}`}
                  aria-hidden="true"
                />
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums transition-colors duration-150 ${
                    selected
                      ? 'text-black'
                      : `${accent.text} group-hover:text-black dark:group-hover:text-black`
                  }`}
                >
                  {team.index}
                </span>
                <span
                  className={`mt-0.5 w-full text-xs font-semibold leading-snug transition-colors duration-150 ${
                    selected
                      ? 'text-black'
                      : 'text-[#202124] group-hover:text-black dark:text-[#F1F3F4] dark:group-hover:text-black'
                  }`}
                >
                  {team.name}
                </span>
              </button>
            );
          })}
        </div>
      </RevealItem>

      {/* Expanded Team Overview + Individual Team Members (Always Strictly Below the 3D Scene) */}
      <AnimatePresence>
        {activeTeam && activeAccent && ActiveIcon && activeRoster && rosterSummary && (
          <motion.div
            key="team-expanded-below"
            id="team-members"
            data-testid="selected-team-roster"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="-mx-6 overflow-hidden px-6 sm:-mx-8 sm:px-8"
          >
            <div className="mt-10 scroll-mt-24 space-y-10 border-t border-[#E8EAED] pt-10 pb-10 dark:border-white/[0.1]">
              {/* Team Overview Banner */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`overview-${activeTeam.id}`}
                  data-testid="team-dossier-panel"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-[28px] border border-[#E8EAED] bg-[#F8F9FA] p-6 transition-colors duration-200 dark:border-white/[0.1] dark:bg-[#0A0A0A] sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border ${activeAccent.softBg} ${activeAccent.softBorder} ${activeAccent.text}`}
                        >
                          <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs font-semibold tracking-wider text-[#5F6368] tabular-nums dark:text-[#9AA0A6]">
                          {activeTeam.index} / TEAM OVERVIEW
                        </span>
                      </div>

                      <h3
                        data-testid="active-team-title"
                        className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#202124] sm:text-3xl dark:text-[#F1F3F4]"
                      >
                        {activeTeam.name}
                      </h3>

                      <p className={`mt-1.5 text-sm font-semibold ${activeAccent.text}`}>
                        {activeTeam.tagline}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-[#5F6368] sm:text-[15px] dark:text-[#9AA0A6]">
                        {activeTeam.description}
                      </p>

                      <p className="mt-4 font-mono text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                        {activeTeam.focusAreas.join(' · ')}
                      </p>
                    </div>

                    {/* Right Side: Team Composition Stats & Collapse Action */}
                    <div className="flex flex-col items-start gap-5 lg:items-end">
                      <button
                        type="button"
                        onClick={() => onChangeTeamIndex(null)}
                        aria-label="Collapse team details"
                        className="inline-flex items-center gap-2 rounded-full border border-[#E8EAED] bg-white px-4 py-2 text-xs font-semibold text-[#5F6368] transition-colors hover:border-[#DADCE0] hover:text-[#202124] dark:border-white/12 dark:bg-[#141414] dark:text-[#9AA0A6] dark:hover:border-white/25 dark:hover:text-[#F1F3F4]"
                      >
                        <span>Collapse</span>
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <div
                        className={`grid gap-6 border-t border-[#E8EAED] pt-4 dark:border-white/[0.1] lg:border-t-0 lg:pt-0 ${
                          rosterSummary.spocCount > 0 ? 'grid-cols-4' : 'grid-cols-3'
                        }`}
                      >
                        <div>
                          <p className="font-mono text-xl font-bold text-[#202124] tabular-nums dark:text-[#F1F3F4]">
                            {String(rosterSummary.leadCount).padStart(2, '0')}
                          </p>
                          <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                            Team Lead
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-xl font-bold text-[#202124] tabular-nums dark:text-[#F1F3F4]">
                            {String(rosterSummary.coLeadCount).padStart(2, '0')}
                          </p>
                          <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                            Co-Lead
                          </p>
                        </div>
                        {rosterSummary.spocCount > 0 && (
                          <div>
                            <p className="font-mono text-xl font-bold text-[#202124] tabular-nums dark:text-[#F1F3F4]">
                              {String(rosterSummary.spocCount).padStart(2, '0')}
                            </p>
                            <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                              SPOC
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="font-mono text-xl font-bold text-[#202124] tabular-nums dark:text-[#F1F3F4]">
                            {String(rosterSummary.memberCount).padStart(2, '0')}
                          </p>
                          <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                            Members
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Team Members Roster: Exact Team Leadership + Members */}
              <div>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p
                      className={`font-mono text-xs font-semibold tracking-[0.14em] ${activeAccent.text}`}
                    >
                      {activeTeam.index} · {activeTeam.name.toUpperCase()}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#202124] sm:text-3xl dark:text-[#F1F3F4]">
                      Team Members
                    </h3>
                  </div>
                  <p className="font-mono text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                    {rosterSummary.summaryLabel}
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`roster-${activeTeam.id}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 space-y-8"
                  >
                    {/* Top Row: Lead, Co-Lead & SPOC (if applicable) */}
                    <div>
                      <p className="mb-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#5F6368] dark:text-[#9AA0A6]">
                        TEAM LEADERSHIP
                      </p>
                      <div
                        data-testid="team-leaders-row"
                        className={leaderGridClass}
                      >
                        {activeRoster.leaders.map((leader, idx) => (
                          <PersonCard
                            key={leader.id}
                            person={leader}
                            variant="portrait"
                            delay={idx * 0.04}
                            animateOnMount
                          />
                        ))}
                      </div>
                    </div>

                    {/* Bottom Row: Team Members */}
                    <div>
                      <p className="mb-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#5F6368] dark:text-[#9AA0A6]">
                        TEAM MEMBERS
                      </p>
                      <div
                        data-testid="team-members-row"
                        className={memberGridClass}
                      >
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
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
