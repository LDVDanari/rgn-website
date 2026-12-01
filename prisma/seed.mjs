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

const medals = [
  { name: 'Deployment Ribbon', description: 'Completed a first operation with the Grand Army', shape: 'disc', color: '#cfd6de', ribbon: '#4b6a9b', sortOrder: 0 },
  { name: 'Valor Star', description: 'Acts of courage under fire', shape: 'star', color: '#e3b23c', ribbon: '#c82634', sortOrder: 1 },
  { name: 'Shield of the Line', description: 'Held a position against overwhelming odds', shape: 'shield', color: '#a3adb8', ribbon: '#3f8f3f', sortOrder: 2 },
  { name: 'Command Hex', description: 'Outstanding leadership of a squad or battalion', shape: 'hex', color: '#5fd4ff', ribbon: '#151a20', sortOrder: 3 },
  { name: 'Veteran Chevrons', description: 'Twenty-five operations attended', shape: 'chevron', color: '#e7ebef', ribbon: '#a1452b', sortOrder: 4 },
];

const archive = [
  {
    slug: 'server-rules', section: 'rules', sortOrder: 0, title: 'Server rules',
    summary: 'The rules every trooper agrees to by joining the server.',
    body: `## Respect\n- Treat every player and staff member with respect, in character and out.\n- No harassment, hate speech or targeted toxicity.\n\n## Roleplay\n- Stay in character in roleplay areas. Use OOC chat sparingly.\n- No random killing. Combat needs a roleplay reason or an active operation.\n- Follow your chain of command during operations.\n\n## Fair play\n- No exploits, cheats or abusing bugs. Report bugs in a Discord ticket.\n- Don't metagame: only act on what your character knows.\n\n## Staff\n- Staff decisions in the moment are final. Appeal later through a ticket.`,
  },
  {
    slug: 'deployment-sop', section: 'sops', sortOrder: 0, title: 'Deployment SOP',
    summary: 'How an operation runs, from briefing to debrief.',
    body: `## Before the op\n- RSVP on the website so command can plan squads.\n- Report to the briefing area 10 minutes before start.\n\n## Briefing\n- The host reads the briefing and assigns squads.\n- Ask questions now. Radio discipline starts at deployment.\n\n## During the op\n- Follow your squad lead. Call contacts with direction and distance.\n- Medics have priority on the radio for casualty calls.\n\n## After the op\n- Return to base and stand by for the debrief.\n- Medals and attendance are posted on the website.`,
  },
  {
    slug: 'rank-structure', section: 'ranks', sortOrder: 0, title: 'Rank structure',
    summary: 'Enlisted and officer ranks, and how promotions work.',
    body: `## Enlisted\n| Rank | Requirement |\n| --- | --- |\n| Private | Complete basic training |\n| Corporal | 5 operations and a squad lead's recommendation |\n| Sergeant | 15 operations and a passed leadership check |\n\n## Officers\n| Rank | Requirement |\n| --- | --- |\n| Lieutenant | Selected by battalion command |\n| Captain | Leads a company, selected by command staff |\n| Commander | Leads a battalion |\n\n## Promotions\nPromotions are reviewed weekly. Attendance on the website counts toward requirements.`,
  },
  {
    slug: 'new-trooper-guide', section: 'guides', sortOrder: 0, title: 'New trooper guide',
    summary: 'Your first hour on the server.',
    body: `## 1. Sign in\nSign in on the website with Steam so your attendance and medals are tracked.\n\n## 2. Pick a home battalion\nSet it on your ID card. You can try different battalions during open trainings.\n\n## 3. Join basic training\nCheck the ops schedule for the next CT Basic Training and RSVP.\n\n## 4. Learn the SOPs\nRead the Deployment SOP before your first operation.`,
  },
  {
    slug: 'campaign-overview', section: 'lore', sortOrder: 0, title: 'Campaign overview',
    summary: 'Where our story begins.',
    body: `## The setting\nThe war has dragged on for years. Supply lines are stretched, and the Grand Army fights on more fronts than it can hold.\n\n## Our story\nRancor Gaming Network follows a task force assembled from several battalions, deployed wherever the fighting is worst. What happens next is written by your operations.\n\n## Write the history\nCommand adds to this page after major campaigns. Debriefs from each operation are linked from the ops archive.`,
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
  for (const m of medals) {
    const exists = await db.medal.findFirst({ where: { name: m.name } });
    if (!exists) await db.medal.create({ data: m });
  }
  const author = await db.user.findFirst({ where: { role: 'ADMIN' } });
  if (author) {
    for (const a of archive) {
      await db.archivePage.upsert({ where: { slug: a.slug }, update: {}, create: { ...a, authorId: author.id } });
    }
  } else {
    console.log('Archive pages skipped: sign in once as an admin, then run the seed again.');
  }
  console.log(`Seeded ${battalions.length} battalions, ${categories.length} forum categories, ${forms.length} application forms, ${medals.length} medals${author ? `, ${archive.length} archive pages` : ''}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
