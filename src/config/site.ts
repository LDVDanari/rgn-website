// ============================================================
//  Rancor Gaming Network — site config
//  Branding and module switches all live here.
// ============================================================

export const site = {
  name: 'Rancor Gaming Network',
  shortName: 'RGN',
  tagline: 'Star Wars Roleplay on S&box',
  description:
    'Rancor Gaming Network is a Star Wars roleplay community on S&box. Serve with the Grand Army of the Republic in the final days of the Clone Wars.',
  discordInvite: 'https://discord.gg/your-invite',
  // Accent color as "R G B" (used by Tailwind's `accent`). Default: crimson.
  accentRgb: '200 38 52',
  logoUrl: '/logo.svg',
};

// Turn a module off and its pages, nav link, admin page and API disappear.
export const modules = {
  announcements: true,
  events: true,
  battalions: true,
  forums: true,
  applications: true,
  archive: true,
  medals: true,
  chat: true,
  notifications: true,
} as const;

export type ModuleKey = keyof typeof modules;

// Navbar order. Only enabled modules are shown.
export const nav: { module: ModuleKey; label: string; href: string }[] = [
  { module: 'announcements', label: 'News', href: '/announcements' },
  { module: 'events', label: 'Operations', href: '/events' },
  { module: 'events', label: 'Galaxy', href: '/map' },
  { module: 'battalions', label: 'Battalions', href: '/battalions' },
  { module: 'archive', label: 'Archive', href: '/archive' },
  { module: 'forums', label: 'Forums', href: '/forums' },
  { module: 'applications', label: 'Applications', href: '/applications' },
];

// Holocron archive sections, in display order.
export const archiveSections: { key: string; label: string; blurb: string }[] = [
  { key: 'rules', label: 'Rules', blurb: 'Server and community rules everyone follows' },
  { key: 'sops', label: 'SOPs', blurb: 'Standard operating procedures for deployments' },
  { key: 'ranks', label: 'Ranks', blurb: 'Rank structure, promotions and responsibilities' },
  { key: 'guides', label: 'Guides', blurb: 'How-tos for new and returning troopers' },
  { key: 'lore', label: 'Lore', blurb: 'The story of our server and its campaign' },
];
