export type EventStatus = 'upcoming' | 'past';
export type CliFilterFlag = 'all' | 'upcoming' | 'past';

/**
 * Formats a Date into a local YYYY-MM-DD calendar key so event date comparisons
 * are timezone-safe and never flip due to UTC offset differences.
 */
export function toCalendarDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Classifies an event as 'upcoming' or 'past' by comparing its ISO end date
 * (YYYY-MM-DD) against the reference calendar day.
 * Events ending today or in the future are 'upcoming'; events ending strictly
 * before today are 'past'.
 */
export function classifyEventStatus(
  endDateIso: string,
  referenceDate: Date = new Date()
): EventStatus {
  const normalizedEnd = endDateIso.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedEnd)) {
    return 'upcoming';
  }
  const todayKey = toCalendarDateKey(referenceDate);
  return normalizedEnd < todayKey ? 'past' : 'upcoming';
}

export interface EventWithEndDate {
  id: string;
  endDateIso: string;
}

export interface ClassifiedEvent<T extends EventWithEndDate> {
  event: T;
  computedStatus: EventStatus;
}

export function classifyEvents<T extends EventWithEndDate>(
  events: readonly T[],
  referenceDate: Date = new Date()
): ClassifiedEvent<T>[] {
  return events.map((event) => ({
    event,
    computedStatus: classifyEventStatus(event.endDateIso, referenceDate),
  }));
}

export function countEventsByStatus<T extends EventWithEndDate>(
  classified: readonly ClassifiedEvent<T>[]
): { all: number; upcoming: number; past: number } {
  let upcoming = 0;
  let past = 0;
  for (const item of classified) {
    if (item.computedStatus === 'upcoming') {
      upcoming += 1;
    } else {
      past += 1;
    }
  }
  return { all: classified.length, upcoming, past };
}

export function filterClassifiedEvents<T extends EventWithEndDate>(
  classified: readonly ClassifiedEvent<T>[],
  filter: CliFilterFlag
): ClassifiedEvent<T>[] {
  if (filter === 'all') return [...classified];
  return classified.filter((item) => item.computedStatus === filter);
}
