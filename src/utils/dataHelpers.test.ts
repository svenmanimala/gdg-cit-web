import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSegmentedProgress,
  filterLeadsByTeam,
  hasActiveSocials,
  isPlaceholderPerson,
  summarizeTeamRoster,
} from './dataHelpers';
import {
  ADVISORS,
  CORE_TEAM,
  EVENTS,
  PARTNERS,
  SITE_META,
  TEAM_LEADS,
  TEAM_ROSTERS,
  TEAMS,
} from '../data/siteData';

test('isPlaceholderPerson detects null photos and placeholder names', () => {
  assert.equal(isPlaceholderPerson({ name: 'Name to be added', photoUrl: null }), true);
  assert.equal(isPlaceholderPerson({ name: 'To be confirmed', photoUrl: '/img.jpg' }), true);
  assert.equal(isPlaceholderPerson({ name: 'Priya Nair', photoUrl: null }), true);
  assert.equal(isPlaceholderPerson(CORE_TEAM[0]), false);
  assert.equal(isPlaceholderPerson(ADVISORS[0]), false);
  assert.equal(isPlaceholderPerson(ADVISORS[1]), false);
  assert.equal(ADVISORS[0].name, 'Dr. Varalatchoumy M');
  assert.equal(
    ADVISORS[0].socials?.linkedin,
    'https://www.linkedin.com/in/dr-varalatchoumy-m-8240241a/'
  );
});

test('hasActiveSocials returns true only when at least one social URL exists', () => {
  assert.equal(hasActiveSocials({ socials: {} }), false);
  assert.equal(hasActiveSocials({ socials: undefined }), false);
  assert.equal(hasActiveSocials({ socials: { linkedin: 'https://linkedin.com' } }), true);
  assert.equal(hasActiveSocials({ socials: { github: 'https://github.com/example' } }), true);
});

test('filterLeadsByTeam returns all leads for null/all and filters accurately for a specific team', () => {
  assert.equal(filterLeadsByTeam(TEAM_LEADS, null).length, 5);
  assert.equal(filterLeadsByTeam(TEAM_LEADS, 'all').length, 5);
  const filtered = filterLeadsByTeam(TEAM_LEADS, 'web-dev-devops');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].role, 'Web Development & DevOps');
  assert.equal(filtered[0].name, 'Ansika Singh');
});

test('TEAM_ROSTERS contains all 5 teams with exact real member counts, photos, and valid socials', () => {
  const expectedCounts: Record<string, { leaders: number; members: number; spocs: number }> = {
    'ai-ml-robotics': { leaders: 3, members: 4, spocs: 1 },
    'web-dev-devops': { leaders: 2, members: 3, spocs: 0 },
    'cybersecurity-blockchain': { leaders: 2, members: 3, spocs: 0 },
    'marketing-curation': { leaders: 3, members: 4, spocs: 1 },
    'social-ux-design': { leaders: 3, members: 5, spocs: 1 },
  };

  assert.equal(TEAMS.length, 5);

  for (const team of TEAMS) {
    const roster = TEAM_ROSTERS[team.id];
    assert.ok(roster, `Missing roster for ${team.id}`);
    const expected = expectedCounts[team.id];
    assert.equal(roster.leaders.length, expected.leaders, `${team.id} leaders count mismatch`);
    assert.equal(roster.teammates.length, expected.members, `${team.id} members count mismatch`);

    const summary = summarizeTeamRoster(roster);
    assert.equal(summary.spocCount, expected.spocs);
    assert.equal(summary.memberCount, expected.members);

    const allPeople = [...roster.leaders, ...roster.teammates];
    for (const person of allPeople) {
      assert.equal(isPlaceholderPerson(person), false, `${person.name} should not be a placeholder`);
      assert.ok(
        person.photoUrl && person.photoUrl.startsWith('/assets/aistudio/'),
        `${person.name} should have a local /assets/aistudio/ photo`
      );
      assert.equal(hasActiveSocials(person), true, `${person.name} should have active social links`);
      if (person.socials) {
        for (const [key, value] of Object.entries(person.socials)) {
          assert.ok(
            typeof value === 'string' && value.startsWith('https://'),
            `${person.name} has invalid ${key} URL: ${value}`
          );
        }
      }
    }
  }

  assert.equal(
    summarizeTeamRoster(TEAM_ROSTERS['ai-ml-robotics']).summaryLabel,
    'Lead, Co-Lead & SPOC · 4 Members'
  );
  assert.equal(
    summarizeTeamRoster(TEAM_ROSTERS['web-dev-devops']).summaryLabel,
    'Lead & Co-Lead · 3 Members'
  );
  assert.equal(
    summarizeTeamRoster(TEAM_ROSTERS['social-ux-design']).summaryLabel,
    'Lead, Co-Lead & SPOC · 5 Members'
  );
});

test('CORE_TEAM and Student Counselor use local photos without descriptions', () => {
  assert.equal(CORE_TEAM.length, 3);
  for (const leader of CORE_TEAM) {
    assert.ok(
      leader.photoUrl && leader.photoUrl.startsWith('/assets/aistudio/'),
      `${leader.name} should have a local /assets/aistudio/ photo`
    );
    assert.equal(leader.subtitle, undefined, `${leader.name} should not have a subtitle`);
    assert.equal(leader.bio, undefined, `${leader.name} should not have a bio`);
    assert.equal(hasActiveSocials(leader), true, `${leader.name} should have socials`);
  }

  const studentCounselor = ADVISORS.find((a) => a.role === 'Student Counselor');
  assert.ok(studentCounselor, 'Student Counselor should exist');
  assert.ok(
    studentCounselor.photoUrl && studentCounselor.photoUrl.startsWith('/assets/aistudio/'),
    'Student Counselor should have a local /assets/aistudio/ photo'
  );
  assert.equal(studentCounselor.bio, undefined, 'Student Counselor should not have a bio');
  assert.equal(studentCounselor.subtitle, undefined, 'Student Counselor should not have a subtitle');

  assert.deepEqual(CORE_TEAM[0].socials, {
    instagram: 'https://www.instagram.com/cheeku_2007',
  });
  assert.deepEqual(CORE_TEAM[1].socials, {
    linkedin: 'https://www.linkedin.com/in/sankuwasfound/',
    instagram: 'https://www.instagram.com/sankuwasfound',
  });
  assert.deepEqual(CORE_TEAM[2].socials, {
    instagram: 'https://www.instagram.com/fawazzzzzuuuu008/',
  });
  assert.deepEqual(studentCounselor.socials, {
    linkedin: 'https://www.linkedin.com/in/shreya-upadhyay-055367320/',
    instagram: 'https://www.instagram.com/rudrashankar_0406/',
  });
});

test('TEAMS have full descriptive names and SITE_META has updated handles without GitHub', () => {
  assert.deepEqual(
    TEAMS.map((t) => t.name),
    [
      'AI/ML & Robotics',
      'Web Development & DevOps',
      'Cybersecurity & Blockchain',
      'Marketing & Curation',
      'Social Media & UX Design',
    ]
  );

  assert.equal(SITE_META.socials.instagram, 'https://www.instagram.com/gdg.cit/');
  assert.equal(SITE_META.socials.instagramHandle, '@gdg.cit');
  assert.equal(SITE_META.socials.linkedin, 'https://www.linkedin.com/company/75051525/');
  assert.equal(SITE_META.socials.email, 'mailto:gdsc@cambridge.edu.in');
  assert.equal('github' in SITE_META.socials, false);
});

test('all local image paths use WebP (no .jpg/.jpeg) and exist on disk', () => {
  const imagePaths: string[] = [];

  for (const person of [
    ...CORE_TEAM,
    ...ADVISORS,
    ...TEAM_LEADS,
    ...Object.values(TEAM_ROSTERS).flatMap((r) => [...r.leaders, ...r.teammates]),
  ]) {
    if (person.photoUrl) imagePaths.push(person.photoUrl);
  }
  for (const event of EVENTS) {
    if (event.imageUrl) imagePaths.push(event.imageUrl);
  }
  for (const partner of PARTNERS) {
    if (partner.logoUrl) imagePaths.push(partner.logoUrl);
  }

  assert.ok(imagePaths.length > 0, 'Expected local image paths to verify');

  for (const imgPath of imagePaths) {
    assert.equal(
      /\.webp$/i.test(imgPath),
      true,
      `Expected WebP image path, found: ${imgPath}`
    );

    const diskPath = imgPath.startsWith('/src/')
      ? path.join(process.cwd(), imgPath.slice(1))
      : path.join(process.cwd(), 'public', imgPath.replace(/^\//, ''));
    assert.equal(
      fs.existsSync(diskPath),
      true,
      `Missing image asset on disk for ${imgPath} (checked ${diskPath})`
    );
  }
});

test('computeSegmentedProgress distributes [0..1] across 4 Google color segments', () => {
  assert.deepEqual(computeSegmentedProgress(0), [0, 0, 0, 0]);
  assert.deepEqual(computeSegmentedProgress(0.25), [1, 0, 0, 0]);
  assert.deepEqual(computeSegmentedProgress(0.5), [1, 1, 0, 0]);
  assert.deepEqual(computeSegmentedProgress(0.75), [1, 1, 1, 0]);
  assert.deepEqual(computeSegmentedProgress(1), [1, 1, 1, 1]);
  assert.deepEqual(computeSegmentedProgress(1.5), [1, 1, 1, 1]);
  assert.deepEqual(computeSegmentedProgress(-0.2), [0, 0, 0, 0]);
});
