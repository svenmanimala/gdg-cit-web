import type { PersonProfile, TeamRoster } from '../data/siteData';

const PLACEHOLDER_NAMES = new Set([
  'to be confirmed',
  'to be added',
  'member to be added',
  'name to be added',
  'tbd',
  'tba',
]);

/**
 * Determines whether a leadership/advisor record should render the
 * stylized theme-aware shimmer placeholder UI.
 */
export function isPlaceholderPerson(
  person: Pick<PersonProfile, 'name' | 'photoUrl'>
): boolean {
  const normalizedName = person.name.trim().toLowerCase();
  return !person.photoUrl || PLACEHOLDER_NAMES.has(normalizedName);
}

/**
 * Checks whether a person profile has at least one populated social link.
 */
export function hasActiveSocials(person: Pick<PersonProfile, 'socials'>): boolean {
  if (!person.socials) return false;
  return Boolean(
    person.socials.linkedin ||
      person.socials.instagram ||
      person.socials.github ||
      person.socials.website
  );
}

/**
 * Filters Team Leads by an active teamId, returning all leads when null/'all'.
 */
export function filterLeadsByTeam(
  leads: PersonProfile[],
  activeTeamId: string | null
): PersonProfile[] {
  if (!activeTeamId || activeTeamId === 'all') {
    return leads;
  }
  return leads.filter((lead) => lead.teamId === activeTeamId);
}

export interface TeamRosterSummary {
  leadCount: number;
  coLeadCount: number;
  spocCount: number;
  memberCount: number;
  totalCount: number;
  summaryLabel: string;
}

/**
 * Computes exact per-role counts and a crisp human-readable roster summary
 * so team stats and headers always match the real team roster without hardcoded counts.
 */
export function summarizeTeamRoster(roster: TeamRoster): TeamRosterSummary {
  let leadCount = 0;
  let coLeadCount = 0;
  let spocCount = 0;

  for (const leader of roster.leaders) {
    const role = leader.role.trim().toLowerCase();
    if (role === 'lead' || role === 'team lead') {
      leadCount += 1;
    } else if (role === 'co-lead') {
      coLeadCount += 1;
    } else if (role === 'spoc') {
      spocCount += 1;
    }
  }

  const memberCount = roster.teammates.length;
  const leaderParts: string[] = [];
  if (leadCount > 0) leaderParts.push(leadCount === 1 ? 'Lead' : `${leadCount} Leads`);
  if (coLeadCount > 0) leaderParts.push(coLeadCount === 1 ? 'Co-Lead' : `${coLeadCount} Co-Leads`);
  if (spocCount > 0) leaderParts.push(spocCount === 1 ? 'SPOC' : `${spocCount} SPOCs`);

  const leadershipText =
    leaderParts.length <= 1
      ? leaderParts[0] ?? 'Leadership'
      : `${leaderParts.slice(0, -1).join(', ')} & ${leaderParts[leaderParts.length - 1]}`;

  const memberText = `${memberCount} ${memberCount === 1 ? 'Member' : 'Members'}`;

  return {
    leadCount,
    coLeadCount,
    spocCount,
    memberCount,
    totalCount: roster.leaders.length + memberCount,
    summaryLabel: `${leadershipText} · ${memberText}`,
  };
}

/**
 * Clamps scroll progress cleanly into [0, 1] and computes the 4-segment
 * Google-colored progress bar fill percentages (Blue, Red, Yellow, Green).
 */
export function computeSegmentedProgress(rawProgress: number): [number, number, number, number] {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const scaled = clamped * 4;
  return [
    Math.max(0, Math.min(1, scaled)),
    Math.max(0, Math.min(1, scaled - 1)),
    Math.max(0, Math.min(1, scaled - 2)),
    Math.max(0, Math.min(1, scaled - 3)),
  ];
}
