/**
 * Centralized plug-and-play content configuration for
 * GDG on Campus — Cambridge Institute of Technology (gdgcit.in).
 *
 * HOW TO UPDATE LATER:
 * - To add a Team Lead, Co-Lead, SPOC, or Core Member: copy-paste an object
 *   into `TEAM_ROSTERS[teamId].leaders` or `TEAM_ROSTERS[teamId].teammates`,
 *   set `name`, `role`, `photoUrl` (e.g. "/assets/aistudio/member.webp"), and `socials`.
 * - Any person with `photoUrl: null` or `name: "To be added"` / `"To be confirmed"`
 *   automatically renders the refined blueprint-grid "Photo to be added" shimmer card.
 */

export type BrandAccent = 'blue' | 'red' | 'yellow' | 'green' | 'purple';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface SocialLinks {
  linkedin?: string;
  instagram?: string;
  github?: string;
  website?: string;
}

export interface AboutPillar {
  id: string;
  title: string;
  description: string;
  accent: BrandAccent;
  iconKey: 'code' | 'users' | 'rocket';
}

export interface TeamItem {
  id: string;
  index: string;
  name: string;
  tabLabel: string;
  tagline: string;
  description: string;
  focusAreas: string[];
  accent: BrandAccent;
  iconKey: 'cpu' | 'globe' | 'shield' | 'megaphone' | 'palette';
}

export interface PersonProfile {
  id: string;
  index: string;
  role: string;
  teamId?: string;
  name: string;
  subtitle?: string;
  bio?: string;
  photoUrl: string | null;
  accent: BrandAccent;
  socials?: SocialLinks;
}

export interface TeamRoster {
  teamId: string;
  leaders: PersonProfile[];
  teammates: PersonProfile[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  accent: BrandAccent;
}

export interface EventHighlight {
  label: string;
  value: string;
}

export interface CommunityEvent {
  id: string;
  index: string;
  category: 'Hackathon' | 'Workshop' | 'Study Jam';
  cliDateTag: string;
  endDateIso: string;
  title: string;
  date: string;
  venue: string;
  summary: string;
  fullDescription: string;
  accent: BrandAccent;
  imageUrl: string | null;
  artworkVariant?: 'flutter' | 'kubernetes' | 'pulsex' | 'embedded';
  highlights: EventHighlight[];
  agenda: string[];
  galleryCaptions: string[];
}

export interface PartnerItem {
  id: string;
  name: string;
  category: string;
  url: string;
  logoUrl: string;
  accent: BrandAccent;
  monogram: string;
  tagline: string;
}

export const SITE_META = {
  chapterShort: 'Google Developer Groups',
  campusName: 'Cambridge Institute of Technology',
  campusShort: 'CIT Bengaluru',
  locationLabel: 'Cambridge Institute of Technology · Bengaluru, India',
  domain: 'gdgcit.in',
  email: 'gdsc@cambridge.edu.in',
  communityJoinUrl: '#contact',
  gdgExternalUrl: 'https://gdg.community.dev/',
  copyright: '© 2026 GDG on Campus · Cambridge Institute of Technology',
  tagline: 'A student-run developer community building curiosity into real-world craft.',
  socials: {
    instagram: 'https://www.instagram.com/gdg.cit/',
    instagramHandle: '@gdg.cit',
    linkedin: 'https://www.linkedin.com/company/75051525/',
    email: 'mailto:gdsc@cambridge.edu.in',
  },
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'teams', label: 'Teams', href: '#teams' },
  { id: 'leadership', label: 'Leadership', href: '#leadership' },
  { id: 'advisors', label: 'Advisors', href: '#advisors' },
  { id: 'events', label: 'Events', href: '#events' },
  { id: 'partners', label: 'Partners', href: '#partners' },
  { id: 'faq', label: 'FAQ', href: '#faq' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const ABOUT_PILLARS: AboutPillar[] = [
  {
    id: 'learn-by-doing',
    title: 'Learn by doing',
    description:
      'Skip slide-only lectures. Dive straight into code labs, guided sandboxes, and real debugging sessions alongside peers who build every week.',
    accent: 'blue',
    iconKey: 'code',
  },
  {
    id: 'build-together',
    title: 'Build together',
    description:
      'Engineers, designers, writers, and security enthusiasts collaborate across five specialized teams to ship campus tools and open-source software.',
    accent: 'green',
    iconKey: 'users',
  },
  {
    id: 'grow-through-projects',
    title: 'Grow through projects',
    description:
      'Move from your first pull request to demoing working prototypes at ZYNEX, workshops, and Bengaluru-wide developer showcases.',
    accent: 'red',
    iconKey: 'rocket',
  },
];

export const TEAMS: TeamItem[] = [
  {
    id: 'ai-ml-robotics',
    index: '01',
    name: 'AI/ML & Robotics',
    tabLabel: 'AI/ML & Robotics',
    tagline: 'Intelligence meets the physical world.',
    description:
      'Applied machine learning, computer vision, autonomous edge prototypes, and embedded intelligence built from first principles.',
    focusAreas: ['Applied ML', 'Computer Vision', 'Edge Robotics', 'PyTorch'],
    accent: 'blue',
    iconKey: 'cpu',
  },
  {
    id: 'web-dev-devops',
    index: '02',
    name: 'Web Development & DevOps',
    tabLabel: 'Web Dev & DevOps',
    tagline: 'From first commit to production.',
    description:
      'Modern full-stack web engineering, cloud-native deployments, CI/CD pipelines, and resilient distributed systems.',
    focusAreas: ['React', 'TypeScript', 'Docker', 'Cloud & CI/CD'],
    accent: 'green',
    iconKey: 'globe',
  },
  {
    id: 'cybersecurity-blockchain',
    index: '03',
    name: 'Cybersecurity & Blockchain',
    tabLabel: 'Cybersec & Blockchain',
    tagline: 'Build trust into every layer.',
    description:
      'Capture-the-flag labs, offensive and defensive security audits, zero-trust architecture, and decentralized protocol engineering.',
    focusAreas: ['AppSec & CTF', 'Cryptography', 'Zero-Trust', 'Smart Contracts'],
    accent: 'red',
    iconKey: 'shield',
  },
  {
    id: 'marketing-curation',
    index: '04',
    name: 'Marketing & Curation',
    tabLabel: 'Marketing & Curation',
    tagline: 'Stories that spark participation.',
    description:
      'Event programming, speaker curation, partner outreach, and campus storytelling that brings every workshop to life.',
    focusAreas: ['Event Strategy', 'Partnerships', 'Speaker Curation', 'Editorial'],
    accent: 'yellow',
    iconKey: 'megaphone',
  },
  {
    id: 'social-ux-design',
    index: '05',
    name: 'Social Media & UX Design',
    tabLabel: 'Social Media & UX Design',
    tagline: 'Interfaces and visuals with clarity.',
    description:
      'Human-centered product design, design systems, motion graphics, and visual campaigns that define how our chapter feels.',
    focusAreas: ['UX Design Systems', 'Figma', 'Brand Motion', 'Community Media'],
    accent: 'purple',
    iconKey: 'palette',
  },
];

export const CORE_TEAM: PersonProfile[] = [
  {
    id: 'kushal-gowder-k',
    index: '01',
    role: 'Organizer',
    name: 'Kushal Gowder K',
    photoUrl: '/assets/aistudio/kushal_3011233b.webp',
    accent: 'blue',
    socials: {
      instagram: 'https://www.instagram.com/cheeku_2007',
    },
  },
  {
    id: 'sankarshan-v-sastry',
    index: '02',
    role: 'Co-Organizer',
    name: 'Sankarshan V Sastry',
    photoUrl: '/assets/aistudio/sankarshan_537e1d33.webp',
    accent: 'green',
    socials: {
      linkedin: 'https://www.linkedin.com/in/sankuwasfound/',
      instagram: 'https://www.instagram.com/sankuwasfound',
    },
  },
  {
    id: 'fawaz-hussain',
    index: '03',
    role: 'Leads Coordinator',
    name: 'Fawaz Hussain',
    photoUrl: '/assets/aistudio/fawaz_d1e182ab.webp',
    accent: 'red',
    socials: {
      instagram: 'https://www.instagram.com/fawazzzzzuuuu008/',
    },
  },
];

/**
 * Team Leads array — primary lead for each of the five teams.
 */
export const TEAM_LEADS: PersonProfile[] = [
  {
    id: 'lead-ai-ml-robotics',
    index: '01',
    role: 'AI/ML & Robotics',
    teamId: 'ai-ml-robotics',
    name: 'Arpitha Gowda N',
    subtitle: 'Team Lead',
    photoUrl: '/assets/aistudio/Arpitha_gowda_N_666215e4.webp',
    accent: 'blue',
    socials: {
      linkedin: 'https://www.linkedin.com/in/arpitha-gowda-n-9370a2344',
      github: 'https://github.com/ArpithaGowdaN',
      instagram: 'https://www.instagram.com/arpitha__gowda_n_/',
    },
  },
  {
    id: 'lead-web-dev-devops',
    index: '02',
    role: 'Web Development & DevOps',
    teamId: 'web-dev-devops',
    name: 'Ansika Singh',
    subtitle: 'Team Lead',
    photoUrl: '/assets/aistudio/Ansika_Singh_d5db62bb.webp',
    accent: 'green',
    socials: {
      linkedin: 'https://www.linkedin.com/in/ansika-singh-992b22388',
      github: 'https://github.com/Ansika-Singh',
      instagram: 'https://www.instagram.com/ansika__singh_/',
    },
  },
  {
    id: 'lead-cybersecurity-blockchain',
    index: '03',
    role: 'Cybersecurity & Blockchain',
    teamId: 'cybersecurity-blockchain',
    name: 'Chaitanya Hubballi',
    subtitle: 'Team Lead',
    photoUrl: '/assets/aistudio/Chaitanya_Hubballi_fdd6d2c3.webp',
    accent: 'red',
    socials: {
      linkedin: 'https://www.linkedin.com/in/chaitanya-k-hubballi-600234304',
      github: 'https://github.com/Xenon224',
    },
  },
  {
    id: 'lead-marketing-curation',
    index: '04',
    role: 'Marketing & Curation',
    teamId: 'marketing-curation',
    name: 'Snigdha GL',
    subtitle: 'Team Lead',
    photoUrl: '/assets/aistudio/SNIGDHA_GL_8aa6e380.webp',
    accent: 'yellow',
    socials: {
      linkedin: 'https://www.linkedin.com/in/snigdha-lohith-5b2547384',
      github: 'https://github.com/aoiyuki0',
      instagram: 'https://www.instagram.com/__snigdha_0/',
    },
  },
  {
    id: 'lead-social-ux-design',
    index: '05',
    role: 'Social Media & UX Design',
    teamId: 'social-ux-design',
    name: 'Gouri Vast',
    subtitle: 'Team Lead',
    photoUrl: '/assets/aistudio/Gouri_Vast_7e1d9ab1.webp',
    accent: 'purple',
    socials: {
      linkedin: 'https://www.linkedin.com/in/gouri-vast-16b955371',
      github: 'https://github.com/Gouriii28',
      instagram: 'https://www.instagram.com/gourii_28/',
    },
  },
];

/**
 * Complete per-team rosters across all five GDG on Campus CIT teams.
 */
export const TEAM_ROSTERS: Record<string, TeamRoster> = {
  'ai-ml-robotics': {
    teamId: 'ai-ml-robotics',
    leaders: [
      {
        id: 'ai-ml-robotics-lead-arpitha-gowda-n',
        index: '01',
        role: 'Lead',
        teamId: 'ai-ml-robotics',
        name: 'Arpitha Gowda N',
        subtitle: 'AI/ML & Robotics',
        photoUrl: '/assets/aistudio/Arpitha_gowda_N_666215e4.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/arpitha-gowda-n-9370a2344',
          github: 'https://github.com/ArpithaGowdaN',
          instagram: 'https://www.instagram.com/arpitha__gowda_n_/',
        },
      },
      {
        id: 'ai-ml-robotics-colead-vishwesh-v-m',
        index: '02',
        role: 'Co-Lead',
        teamId: 'ai-ml-robotics',
        name: 'Vishwesh V M',
        subtitle: 'AI/ML & Robotics',
        photoUrl: '/assets/aistudio/Vishwesh_V_M_0f50b1fd.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/vishwesh-v-m-674903414',
          github: 'https://github.com/Ikarvish',
          instagram: 'https://www.instagram.com/vishwesh.vm/',
        },
      },
      {
        id: 'ai-ml-robotics-spoc-nandhini-r',
        index: '03',
        role: 'SPOC',
        teamId: 'ai-ml-robotics',
        name: 'Nandhini R',
        subtitle: 'AI/ML & Robotics · Social Media & Design',
        photoUrl: '/assets/aistudio/Nandhini_R_56975dc0.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/nandhini-gowda-69a263371',
          github: 'https://github.com/nandhinigowda24-ctrl',
          instagram: 'https://www.instagram.com/_.euphoriaaa._07/',
        },
      },
    ],
    teammates: [
      {
        id: 'ai-ml-robotics-member-hans-raj-pant',
        index: '01',
        role: 'Member',
        teamId: 'ai-ml-robotics',
        name: 'Hans Raj Pant',
        subtitle: 'AI/ML & Robotics',
        photoUrl: '/assets/aistudio/Hans_Raj_Pant_132afb4d.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/hans-raj-pant-4085a6373',
          github: 'https://github.com/hempant063',
          instagram: 'https://www.instagram.com/hempant28/',
        },
      },
      {
        id: 'ai-ml-robotics-member-tanmay-raj',
        index: '02',
        role: 'Member',
        teamId: 'ai-ml-robotics',
        name: 'Tanmay Raj',
        subtitle: 'AI/ML & Robotics',
        photoUrl: '/assets/aistudio/Tanmay_Raj_5269d931.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/tanmay-raj-181b49435',
          github: 'https://github.com/tanmay09092',
          instagram: 'https://www.instagram.com/__tanmay.exe/',
        },
      },
      {
        id: 'ai-ml-robotics-member-harsh-bisai',
        index: '03',
        role: 'Member',
        teamId: 'ai-ml-robotics',
        name: 'Harsh Bisai',
        subtitle: 'AI/ML & Robotics',
        photoUrl: '/assets/aistudio/HARSH_BISAI_1cf36a1e.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/harsh-bisai-12913b438',
          github: 'https://github.com/HarshBisai',
          instagram: 'https://www.instagram.com/__0812__harsh_bisai/',
        },
      },
      {
        id: 'ai-ml-robotics-member-srivarshini-srinivasan',
        index: '04',
        role: 'Member',
        teamId: 'ai-ml-robotics',
        name: 'Srivarshini Srinivasan',
        subtitle: 'AI/ML & Robotics',
        photoUrl: '/assets/aistudio/srivarshini_s_fa6646a1.webp',
        accent: 'blue',
        socials: {
          linkedin: 'https://www.linkedin.com/in/srivarshini-srinivasan-069696388',
          instagram: 'https://www.instagram.com/varshini_oceanic08/',
        },
      },
    ],
  },

  'web-dev-devops': {
    teamId: 'web-dev-devops',
    leaders: [
      {
        id: 'web-dev-devops-lead-ansika-singh',
        index: '01',
        role: 'Lead',
        teamId: 'web-dev-devops',
        name: 'Ansika Singh',
        subtitle: 'Web Development & DevOps',
        photoUrl: '/assets/aistudio/Ansika_Singh_d5db62bb.webp',
        accent: 'green',
        socials: {
          linkedin: 'https://www.linkedin.com/in/ansika-singh-992b22388',
          github: 'https://github.com/Ansika-Singh',
          instagram: 'https://www.instagram.com/ansika__singh_/',
        },
      },
      {
        id: 'web-dev-devops-colead-aditya-sinha',
        index: '02',
        role: 'Co-Lead',
        teamId: 'web-dev-devops',
        name: 'Aditya Sinha',
        subtitle: 'Web Development & DevOps',
        photoUrl: '/assets/aistudio/Aditya_Sinha_f0e13562.webp',
        accent: 'green',
        socials: {
          linkedin: 'https://www.linkedin.com/in/aditya-sinha-b9b004415',
          github: 'https://github.com/AdityaSinha0712',
          instagram: 'https://www.instagram.com/aditya_sinha_775/',
        },
      },
    ],
    teammates: [
      {
        id: 'web-dev-devops-member-usha-k-r',
        index: '01',
        role: 'Member',
        teamId: 'web-dev-devops',
        name: 'Usha K R',
        subtitle: 'Web Development & DevOps',
        photoUrl: '/assets/aistudio/USHA_K_R_12a2ffdf.webp',
        accent: 'green',
        socials: {
          linkedin: 'https://www.linkedin.com/in/usha-k-r-399164369',
          github: 'https://github.com/ushausha935326-wq',
          instagram: 'https://www.instagram.com/usha_596shaiva/',
        },
      },
      {
        id: 'web-dev-devops-member-sven-manimala',
        index: '02',
        role: 'Member',
        teamId: 'web-dev-devops',
        name: 'Sven Manimala',
        subtitle: 'Web Development & DevOps',
        photoUrl: '/assets/aistudio/Sven_Manimala_6d2ff291.webp',
        accent: 'green',
        socials: {
          linkedin: 'https://www.linkedin.com/in/sven-manimala',
          github: 'https://github.com/svenmanimala',
          instagram: 'https://www.instagram.com/thatone.sven/',
        },
      },
      {
        id: 'web-dev-devops-member-nikhil-s-achar',
        index: '03',
        role: 'Member',
        teamId: 'web-dev-devops',
        name: 'Nikhil S Achar',
        subtitle: 'Web Development & DevOps',
        photoUrl: '/assets/aistudio/Nikhil_S_Achar_c874aa99.webp',
        accent: 'green',
        socials: {
          linkedin: 'https://www.linkedin.com/in/nikhil-s-achar-44b457363',
          github: 'https://github.com/acharnikhil72-commits',
          instagram: 'https://www.instagram.com/nikhilsachar_4/',
        },
      },
    ],
  },

  'cybersecurity-blockchain': {
    teamId: 'cybersecurity-blockchain',
    leaders: [
      {
        id: 'cybersecurity-blockchain-lead-chaitanya-hubballi',
        index: '01',
        role: 'Lead',
        teamId: 'cybersecurity-blockchain',
        name: 'Chaitanya Hubballi',
        subtitle: 'Cybersecurity & Blockchain',
        photoUrl: '/assets/aistudio/Chaitanya_Hubballi_fdd6d2c3.webp',
        accent: 'red',
        socials: {
          linkedin: 'https://www.linkedin.com/in/chaitanya-k-hubballi-600234304',
          github: 'https://github.com/Xenon224',
        },
      },
      {
        id: 'cybersecurity-blockchain-colead-zayd-mohammed-anees',
        index: '02',
        role: 'Co-Lead',
        teamId: 'cybersecurity-blockchain',
        name: 'Zayd Mohammed Anees',
        subtitle: 'Cybersecurity & Blockchain',
        photoUrl: '/assets/aistudio/Zayd_Mohammed_Anees_ae3b7503.webp',
        accent: 'red',
        socials: {
          linkedin: 'https://www.linkedin.com/in/zayd-mohammed-anees-aba2b1372',
          github: 'https://github.com/ArcticBlastt',
          instagram: 'https://www.instagram.com/zayd0712/',
        },
      },
    ],
    teammates: [
      {
        id: 'cybersecurity-blockchain-member-likith-raj-r',
        index: '01',
        role: 'Member',
        teamId: 'cybersecurity-blockchain',
        name: 'Likith Raj R',
        subtitle: 'Cybersecurity & Blockchain',
        photoUrl: '/assets/aistudio/Likith_Raj_R_8d54f16a.webp',
        accent: 'red',
        socials: {
          linkedin: 'https://www.linkedin.com/in/likithrajr',
          github: 'https://github.com/TechRebel123',
          instagram: 'https://www.instagram.com/ig_littlerebels/',
        },
      },
      {
        id: 'cybersecurity-blockchain-member-abhinav-m',
        index: '02',
        role: 'Member',
        teamId: 'cybersecurity-blockchain',
        name: 'Abhinav M',
        subtitle: 'Cybersecurity & Blockchain',
        photoUrl: '/assets/aistudio/Abhinav_M_2f6cdd1f.webp',
        accent: 'red',
        socials: {
          linkedin: 'https://www.linkedin.com/in/abhinav-m-309b95442',
          github: 'https://github.com/abhigitlab22',
          instagram: 'https://www.instagram.com/ambhi_iiii08/',
        },
      },
      {
        id: 'cybersecurity-blockchain-member-yashika-g-s',
        index: '03',
        role: 'Member',
        teamId: 'cybersecurity-blockchain',
        name: 'Yashika G S',
        subtitle: 'Cybersecurity & Blockchain',
        photoUrl: '/assets/aistudio/Yashika_G_S_125fd1bd.webp',
        accent: 'red',
        socials: {
          linkedin: 'https://www.linkedin.com/in/yashika-s-4bb224382',
          github: 'https://github.com/Yashika-gs2007',
          instagram: 'https://www.instagram.com/yashu.uu067/',
        },
      },
    ],
  },

  'marketing-curation': {
    teamId: 'marketing-curation',
    leaders: [
      {
        id: 'marketing-curation-lead-snigdha-gl',
        index: '01',
        role: 'Lead',
        teamId: 'marketing-curation',
        name: 'Snigdha GL',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/SNIGDHA_GL_8aa6e380.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/snigdha-lohith-5b2547384',
          github: 'https://github.com/aoiyuki0',
          instagram: 'https://www.instagram.com/__snigdha_0/',
        },
      },
      {
        id: 'marketing-curation-colead-s-manish',
        index: '02',
        role: 'Co-Lead',
        teamId: 'marketing-curation',
        name: 'S Manish',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/S_Manish_c219c51c.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/s-manish-694b17329',
          instagram: 'https://www.instagram.com/__manish._7/',
        },
      },
      {
        id: 'marketing-curation-spoc-nisha-seenivasan',
        index: '03',
        role: 'SPOC',
        teamId: 'marketing-curation',
        name: 'Nisha Seenivasan',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/Nisha_Seenivasan_9c7933d6.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/nisha-seenivasan-989a74288',
          github: 'https://github.com/NishaSeenivasan',
          instagram: 'https://www.instagram.com/nisha_seenivasan/',
        },
      },
    ],
    teammates: [
      {
        id: 'marketing-curation-member-dhruv-k',
        index: '01',
        role: 'Member',
        teamId: 'marketing-curation',
        name: 'Dhruv K',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/Dhruv.K_ff9d92e5.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/dhruv-kalyankumar-3b2302447',
          github: 'https://github.com/dhruvk26ds-lgtm',
          instagram: 'https://www.instagram.com/kalyankumardhruv/',
        },
      },
      {
        id: 'marketing-curation-member-kevin-k-jeno',
        index: '02',
        role: 'Member',
        teamId: 'marketing-curation',
        name: 'Kevin K Jeno',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/Kevin_K_Jeno_8bec7d1e.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/kevin-k-jeno-7829b9436',
          github: 'https://github.com/kevinjeno999-cmd',
          instagram: 'https://www.instagram.com/kevinjeno_2648/',
        },
      },
      {
        id: 'marketing-curation-member-ankita-priyadarshani-gahan',
        index: '03',
        role: 'Member',
        teamId: 'marketing-curation',
        name: 'Ankita Priyadarshani Gahan',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/Ankita_Priyadarshani_Gahan_94dd6ada.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/ankita-priyadarshani-a76335427',
          instagram: 'https://www.instagram.com/ankita.g5/',
        },
      },
      {
        id: 'marketing-curation-member-syed-moeez-ahmed',
        index: '04',
        role: 'Member',
        teamId: 'marketing-curation',
        name: 'Syed Moeez Ahmed',
        subtitle: 'Marketing & Curation',
        photoUrl: '/assets/aistudio/Syed_Moeez_Ahmed_e377ba74.webp',
        accent: 'yellow',
        socials: {
          linkedin: 'https://www.linkedin.com/in/syed-moeez-877374396',
          instagram: 'https://www.instagram.com/moeezzzz._/',
        },
      },
    ],
  },

  'social-ux-design': {
    teamId: 'social-ux-design',
    leaders: [
      {
        id: 'social-ux-design-lead-gouri-vast',
        index: '01',
        role: 'Lead',
        teamId: 'social-ux-design',
        name: 'Gouri Vast',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/Gouri_Vast_7e1d9ab1.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/gouri-vast-16b955371',
          github: 'https://github.com/Gouriii28',
          instagram: 'https://www.instagram.com/gourii_28/',
        },
      },
      {
        id: 'social-ux-design-colead-disha-v-sawant',
        index: '02',
        role: 'Co-Lead',
        teamId: 'social-ux-design',
        name: 'Disha V Sawant',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/Disha_v_53c45a49.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/disha-v-sawant-63339935b',
          instagram: 'https://www.instagram.com/wthdisha/',
        },
      },
      {
        id: 'social-ux-design-spoc-nandhini-r',
        index: '03',
        role: 'SPOC',
        teamId: 'social-ux-design',
        name: 'Nandhini R',
        subtitle: 'Social Media & Design · AI/ML & Robotics',
        photoUrl: '/assets/aistudio/Nandhini_R_56975dc0.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/nandhini-gowda-69a263371',
          github: 'https://github.com/nandhinigowda24-ctrl',
          instagram: 'https://www.instagram.com/_.euphoriaaa._07/',
        },
      },
    ],
    teammates: [
      {
        id: 'social-ux-design-member-vishruth-k-s',
        index: '01',
        role: 'Member',
        teamId: 'social-ux-design',
        name: 'Vishruth K S',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/Vishruth_K_S_2f787168.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/vishruth-k-s-552731328',
          github: 'https://github.com/vish2703-ll/demandbuild',
          instagram: 'https://www.instagram.com/vishruth_ks_06/',
        },
      },
      {
        id: 'social-ux-design-member-vinti-moolrajani',
        index: '02',
        role: 'Member',
        teamId: 'social-ux-design',
        name: 'Vinti Moolrajani',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/VINTI_MOOLRAJANI_8facc250.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/vinti-moolrajani-004a72406',
          github: 'https://github.com/vintimoolrajani08-ctrl',
          instagram: 'https://www.instagram.com/vinnteaa/',
        },
      },
      {
        id: 'social-ux-design-member-shruthi-mv',
        index: '03',
        role: 'Member',
        teamId: 'social-ux-design',
        name: 'Shruthi MV',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/Shruthi_MV_5c86d78b.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/shruthi-mv-1b8566446',
          github: 'https://github.com/shruthimvreddy07-sketch',
          instagram: 'https://www.instagram.com/cappy_bara_73/',
        },
      },
      {
        id: 'social-ux-design-member-afsheen-mohammad',
        index: '04',
        role: 'Member',
        teamId: 'social-ux-design',
        name: 'Afsheen Mohammad',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/Afsheen_Mohammad_a94014c2.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/afsheen-mohammad-9578b542a',
          github: 'https://github.com/afsheen1708',
          instagram: 'https://www.instagram.com/17lunarwaves/',
        },
      },
      {
        id: 'social-ux-design-member-k-lithin-sukith',
        index: '05',
        role: 'Member',
        teamId: 'social-ux-design',
        name: 'K Lithin Sukith',
        subtitle: 'Social Media & UX Design',
        photoUrl: '/assets/aistudio/K_lithin_sukith_ecbc1c49.webp',
        accent: 'purple',
        socials: {
          linkedin: 'https://www.linkedin.com/in/lithin-sukith-112b91394',
          instagram: 'https://www.instagram.com/lithsmh/',
        },
      },
    ],
  },
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'who-can-join',
    question: 'Who can join GDG on Campus at Cambridge Institute of Technology?',
    answer:
      'Every student at Cambridge Institute of Technology—regardless of branch, semester, or prior coding background—is welcome to join. Whether you study CS, Electronics, Mechanical, or Design, if you are curious about building technology, there is a place for you here.',
    accent: 'blue',
  },
  {
    id: 'beginners-welcome',
    question: 'Do I need prior experience in coding or cloud tools to apply?',
    answer:
      'Not at all. Most of our study jams, workshops, and build sessions are structured from first principles so beginners can ship their very first project while experienced builders go deeper into architecture, AI/ML, security, and design systems.',
    accent: 'green',
  },
  {
    id: 'how-teams-work',
    question: 'How do the five teams work, and can I be part of a specific track?',
    answer:
      'Our chapter runs five focused teams—AI/ML & Robotics, Web Development & DevOps, Cybersecurity & Blockchain, Marketing & Curation, and Social Media & UX Design. Each team has a Lead, Co-Lead, and core teammates who run labs, open-source builds, and campus events throughout the academic year.',
    accent: 'red',
  },
  {
    id: 'membership-cost',
    question: 'Is there any fee to join GDG on Campus CIT or attend workshops?',
    answer:
      'Joining GDG on Campus is completely free. Almost all weekly sessions, Google Cloud Study Jams, and hands-on coding workshops are free for CIT students, with open RSVP links shared ahead of every event.',
    accent: 'yellow',
  },
  {
    id: 'zynex-and-events',
    question: 'How do I participate in ZYNEX or upcoming hands-on workshops?',
    answer:
      'Watch our Events & Workshops section and chapter announcements for registration links. ZYNEX is our flagship 24-hour inter-collegiate hackathon where teams of 2–4 collaborate with mentors from Bengaluru’s tech community to demo working prototypes.',
    accent: 'purple',
  },
  {
    id: 'propose-talk-or-sponsor',
    question: 'Can I propose a workshop topic, speak at a session, or partner with the chapter?',
    answer:
      'Yes! Student speakers, alumni mentors, and industry partners are always welcome. Use the Contact section below to share your workshop topic, sponsorship idea, or collaboration request and our core team will get back within 24–48 hours.',
    accent: 'blue',
  },
];

export const ADVISORS: PersonProfile[] = [
  {
    id: 'faculty-advisor',
    index: '01',
    role: 'Faculty Advisor',
    name: 'Dr. Varalatchoumy M',
    bio: 'Prof. & Head – Department of AIML, Head – CHOSS, Cambridge Institute of Technology, Bangalore',
    photoUrl: '/assets/aistudio/dr_varalatchoumy_m_0fa9b371.webp',
    accent: 'blue',
    socials: {
      linkedin: 'https://www.linkedin.com/in/dr-varalatchoumy-m-8240241a/',
    },
  },
  {
    id: 'shreya-upadhyay',
    index: '02',
    role: 'Student Counselor',
    name: 'Shreya Upadhyay',
    photoUrl: '/assets/aistudio/shreya_cba61a93.webp',
    accent: 'green',
    socials: {
      linkedin: 'https://www.linkedin.com/in/shreya-upadhyay-055367320/',
      instagram: 'https://www.instagram.com/rudrashankar_0406/',
    },
  },
];

export const EVENTS: CommunityEvent[] = [
  {
    id: 'zynex-2026',
    index: '01',
    category: 'Hackathon',
    cliDateTag: '2026-05-22',
    endDateIso: '2026-05-23',
    title: 'ZYNEX',
    date: '22–23 May 2026',
    venue: 'CIT Main Auditorium & Innovation Labs, Bengaluru',
    summary:
      'A flagship hackathon focused on solving real-world challenges through technology.',
    fullDescription:
      'ZYNEX is GDG on Campus CIT’s flagship inter-collegiate hackathon bringing builders, designers, and mentors together to solve real-world challenges through technology—backed by live mentor checkpoints and project showcases.',
    accent: 'red',
    imageUrl: '/src/assets/images/event_zynex_hackathon_1796347621016.webp',
    highlights: [
      { label: 'Format', value: 'Flagship Hackathon' },
      { label: 'Focus', value: 'Real-World Tech' },
      { label: 'Venue', value: 'CIT Bengaluru' },
    ],
    agenda: [
      'Day 1 · 09:00 — Opening keynote, problem statement release & team kickoff',
      'Day 1 · 15:00 — Architecture mentorship checkpoint with industry engineers',
      'Day 2 · 08:30 — Code freeze, live demos & panel Q&A',
      'Day 2 · 11:30 — Showcase awards & community closing mixer',
    ],
    galleryCaptions: [
      'Student teams prototyping hardware & full-stack apps during ZYNEX.',
      'Late-evening mentorship checkpoints across the innovation floor.',
    ],
  },
  {
    id: 'cloud-study-jam-2026',
    index: '02',
    category: 'Workshop',
    cliDateTag: '2026-03-22',
    endDateIso: '2026-03-22',
    title: 'Cloud Study Jam',
    date: '22 March 2026',
    venue: 'CIT Seminar Hall B, Bengaluru',
    summary:
      'A hands-on introduction to Google Cloud Platform, BigQuery and serverless architecture.',
    fullDescription:
      'Explore Google Cloud through hands-on labs. Designed for developers deploying to the cloud for the first time, Cloud Study Jam walks participants through Google Cloud Platform fundamentals, BigQuery analytics, and serverless architecture.',
    accent: 'blue',
    imageUrl: '/src/assets/images/event_cloud_study_jam_1796347622728.webp',
    highlights: [
      { label: 'Platform', value: 'Google Cloud' },
      { label: 'Topics', value: 'BigQuery · Serverless' },
      { label: 'Format', value: 'Hands-On Labs' },
    ],
    agenda: [
      '09:30 — Google Cloud Platform fundamentals & lab provisioning',
      '10:30 — Querying datasets at scale with BigQuery',
      '12:00 — Building and deploying serverless cloud services',
      '13:15 — Skill badge verification & community Q&A',
    ],
    galleryCaptions: [
      'Guided live deployment walk-through in CIT Seminar Hall.',
      'Peer debugging circles during the Google Cloud lab.',
    ],
  },
  {
    id: 'flutter-forward-2026',
    index: '03',
    category: 'Workshop',
    cliDateTag: '2026-04-05',
    endDateIso: '2026-04-05',
    title: 'Flutter Forward',
    date: '5 April 2026',
    venue: 'CIT Innovation Studio, Bengaluru',
    summary:
      'A cross-platform app development workshop covering Flutter and Dart, from widgets to animations.',
    fullDescription:
      'Build for every screen with one codebase across Android and iOS. Flutter Forward walks students through Flutter, Dart, Firebase integration, composable widgets, and fluid UI animations.',
    accent: 'green',
    imageUrl: null,
    artworkVariant: 'flutter',
    highlights: [
      { label: 'Stack', value: 'Flutter · Dart' },
      { label: 'Focus', value: 'Firebase · UI Animations' },
      { label: 'Targets', value: 'Android & iOS' },
    ],
    agenda: [
      '10:00 — Flutter widget trees, layout constraints & Dart essentials',
      '11:15 — Smooth micro-interactions and custom UI animations',
      '12:30 — Connecting Firebase backends for real-time app state',
      '13:15 — Live cross-platform app demos from student builders',
    ],
    galleryCaptions: [
      'Interactive Flutter layout & state architecture studio session.',
    ],
  },
  {
    id: 'kubernetes-kubeace-2026',
    index: '04',
    category: 'Workshop',
    cliDateTag: '2026-04-07',
    endDateIso: '2026-04-07',
    title: 'Kubernetes Workshop by KubeAce',
    date: '7 April 2026',
    venue: 'CIT Computing Labs, Bengaluru',
    summary:
      'A workshop on Kubernetes, DevOps and cloud deployment, including deploying an AI-based application.',
    fullDescription:
      'Co-hosted with KubeAce, this hands-on DevOps workshop introduces container orchestration with Kubernetes, production cloud deployment workflows, and live deployment of an AI-based application.',
    accent: 'blue',
    imageUrl: null,
    artworkVariant: 'kubernetes',
    highlights: [
      { label: 'Partner', value: 'KubeAce' },
      { label: 'Topics', value: 'Kubernetes · DevOps' },
      { label: 'Lab', value: 'Deploying an AI App' },
    ],
    agenda: [
      '10:00 — Container orchestration fundamentals & cluster architecture',
      '11:00 — Pods, deployments, services, and scaling workloads',
      '12:15 — Hands-on lab: deploying an AI-based application to Kubernetes',
      '13:30 — Cloud-native DevOps best practices & Q&A',
    ],
    galleryCaptions: [
      'Students deploying containerized workloads during the KubeAce workshop.',
    ],
  },
  {
    id: 'pulsex-ai-hackathon-2025',
    index: '05',
    category: 'Hackathon',
    cliDateTag: '2025-12-22',
    endDateIso: '2026-01-16',
    title: 'PulseX — Leveraging the Power of AI',
    date: '22 December 2025 – 16 January 2026',
    venue: 'Cambridge Institute of Technology, Bengaluru',
    summary:
      'An open-innovation hackathon focused on solving real-world and social challenges using AI and Google technologies.',
    fullDescription:
      'PulseX challenged student teams over an extended open-innovation build window to design and ship practical AI solutions addressing real-world and social impact problems using Google technologies.',
    accent: 'purple',
    imageUrl: null,
    artworkVariant: 'pulsex',
    highlights: [
      { label: 'Theme', value: 'Open-Innovation AI' },
      { label: 'Stack', value: 'AI & Google Tech' },
      { label: 'Window', value: 'Dec 2025 – Jan 2026' },
    ],
    agenda: [
      'Phase 1 · Dec 22 — Problem discovery, ideation & team registration',
      'Phase 2 · Jan 02 — Prototype engineering & mentor reviews',
      'Phase 3 · Jan 16 — Final demo day & jury evaluation at CIT',
    ],
    galleryCaptions: [
      'PulseX finalists and mentors during the AI showcase at CIT Bengaluru.',
    ],
  },
  {
    id: 'embedded-systems-2025',
    index: '06',
    category: 'Workshop',
    cliDateTag: '2025-12-27',
    endDateIso: '2025-12-27',
    title: 'GDG Workshop on Embedded Systems',
    date: '27 December 2025',
    venue: 'CIT Robotics & Hardware Lab, Bengaluru',
    summary:
      'A hands-on introduction to robotics and embedded systems, organized jointly by GDG on Campus and Ad Astra.',
    fullDescription:
      'Organized jointly by GDG on Campus CIT and Ad Astra, this hands-on hardware workshop introduced students to microcontrollers, sensor integration, motor drivers, and building autonomous wheeled robotics prototypes.',
    accent: 'green',
    imageUrl: null,
    artworkVariant: 'embedded',
    highlights: [
      { label: 'Co-Host', value: 'GDG × Ad Astra' },
      { label: 'Focus', value: 'Robotics & Embedded' },
      { label: 'Format', value: 'Hardware Build Lab' },
    ],
    agenda: [
      '09:30 — Embedded systems architecture & microcontroller fundamentals',
      '10:45 — Wiring sensors, motor drivers & chassis assembly',
      '12:15 — Programming firmware logic & live rover testing',
      '13:30 — Track showcase & wrap-up with Ad Astra mentors',
    ],
    galleryCaptions: [
      'Hands-on robotics kits wired and programmed during the GDG × Ad Astra lab.',
    ],
  },
];

export const PARTNERS: PartnerItem[] = [
  {
    id: 'b-learn-academy',
    name: 'B-Learn Academy',
    category: 'Learning Partner',
    url: 'https://blearnacademy.com',
    logoUrl: '/assets/aistudio/blearn_83b1298d.webp',
    accent: 'blue',
    monogram: 'BL',
    tagline: 'Applied engineering & skill tracks',
  },
  {
    id: 'infoavana-technologies',
    name: 'Infoavana Technologies',
    category: 'Technology Partner',
    url: 'https://infoavana.com',
    logoUrl: '/assets/aistudio/infoavana_0125935f.webp',
    accent: 'green',
    monogram: 'IA',
    tagline: 'Cloud & enterprise software engineering',
  },
  {
    id: 'bg-thub',
    name: 'BG THUB',
    category: 'Ecosystem Partner',
    url: 'https://bgthub.com',
    logoUrl: '/assets/aistudio/bg_thub_45ca6156.webp',
    accent: 'yellow',
    monogram: 'BG',
    tagline: 'Founder & innovation incubator',
  },
  {
    id: 'smagj',
    name: 'SmagJ',
    category: 'Creative Partner',
    url: 'https://smagj.in',
    logoUrl: '/assets/aistudio/magj_fad32b1a.webp',
    accent: 'red',
    monogram: 'SJ',
    tagline: 'Digital brand & media craft',
  },
  {
    id: 'ieee-computer-society',
    name: 'IEEE Computer Society',
    category: 'Technical Community',
    url: 'https://www.computer.org/',
    logoUrl: '/assets/aistudio/ieee_1399fc9c.webp',
    accent: 'blue',
    monogram: 'IEEE',
    tagline: 'Global computing standards & student chapter',
  },
];

export const CONTACT_TOPICS = [
  'Sponsorship & Partnerships',
  'Speaker / Workshop Collaboration',
  'Join a GDG on Campus Team',
  'ZYNEX Hackathon Inquiry',
  'General Community Question',
] as const;

export const ACCENT_STYLE_MAP: Record<
  BrandAccent,
  {
    hex: string;
    barBg: string;
    softBg: string;
    softBorder: string;
    text: string;
    glow: string;
  }
> = {
  blue: {
    hex: '#4285F4',
    barBg: 'bg-[#4285F4]',
    softBg: 'bg-[#4285F4]/10 dark:bg-[#4285F4]/15',
    softBorder: 'border-[#4285F4]/25 dark:border-[#4285F4]/30',
    text: 'text-[#1A73E8] dark:text-[#8AB4F8]',
    glow: 'from-[#4285F4]/14 via-transparent to-transparent',
  },
  green: {
    hex: '#34A853',
    barBg: 'bg-[#34A853]',
    softBg: 'bg-[#34A853]/10 dark:bg-[#34A853]/15',
    softBorder: 'border-[#34A853]/25 dark:border-[#34A853]/30',
    text: 'text-[#188038] dark:text-[#81C995]',
    glow: 'from-[#34A853]/14 via-transparent to-transparent',
  },
  red: {
    hex: '#EA4335',
    barBg: 'bg-[#EA4335]',
    softBg: 'bg-[#EA4335]/10 dark:bg-[#EA4335]/15',
    softBorder: 'border-[#EA4335]/25 dark:border-[#EA4335]/30',
    text: 'text-[#D93025] dark:text-[#F28B82]',
    glow: 'from-[#EA4335]/14 via-transparent to-transparent',
  },
  yellow: {
    hex: '#FBBC04',
    barBg: 'bg-[#FBBC04]',
    softBg: 'bg-[#FBBC04]/14 dark:bg-[#FBBC04]/15',
    softBorder: 'border-[#FBBC04]/30 dark:border-[#FBBC04]/30',
    text: 'text-[#B06000] dark:text-[#FDD663]',
    glow: 'from-[#FBBC04]/14 via-transparent to-transparent',
  },
  purple: {
    hex: '#5E97F6',
    barBg: 'bg-[#5E97F6]',
    softBg: 'bg-[#5E97F6]/12 dark:bg-[#5E97F6]/15',
    softBorder: 'border-[#5E97F6]/30 dark:border-[#5E97F6]/30',
    text: 'text-[#3367D6] dark:text-[#8AB4F8]',
    glow: 'from-[#5E97F6]/14 via-transparent to-transparent',
  },
};
