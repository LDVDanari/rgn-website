# Rancor Gaming Network — Website

Community site for RGN, a Star Wars RP server on S&box. Built with Next.js 14, MySQL (Prisma) and Steam login, and deploys on Coolify with the included Dockerfile.

## Modules

Every module can be switched off in `src/config/site.ts`. Turning one off removes its nav link, pages, admin page and API.

| Module | Public | Admin |
| --- | --- | --- |
| **Announcements** | `/announcements`, also shown on the homepage | Post (Markdown), pin, delete, optionally post to Discord with a role ping |
| **Events & Ops** | `/events`, each with RSVP (Going / Maybe / Can't) | Schedule with a briefing, battalion and time; post to Discord with an auto-localized `<t:…>` timestamp; cancel with a Discord notice |
| **Battalions** | `/battalions` info pages (no rosters) | Add or edit name, color, logo, description, leadership, recruiting flag |
| **Forums** | Categories → threads → replies, Markdown, edit/delete own posts | Categories (staff-only posting, staff-only visibility), pin/lock threads |
| **Applications** | Apply, then track your status | Build forms (one question per line), accept or deny with a note, Discord ping to staff |

Roles: **USER** (default), **STAFF** (news, events, review apps, moderate forums), **ADMIN** (everything, plus battalions, forum categories, forms and user roles). SteamIDs in `ADMIN_STEAM_IDS` become admin on login.

Branding (name, tagline, Discord invite, accent color) is at the top of `src/config/site.ts`.

## Local setup

```bash
npm install
cp .env.example .env        # fill in DATABASE_URL, SITE_URL, SESSION_SECRET, ADMIN_STEAM_IDS
npx prisma db push          # creates the tables
npm run db:seed             # optional: battalions (104th, CT, Jedi, Naval, Shock, Doom's Unit, Green Company), 5 forum categories, 3 application forms
npm run dev                 # http://localhost:3000
```

Steam login only works when `SITE_URL` matches the address in your browser (`http://localhost:3000` for local).

## Deploy on Netlify

This is a full server app (Steam login, database, API routes), so it deploys from GitHub, not by drag-and-drop.

1. **Database first.** Netlify doesn't host MySQL, so you need one reachable from the internet. Options: your existing MySQL host (allow remote connections), or a managed one like PlanetScale, Aiven or Railway. Create a database called `rgn_website`.
   Add `?connection_limit=5` to the end of `DATABASE_URL`, because serverless functions open many short connections.
2. In Netlify: **Add new site → Import an existing project → GitHub →** `LDVDanari/rgn-website`. The settings come from `netlify.toml`, so leave them as they are.
3. **Site configuration → Environment variables**, add:
   - `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_STEAM_IDS`, `STEAM_API_KEY`
   - `SITE_URL`: your Netlify address, e.g. `https://rgn.netlify.app` (or your custom domain once it's connected). Steam login only works when this matches exactly.
   - Optional: the Discord webhooks, push keys, and `CRON_SECRET`
4. **Deploy.** The build creates or updates the database tables (`prisma db push`), so the first deploy sets everything up.
5. Sign in with Steam, then load the starter content from your own computer: `DATABASE_URL="..." node prisma/seed.mjs`.

Op reminders run automatically on Netlify: `netlify/functions/op-reminders.mts` is a scheduled function that runs every 5 minutes once `CRON_SECRET` is set. No Coolify task is needed.

If you change `SITE_URL` or `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, trigger a new deploy so the change takes effect.

## Deploy on Coolify

1. Push this folder to a GitHub repo (e.g. `LDVDanari/rgn-website`).
2. In Coolify: **New Resource → Application → your repo**, Build Pack **Dockerfile**, port **3000**.
3. Add the environment variables from `.env.example`. Set `SITE_URL` to the real domain, e.g. `https://rancorgaming.net`.
4. Create the `rgn_website` database on your MySQL host and put the URL in `DATABASE_URL`.
5. Deploy. The container runs `prisma db push` on boot, so tables are created and updated automatically.
6. Optional seed: open the container's terminal in Coolify and run `node prisma/seed.mjs`.
7. Log in with Steam. If your SteamID is in `ADMIN_STEAM_IDS`, an **Admin** button appears.

## Discord

Create a webhook in each channel (Channel → Edit → Integrations → Webhooks) and paste the URLs:

- `DISCORD_ANNOUNCEMENTS_WEBHOOK` for news posts
- `DISCORD_EVENTS_WEBHOOK` for ops/events, with times that show in each viewer's local timezone and an RSVP link
- `DISCORD_APPLICATIONS_WEBHOOK` for a staff channel that's pinged on new applications
- `DISCORD_PING_ROLE_ID` (optional) is a role the "Ping role" checkbox mentions

For the bot and the loading screen, there are read-only JSON feeds:

- `GET /api/public/events?limit=10`
- `GET /api/public/announcements?limit=5`

## Features at a glance

- **Command deck** (`/deck`): each signed-in trooper's personal homepage
- **Holocron archive** (`/archive`): rules, SOPs, ranks, guides and lore; staff edit under Command → Holocron Archive
- **HoloNet search**: Ctrl/Cmd+K anywhere
- **Forums**: rich editor, reactions, quoting, @mentions, plus a live chatbox on the homepage
- **Medals**: Command → Medals to create medals and award them; they show on ID cards and service records (`/trooper/[id]`)
- **Op debriefs**: Command → Op Debriefs after an op for the after-action report, screenshots and attendance
- **Notifications**: comms icon in the navbar; optional browser push alerts

### Op reminders and push alerts

1. Generate push keys once with `npx web-push generate-vapid-keys` and set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`. Rebuild after setting the public key.
2. Set `CRON_SECRET`, then add a Coolify **Scheduled Task** that runs every 5 minutes:
   `curl -fsS "https://your-domain/api/cron/reminders?key=YOUR_CRON_SECRET"`
3. Players who RSVP'd Going get a reminder 30 minutes before the op, in the comms dropdown and as a browser alert if they turned alerts on.

## Sound effects

The terminal login plays synthesized beeps by default. To use your own audio:

1. Put the files in `public/sounds/` (mp3, ogg or wav; keep them short and small).
2. Map them in `SOUND_FILES` at the top of `src/lib/sfx.ts`:
   ```ts
   export const SOUND_FILES = {
     start: '/sounds/terminal-on.mp3',
     key: '/sounds/key.wav',
     granted: '/sounds/access-granted.mp3',
     powerDown: '/sounds/power-down.ogg',
   };
   ```
3. Any effect without a file keeps using the synth. Effects: `start`, `key` (each typed character), `line`, `ok`, `granted`, `powerDown`, `click`.

Only use audio you have the rights to (your own recordings, CC0 or properly licensed packs). Sounds ripped from games are copyrighted.

## Layout

```
src/
  config/site.ts        branding + module on/off switches + nav
  app/                  pages (public, /admin, /api)
  actions/              server actions (all writes, with role checks)
  lib/                  db, session (Steam + signed cookie), steam, discord, modules
  components/           Navbar, Markdown, LocalTime, etc.
prisma/schema.prisma    database models
prisma/seed.mjs         starter content
```

### Adding a new module later

1. Add a key to `modules` and a `nav` entry in `src/config/site.ts`.
2. Add models to `prisma/schema.prisma`.
3. Create `src/app/<module>/page.tsx` and call `requireModule('<module>')` at the top.
4. Put writes in `src/actions/<module>.ts` behind `requireUser('STAFF')` or the role you need.
5. Add an admin link in `src/app/admin/layout.tsx`.
