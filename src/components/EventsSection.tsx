import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Clock,
  Cpu,
  Layers,
  MapPin,
  Server,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACCENT_STYLE_MAP,
  EVENTS,
  type BrandAccent,
  type CommunityEvent,
} from '../data/siteData';
import {
  classifyEvents,
  countEventsByStatus,
  filterClassifiedEvents,
  type ClassifiedEvent,
  type CliFilterFlag,
} from '../utils/eventUtils';
import { RevealItem } from './SectionReveal';

interface EventsSectionProps {
  onNavigateToContact: (prefillTopic?: string) => void;
}

const CLI_ACCENT_TEXT: Record<BrandAccent, string> = {
  blue: 'text-[#1A73E8] dark:text-[#8AB4F8]',
  green: 'text-[#188038] dark:text-[#81C995]',
  yellow: 'text-[#B06000] dark:text-[#FDD663]',
  red: 'text-[#D93025] dark:text-[#F28B82]',
  purple: 'text-[#6246EA] dark:text-[#C5B3FF]',
};

const EventArtwork: React.FC<{ event: CommunityEvent }> = ({ event }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (event.imageUrl && !imgFailed) {
    return (
      <img
        src={event.imageUrl}
        alt={`${event.title} — ${event.category}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }

  if (event.artworkVariant === 'flutter') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#E8F0FE] via-[#F4F8FF] to-[#E6F4EA] p-6 dark:from-[#12203A] dark:via-[#161B26] dark:to-[#13261B]">
        <div
          className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 220 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 h-32 w-auto drop-shadow-sm"
          aria-hidden="true"
        >
          <path d="M98 18L44 72L61 89L132 18H98Z" fill="#42A5F5" />
          <path d="M98 68L70 96L87 113L132 68H98Z" fill="#4285F4" />
          <path d="M87 113L104 130H138L104 96L87 113Z" fill="#1A73E8" />
          <path d="M70 96L87 113L104 96L87 79L70 96Z" fill="#0D47A1" fillOpacity="0.85" />
          <rect
            x="148"
            y="24"
            width="52"
            height="92"
            rx="10"
            className="fill-white stroke-[#4285F4]/35 dark:fill-[#1B2230] dark:stroke-[#8AB4F8]/35"
            strokeWidth="2"
          />
          <rect x="156" y="36" width="36" height="8" rx="4" fill="#4285F4" fillOpacity="0.85" />
          <rect x="156" y="52" width="24" height="6" rx="3" fill="#34A853" fillOpacity="0.75" />
          <rect x="156" y="66" width="36" height="22" rx="6" fill="#FBBC04" fillOpacity="0.35" />
          <circle cx="184" cy="102" r="6" fill="#EA4335" fillOpacity="0.85" />
        </svg>
      </div>
    );
  }

  if (event.artworkVariant === 'kubernetes') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-[#E8F0FE] via-[#F8FAFF] to-[#E4ECFA] p-6 text-center dark:from-[#0C192C] dark:via-[#111622] dark:to-[#0A1320]">
        <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#4285F4]/30 bg-white/90 text-[#1A73E8] shadow-sm dark:bg-[#142038] dark:text-[#8AB4F8]">
          <Server className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="relative z-10 font-mono text-xs font-semibold tracking-wider text-[#1A73E8] dark:text-[#8AB4F8]">
          KUBERNETES · DEVOPS · KUBEACE
        </span>
      </div>
    );
  }

  if (event.artworkVariant === 'pulsex') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-[#F1EDFF] via-[#F9F7FF] to-[#E8F0FE] p-6 text-center dark:from-[#1B1233] dark:via-[#12101D] dark:to-[#0E182B]">
        <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7C5CFF]/30 bg-white/90 text-[#6246EA] shadow-sm dark:bg-[#231942] dark:text-[#C5B3FF]">
          <Sparkles className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="relative z-10 font-mono text-xs font-semibold tracking-wider text-[#6246EA] dark:text-[#C5B3FF]">
          PULSEX · OPEN-INNOVATION AI
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-[#E6F4EA] via-[#F4FBF6] to-[#FEF7E0] p-6 text-center dark:from-[#0C2115] dark:via-[#111915] dark:to-[#1F1B0E]">
      <div className="dot-matrix-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#34A853]/30 bg-white/90 text-[#188038] shadow-sm dark:bg-[#132B1D] dark:text-[#81C995]">
        <Cpu className="h-7 w-7" aria-hidden="true" />
      </span>
      <span className="relative z-10 font-mono text-xs font-semibold tracking-wider text-[#188038] dark:text-[#81C995]">
        ROBOTICS · EMBEDDED SYSTEMS · AD ASTRA
      </span>
    </div>
  );
};

export const EventsSection: React.FC<EventsSectionProps> = ({
  onNavigateToContact,
}) => {
  const [activeFilter, setActiveFilter] = useState<CliFilterFlag>('all');
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<ClassifiedEvent<CommunityEvent> | null>(
    null
  );

  const classifiedEvents = useMemo(() => classifyEvents(EVENTS), []);
  const counts = useMemo(() => countEventsByStatus(classifiedEvents), [classifiedEvents]);
  const filteredEvents = useMemo(
    () => filterClassifiedEvents(classifiedEvents, activeFilter),
    [classifiedEvents, activeFilter]
  );
  const hasHoveredEvent = hoveredEventId !== null;

  useEffect(() => {
    if (!selectedItem) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('gdg-modal-state', { detail: { open: true } }));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.dispatchEvent(new CustomEvent('gdg-modal-state', { detail: { open: false } }));
    };
  }, [selectedItem]);

  const filterOptions: { key: CliFilterFlag; flag: string; count: number }[] = [
    { key: 'all', flag: '--all', count: counts.all },
    { key: 'upcoming', flag: '--upcoming', count: counts.upcoming },
    { key: 'past', flag: '--past', count: counts.past },
  ];

  return (
    <section
      id="events"
      className="relative mx-auto max-w-7xl scroll-mt-20 border-t border-[#E8EAED] px-4 py-20 dark:border-white/[0.08] sm:px-6 lg:px-8 lg:py-28"
    >
      <h2 className="sr-only">Events and Workshops Terminal</h2>

      <RevealItem>
        {/* Interactive Theme-Adaptive CLI Terminal Window (Light & Dark Mode) */}
        <div
          data-testid="events-terminal"
          className="relative overflow-hidden rounded-[22px] border border-[#DADCE0] bg-[#FFFFFF] text-[#202124] shadow-[0_20px_54px_rgba(32,33,36,0.09)] [contain:layout_paint] transition-colors duration-200 dark:border-white/[0.14] dark:bg-[#06080C] dark:text-[#E8EAED] dark:shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        >
          {/* Subtle top 4-color Google hairline glow */}
          <div
            className="grid h-[2px] w-full grid-cols-4 opacity-90"
            aria-hidden="true"
          >
            <span className="bg-[#4285F4]" />
            <span className="bg-[#EA4335]" />
            <span className="bg-[#FBBC04]" />
            <span className="bg-[#34A853]" />
          </div>

          {/* Single Terminal Spotlight Blur Overlay (GPU-promoted; blurs rest of terminal while hovered row elevates to z-20) */}
          <div
            data-testid="terminal-blur-overlay"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 bg-[#FAFBFC]/60 backdrop-blur-[3px] will-change-[opacity] transition-opacity duration-150 dark:bg-[#06080C]/65 ${
              hasHoveredEvent ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* macOS-style Terminal Title Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E8EAED] bg-[#F1F3F4] px-4 py-3 transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#0D1017] sm:px-5">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-[#FF5F56] shadow-[0_0_4px_rgba(255,95,86,0.35)]" />
              <span className="h-3 w-3 rounded-full bg-[#FFBD2E] shadow-[0_0_4px_rgba(255,189,46,0.35)]" />
              <span className="h-3 w-3 rounded-full bg-[#27C93F] shadow-[0_0_4px_rgba(39,201,63,0.35)]" />
            </div>

            <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6] sm:text-xs">
              <Terminal
                className="hidden h-3.5 w-3.5 shrink-0 text-[#1A73E8] dark:text-[#8AB4F8] sm:inline"
                aria-hidden="true"
              />
              <span className="truncate">~/gdg-cit/events — bash</span>
            </div>

            <span className="hidden shrink-0 font-mono text-[11px] text-[#70757A] dark:text-[#6E7681] sm:inline">
              cit-blr
            </span>
          </div>

          {/* Terminal Body */}
          <div className="bg-[#FAFBFC] p-4 font-mono transition-colors duration-200 dark:bg-[#06080C] sm:p-7 lg:p-8">
            {/* Shell Prompt Header + Blinking Cursor */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#E8EAED] pb-5 dark:border-white/[0.08] md:flex-row md:items-center">
              <div className="min-w-0 text-xs leading-relaxed sm:text-sm md:text-[15px]">
                <span className="font-semibold text-[#188038] dark:text-[#34A853]">
                  visitor@gdgcit
                </span>
                <span className="text-[#80868B] dark:text-[#6E7681]">:</span>
                <span className="font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">~</span>
                <span className="text-[#5F6368] dark:text-[#9AA0A6]">$ </span>
                <span className="break-words text-[#202124] dark:text-[#F1F3F4]">
                  ./list-events.sh{' '}
                  <span className="font-semibold text-[#B06000] dark:text-[#FDD663]">
                    --{activeFilter}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`${
                    hasHoveredEvent ? '' : 'animate-terminal-blink'
                  } ml-1.5 inline-block text-[#1A73E8] select-none dark:text-[#8AB4F8]`}
                >
                  ▋
                </span>
                <p className="mt-1.5 text-[11px] text-[#5F6368] dark:text-[#7D8590] sm:text-xs">
                  # Workshops, hackathons &amp; study jams at Cambridge Institute of Technology
                </p>
              </div>

              {/* Interactive CLI Flag Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter events by status flag"
                className="flex flex-wrap items-center gap-1.5"
              >
                {filterOptions.map((opt) => {
                  const isActive = activeFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`cli-filter-${opt.key}`}
                      onClick={() => {
                        setHoveredEventId(null);
                        setActiveFilter(opt.key);
                      }}
                      className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
                        isActive
                          ? 'border-[#1A73E8]/60 bg-[#E8F0FE] text-[#1A73E8] shadow-2xs dark:border-[#4285F4]/70 dark:bg-[#4285F4]/18 dark:text-[#8AB4F8] dark:shadow-[0_0_12px_rgba(66,133,244,0.2)]'
                          : 'border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#BDC1C6] hover:bg-[#F1F3F4] hover:text-[#202124] dark:border-white/[0.09] dark:bg-white/[0.02] dark:text-[#9AA0A6] dark:hover:border-white/20 dark:hover:bg-white/[0.05] dark:hover:text-[#F1F3F4]'
                      }`}
                    >
                      <span>{opt.flag}</span>
                      <span className="ml-1.5 text-[10px] opacity-75">[{opt.count}]</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Structured Terminal Event Log Output (no transform so z-20 hovered row floats above z-10 terminal blur overlay) */}
            <div
              key={activeFilter}
              data-testid="cli-events-list"
              onMouseLeave={() => setHoveredEventId(null)}
              className="mt-4 space-y-1 px-1 sm:px-2"
            >
              {filteredEvents.length === 0 ? (
                <div
                  data-testid="cli-events-empty"
                  className="rounded-xl border border-dashed border-[#DADCE0] bg-white px-5 py-8 text-xs leading-relaxed text-[#5F6368] dark:border-white/[0.12] dark:bg-white/[0.02] dark:text-[#9AA0A6] sm:text-sm"
                >
                  <p className="font-semibold text-[#202124] dark:text-[#F1F3F4]">
                    # No upcoming events scheduled right now.
                  </p>
                  <p className="mt-1.5 text-xs text-[#5F6368] dark:text-[#8B949E]">
                    All {counts.past} chapter sessions on record are completed. Switch to{' '}
                    <span className="font-semibold text-[#B06000] dark:text-[#FDD663]">--past</span>{' '}
                    to browse past workshops &amp; hackathons, or pitch a new session to our team.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveFilter('past')}
                      className="rounded-md border border-[#1A73E8]/40 bg-[#E8F0FE] px-3 py-1.5 text-xs font-semibold text-[#1A73E8] transition-colors hover:bg-[#D2E3FC] dark:border-[#4285F4]/50 dark:bg-[#4285F4]/15 dark:text-[#8AB4F8] dark:hover:bg-[#4285F4]/25"
                    >
                      ./list-events.sh --past
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateToContact('Speaker / Workshop Collaboration')}
                      className="rounded-md border border-[#DADCE0] bg-[#F8F9FA] px-3 py-1.5 text-xs font-semibold text-[#202124] transition-colors hover:bg-[#F1F3F4] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#E8EAED] dark:hover:bg-white/[0.08]"
                    >
                      → propose a workshop
                    </button>
                  </div>
                </div>
              ) : (
                filteredEvents.map((item, idx) => {
                  const { event, computedStatus } = item;
                  const isUpcoming = computedStatus === 'upcoming';
                  const isHovered = hoveredEventId === event.id;
                  const isLast = idx === filteredEvents.length - 1;
                  const titleColor = CLI_ACCENT_TEXT[event.accent];
                  const highlightsSummary = event.highlights
                    .map((h) => `${h.label}=${h.value}`)
                    .join(' · ');

                  return (
                    <div
                      key={event.id}
                      className={`${isHovered ? 'relative z-20' : ''} ${
                        !isLast && !isHovered
                          ? 'border-b border-[#E8EAED] dark:border-white/[0.06]'
                          : ''
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`cli-event-row-${event.id}`}
                        data-popped={isHovered ? 'true' : 'false'}
                        onMouseEnter={() => setHoveredEventId(event.id)}
                        onMouseLeave={() =>
                          setHoveredEventId((prev) => (prev === event.id ? null : prev))
                        }
                        onFocus={() => setHoveredEventId(event.id)}
                        onBlur={() =>
                          setHoveredEventId((prev) => (prev === event.id ? null : prev))
                        }
                        onClick={() => {
                          setHoveredEventId(null);
                          setSelectedItem(item);
                        }}
                        className={`group relative block w-full rounded-xl border px-3 py-4 text-left transition-[transform,border-color,background-color,box-shadow] duration-150 ease-out will-change-transform focus-visible:outline-none sm:px-4 ${
                          isHovered
                            ? 'scale-[1.018] border-[#1A73E8]/40 bg-white shadow-[0_18px_42px_rgba(32,33,36,0.16)] sm:scale-[1.028] dark:border-[#4285F4]/50 dark:bg-[#0F1522] dark:shadow-[0_22px_54px_rgba(0,0,0,0.9)]'
                            : 'border-transparent bg-transparent'
                        }`}
                      >
                        {/* Left active indicator bar on hover */}
                        <span
                          className={`absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-[#1A73E8] transition-opacity duration-200 dark:bg-[#4285F4] ${
                            isHovered ? 'opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />

                        {/* Primary Log Header Line */}
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5">
                          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 text-xs sm:text-sm">
                            <span className="shrink-0 text-[11px] text-[#80868B] tabular-nums dark:text-[#6E7681]">
                              {event.index}
                            </span>
                            <span
                              className={`shrink-0 font-bold ${
                                isUpcoming
                                  ? 'text-[#188038] dark:text-[#34A853]'
                                  : 'text-[#5F6368] dark:text-[#8B949E]'
                              }`}
                            >
                              {isUpcoming ? '[UPCOMING]' : '[PAST]'}
                            </span>
                            <span className="shrink-0 font-medium text-[#B06000] dark:text-[#FDD663]">
                              [{event.cliDateTag}]
                            </span>
                            <span className={`break-words font-bold tracking-tight ${titleColor}`}>
                              {event.title}
                            </span>
                            <span className="text-[11px] text-[#70757A] dark:text-[#7D8590]">
                              ({event.category.toLowerCase()})
                            </span>
                          </div>

                          <span
                            className={`shrink-0 text-xs font-semibold transition-all duration-150 ${
                              isUpcoming
                                ? 'text-[#188038] group-hover:translate-x-0.5 dark:text-[#34A853]/85 dark:group-hover:text-[#81C995]'
                                : 'text-[#1A73E8] group-hover:translate-x-0.5 dark:text-[#8AB4F8]/80 dark:group-hover:text-[#8AB4F8]'
                            }`}
                          >
                            {isUpcoming ? '→ register' : '> inspect'}
                          </span>
                        </div>

                        {/* Indented Tree-Branch Output Lines */}
                        <div className="mt-2 space-y-1.5 pl-1 text-xs leading-relaxed text-[#5F6368] dark:text-[#9AA0A6] sm:pl-3">
                          <div className="flex min-w-0 items-start gap-2">
                            <span
                              className="shrink-0 select-none text-[#BDC1C6] dark:text-[#484F58]"
                              aria-hidden="true"
                            >
                              ├─
                            </span>
                            <p className="min-w-0 break-words text-[#3C4043] dark:text-[#C9D1D9]">
                              <span className="text-[#80868B] dark:text-[#6E7681]">summary: </span>
                              {event.summary}
                            </p>
                          </div>

                          <div className="flex min-w-0 items-start gap-2">
                            <span
                              className="shrink-0 select-none text-[#BDC1C6] dark:text-[#484F58]"
                              aria-hidden="true"
                            >
                              ├─
                            </span>
                            <p className="min-w-0 break-words text-[#5F6368] dark:text-[#8B949E]">
                              <span className="text-[#80868B] dark:text-[#6E7681]">date: </span>
                              {event.date}
                              <span className="text-[#BDC1C6] dark:text-[#484F58]"> · </span>
                              <span className="text-[#80868B] dark:text-[#6E7681]">venue: </span>
                              {event.venue}
                            </p>
                          </div>

                          <div className="flex min-w-0 items-start gap-2">
                            <span
                              className="shrink-0 select-none text-[#BDC1C6] dark:text-[#484F58]"
                              aria-hidden="true"
                            >
                              └─
                            </span>
                            <p className="min-w-0 break-words text-[11px] text-[#70757A] dark:text-[#7D8590]">
                              <span className="text-[#80868B] dark:text-[#6E7681]">specs: </span>
                              {highlightsSummary}
                            </p>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Terminal Exit Status Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8EAED] pt-4 text-[11px] text-[#5F6368] dark:border-white/[0.08] dark:text-[#7D8590]">
              <span>
                <span className="font-semibold text-[#188038] dark:text-[#34A853]">exit 0</span> ·
                returned{' '}
                <span className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                  {filteredEvents.length}
                </span>{' '}
                of {EVENTS.length} events
              </span>
              <span className="text-[#70757A] dark:text-[#6E7681]">
                select any entry to inspect agenda &amp; highlights
              </span>
            </div>
          </div>
        </div>
      </RevealItem>

      {/* Interactive Theme-Adaptive Event Details Modal (Portaled to body for native scrolling) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedItem && (
              <motion.div
                data-lenis-prevent=""
                data-lenis-prevent-wheel=""
                data-lenis-prevent-touch=""
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedItem(null)}
                onWheel={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm sm:p-6 dark:bg-black/75"
                role="presentation"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="event-modal-title"
                  data-testid="event-details-modal"
                  data-lenis-prevent=""
                  data-lenis-prevent-wheel=""
                  data-lenis-prevent-touch=""
                  initial={{ opacity: 0, scale: 0.96, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  onWheel={(e) => e.stopPropagation()}
                  onTouchMove={(e) => e.stopPropagation()}
                  className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-3xl border border-[#DADCE0] bg-white text-[#202124] shadow-2xl dark:border-white/14 dark:bg-[#0A0A0A] dark:text-[#F1F3F4]"
                >
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#E8EAED] dark:border-white/10">
                <EventArtwork event={selectedItem.event} />
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close event details"
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#DADCE0] bg-white/90 text-[#202124] transition-transform hover:scale-105 hover:bg-white dark:border-white/25 dark:bg-[#0B0E14]/85 dark:text-white dark:hover:bg-[#0B0E14]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold tracking-wider text-[#5F6368] tabular-nums dark:text-[#9AA0A6]">
                  <span
                    className={
                      selectedItem.computedStatus === 'upcoming'
                        ? 'text-[#188038] dark:text-[#34A853]'
                        : 'text-[#5F6368] dark:text-[#8B949E]'
                    }
                  >
                    [{selectedItem.computedStatus.toUpperCase()}]
                  </span>{' '}
                  <span className="text-[#B06000] dark:text-[#FDD663]">
                    [{selectedItem.event.cliDateTag}]
                  </span>{' '}
                  ·{' '}
                  <span className={ACCENT_STYLE_MAP[selectedItem.event.accent].text}>
                    {selectedItem.event.category}
                  </span>
                </p>

                <h3
                  id="event-modal-title"
                  className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#202124] sm:text-3xl dark:text-[#F1F3F4]"
                >
                  {selectedItem.event.title}
                </h3>

                <p className="mt-2 flex items-center gap-2 text-sm text-[#5F6368] dark:text-[#9AA0A6]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#EA4335]" aria-hidden="true" />
                  <span>
                    {selectedItem.event.date} · {selectedItem.event.venue}
                  </span>
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#3C4043] sm:text-base dark:text-[#E8EAED]/90">
                  {selectedItem.event.fullDescription}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 border-y border-[#E8EAED] py-5 dark:border-white/10 sm:grid-cols-3">
                  {selectedItem.event.highlights.map((item) => (
                    <div key={item.label}>
                      <p className="font-mono text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold text-[#202124] dark:text-[#F1F3F4]">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <h4 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#1A73E8] dark:text-[#8AB4F8]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>Session Agenda</span>
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedItem.event.agenda.map((step) => (
                      <li
                        key={step}
                        className="flex items-start gap-2.5 text-sm text-[#3C4043] dark:text-[#C9D1D9]"
                      >
                        <Layers
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#188038] dark:text-[#34A853]"
                          aria-hidden="true"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#E8EAED] pt-5 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="min-h-[42px] rounded-full border border-[#DADCE0] px-5 py-2 text-sm font-semibold text-[#202124] transition-colors hover:bg-[#F1F3F4] dark:border-white/15 dark:text-[#F1F3F4] dark:hover:bg-white/5"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const topic =
                        selectedItem.event.id === 'zynex-2026'
                          ? 'ZYNEX Hackathon Inquiry'
                          : 'Speaker / Workshop Collaboration';
                      setSelectedItem(null);
                      onNavigateToContact(topic);
                    }}
                    className="min-h-[42px] rounded-full bg-[#1A73E8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1765CC] dark:bg-[#4285F4] dark:text-[#06080C] dark:hover:bg-[#5B98F6]"
                  >
                    Ask about this event
                  </button>
                </div>
              </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
