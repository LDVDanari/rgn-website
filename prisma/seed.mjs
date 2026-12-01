// Starter content. Safe to run more than once (it upserts by slug).
//   npm run db:seed
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

// Taglines are placeholders — edit them in Admin → Battalions.
const battalions = [
  { slug: '104th', name: '104th Battalion', shortName: '104th', color: '#8a8f98', tagline: 'The Wolfpack.', sortOrder: 1 },
  { slug: 'ct', name: 'Clone Troopers', shortName: 'CT', color: '#cbd5e1', tagline: 'The backbone of the Grand Army.', sortOrder: 2 },
  { slug: 'jedi', name: 'Jedi Order', shortName: 'Jedi', color: '#22a3c4', tagline: 'Generals and commanders of the Grand Army.', sortOrder: 3 },
  { slug: 'naval', name: 'Republic Navy', shortName: 'Naval', color: '#4b6a9b', tagline: 'Fleet command and flight crews.', sortOrder: 4 },
  { slug: 'shock', name: 'Shock Troopers', shortName: 'Shock', color: '#b3262e', tagline: 'Security and military police.', sortOrder: 5 },
  { slug: 'dooms-unit', name: "Doom's Unit", shortName: 'Doom', color: '#a1452b', tagline: 'Clone unit of the Grand Army.', sortOrder: 6 },
  { slug: 'green-company', name: 'Green Company', shortName: 'Green Co', color: '#3f8f3f', tagline: 'Clone unit of the Grand Army.', sortOrder: 7 },
];

const categories = [
  { name: 'Announcements', slug: 'announcements', description: 'Official posts from command staff', sortOrder: 0, staffOnlyPost: true },
  { name: 'General Discussion', slug: 'general', description: 'Talk about anything server or Star Wars', sortOrder: 1 },
  { name: 'Battalion Discussion', slug: 'battalions', description: 'Recruitment posts, unit news, and coordination', sortOrder: 2 },
  { name: 'Suggestions', slug: 'suggestions', description: 'Ideas to improve the server', sortOrder: 3 },
  { name: 'Staff Lounge', slug: 'staff-lounge', description: 'Staff-only discussion', sortOrder: 9, staffOnlyView: true },
];

const forms = [
  {
    name: 'Staff Application',
    slug: 'staff-application',
    description: 'Help moderate the server and support players. You must be active and in good standing.',
    sortOrder: 0,
    questions: [
      { id: 'age', label: 'How old are you?', type: 'short', required: true },
      { id: 'tz', label: 'What timezone are you in?', type: 'short', required: true },
      { id: 'hours', label: 'How many hours a week can you be on?', type: 'short', required: true },
      { id: 'exp', label: 'Previous staff experience (servers, roles, how long)', type: 'long', required: true },
      { id: 'why', label: 'Why do you want to join the staff team?', type: 'long', required: true },
      { id: 'scenario', label: 'A player is mass-RDMing in spawn. Walk us through how you handle it.', type: 'long', required: true },
    ],
  },
  {
    name: 'Game Master Application',
    slug: 'game-master-application',
    description: 'Run events and operations, control NPC forces, and build stories for the server.',
    sortOrder: 1,
    questions: [
      { id: 'tz', label: 'What timezone are you in?', type: 'short', required: true },
      { id: 'exp', label: 'Event or GM experience on other servers', type: 'long', required: true },
      { id: 'idea', label: 'Pitch an operation you would run', type: 'long', required: true },
    ],
  },
  {
    name: 'Battalion Transfer Request',
    slug: 'battalion-transfer',
    description: 'Request a move to a different battalion.',
    sortOrder: 2,
    questions: [
      { id: 'current', label: 'Current battalion and rank', type: 'short', required: true },
      { id: 'target', label: 'Battalion you want to join', type: 'short', required: true },
      { id: 'why', label: 'Why do you want to transfer?', type: 'long', required: true },
    ],
  },
];

async function main() {
  for (const b of battalions) {
    await db.battalion.upsert({
      where: { slug: b.slug },
      update: {},
      create: {
        ...b,
        description: `## About the ${b.name}\n\nWrite this battalion's history, role, and what members do on the server.\n\n## Requirements\n- Requirement one\n- Requirement two`,
        leadership: '- **Commander:** TBD\n- **Executive Officer:** TBD',
      },
    });
  }
  for (const c of categories) {
    await db.forumCategory.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  for (const f of forms) {
    await db.applicationForm.upsert({ where: { slug: f.slug }, update: {}, create: f });
  }
  console.log(`Seeded ${battalions.length} battalions, ${categories.length} forum categories, ${forms.length} application forms.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
