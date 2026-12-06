# Fika Break — project brief

## What it is
A mobile-friendly web app (no native app) for a Toronto pilot. Busy downtown office
workers sign up for a weekly **20-minute coffee break** (default **Wednesday 3:00 pm**)
at a partner café. Members are matched into **tables of ~5 strangers**, keep the same
table for a **4–6 week "season"**, then get reshuffled so **nobody repeats a tablemate**.
Each table has a volunteer **table captain**.

**House rules:** just conversation, no selling (no pitching, recruiting, or prospecting).

**Pilot scale:** ~40 members, 1–3 partner cafés around King & Bay.

## Stack
- Next.js 16 (App Router, Cache Components on) + TypeScript + Tailwind CSS v4
- Supabase: Auth (email magic link) + Postgres, Row Level Security on every table
- Deployed on Vercel
- Time zone: all scheduling in `America/Toronto`; store times as `timestamptz`

### Next.js 16 notes (read `node_modules/next/dist/docs/` before using an API)
- Middleware is now **`src/proxy.ts`** (`export async function proxy`). It refreshes the
  Supabase session cookie and does *optimistic* redirects only; real checks live in pages
  and server actions.
- With Cache Components, anything that reads cookies (i.e. the Supabase user) must render
  inside a `<Suspense>` boundary. Pattern: static page shell + `<Suspense>` around an async
  component that calls `getUser()` / `getProfile()`.
- Server actions must re-check the user themselves; never trust the client.

## Product decisions (agreed)
1. **Privacy.** Tablemates see **first name + last initial** only. Full names, email and
   company are visible to admins only. Tablemates also see job function, neighbourhood
   and interests.
2. **Dropouts.** Fill empty seats from the **waitlist first**. If a table drops **below 3**
   and there is no waitlist, **merge** it with another table at the **same café and slot**.
   All roster changes are applied **weekly, effective at the next Fika, never the same week**.
3. **No-shows.** Track RSVPs and attendance. After **2 consecutive misses**, email
   "still in?". **No reply in 3 days → status `paused`**, seat offered to the waitlist.
   **Never auto-delete**; admins can reactivate. **Log a reason** whenever someone leaves
   or is paused.
4. **Schedule.** Pilot is **Wednesday 3pm for everyone**, but day/time is **stored per
   table**, never hard-coded, so other slots can be tested later. Members can't change
   it; admins can. Onboarding still asks which weekly slots people *could* do.

## Status
- [x] Brief, data model, page list
- [x] Next.js scaffold, Tailwind theme, Supabase clients, `proxy.ts`
- [x] Database migration (full schema + RLS) in `supabase/migrations/`
- [x] Magic-link sign-up / login, `/auth/confirm`, sign-out
- [x] Onboarding form (`/onboarding`), placeholder member home (`/home`)
- [x] Seed script (`scripts/seed.mjs`): 40 fake members (37 active incl. 3 waitlisted, 1 paused, 2 left), 2 placeholder cafés, 1 test season
- [ ] Matching, season/table pages, captain tools, admin pages, emails, weekly job

---

## Data model (see `supabase/migrations/` for the source of truth)

| table | purpose |
|---|---|
| `profiles` | One per auth user (auto-created by trigger). Name, email, company, job function, neighbourhood, 3–5 `interests`, role (`member`/`admin`), status (`active`/`paused`/`left`), `agreed_rules_at`, `onboarded_at`. |
| `time_slots` | Weekly slots members can pick (Mon–Fri, 10:00 and 15:00, 20 min). Wed 15:00 is `is_pilot_default`. |
| `profile_availability` | Which slots each member can do. |
| `membership_events` | Audit log of status changes with a **required reason** for `paused`/`left`, plus who made the change (`self`/`admin`/`system`). |
| `cafes` | Partner cafés, address, `max_tables`. |
| `seasons` | Name, `starts_on`, `weeks` (4–6), default weekday/time/duration (copied onto tables), status. |
| `enrollments` | Who's in a season: `enrolled` / `waitlisted` / `withdrawn`, café preference, willing to captain. Waitlist is ordered by `waitlisted_at`. |
| `tables` | One group for one season at one café. **Own `weekday`, `start_time`, `duration_minutes`** (admin-editable). `captain_id`, status (`active`/`merged`/`closed`), `merged_into`. |
| `table_members` | Seat history: `joined_on`, `left_on`, `left_reason`. One active seat per person per season (partial unique index). Rows are never deleted, so history feeds the no-repeat rule. |
| `roster_changes` | Pending weekly changes (`seat_from_waitlist`, `remove_member`, `merge_tables`) with `effective_on` = next Fika; applied by the weekly job. |
| `meetups` | One per table per week (`week_number`, `starts_at`, status, `captain_note`). |
| `attendance` | Per member per meetup: `rsvp` (`yes`/`no`/null) and `attended` (captain marks). |
| `check_ins` | "Still in?" emails: `sent_at`, `expires_at` (+3 days), single-use `token`, `response`, `outcome`. |
| `reports` | Private reports of selling/conduct; admins only. |

**Functions:** `is_admin()`, `get_tablemates()` (first name + last initial only),
`change_member_status(target, new_status, reason)` (members may pause/leave themselves;
only admins reactivate), `mark_attendance(meetup, member, attended)` (captain/admin).
View-like helper `past_tablemates` lists every pair who ever shared a table.

**Access rules (RLS):** members read/update only their own profile (role/status/email
columns are not writable by members), read only their own table/meetups, RSVP for
themselves, insert reports. Admins read everything. Roster changes, check-ins and
status changes go through admin-checked functions or the service role.

### Matching (not built yet)
Admin-triggered server action: tables of 4–6 (target 5), **no repeated pairs** (hard),
**no two people from the same company** (hard; onboarding promises this), only members
whose availability includes the table's slot, ≥1 willing captain per table (soft),
café preference (soft). Randomized greedy +
retries; admin previews, swaps, publishes (creates `tables`, `table_members`, `meetups`).
At 40 members, ~8–9 seasons before no-repeat becomes unsatisfiable.

### Weekly job (not built yet)
Runs once a week after each Fika (Vercel Cron → route handler with service role):
apply due `roster_changes`; detect 2 consecutive misses → create `check_ins` + send email;
expire unanswered check-ins → `change_member_status(..., 'paused', 'No reply to still-in check')`
→ queue `seat_from_waitlist`; tables below 3 with no waitlist → queue `merge_tables`.

---

## Pages

| route | who | status |
|---|---|---|
| `/` | public | built: landing |
| `/rules` | public | built |
| `/login` | public | built: magic-link sign-up / sign-in |
| `/auth/confirm` | public | built: verifies `token_hash` (or PKCE `code`) |
| `/auth/signout` | member | built (POST) |
| `/onboarding` | member | built: name, company, job function, neighbourhood, 3–5 interests, slots, rules |
| `/home` | member | placeholder: profile summary until matching exists |
| `/table`, `/seasons`, `/profile`, `/report` | member | later |
| `/captain` | captain | later |
| `/admin/*` | admin | later |

## Local development
```
npm install
npx supabase start          # needs Docker; prints URL + keys
npx supabase db reset        # applies migrations
cp .env.example .env.local   # fill in values from `supabase start`
npm run seed                 # 40 fake members
npm run dev
```
Magic-link emails land in Mailpit at http://127.0.0.1:54324 locally. Use
`http://localhost:3000` (not 127.0.0.1), matching `site_url` in `supabase/config.jsonc`,
or the session cookie lands on a different host.
If image pulls fail behind a proxy: `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npx supabase start`.
Forms disable their submit button until hydrated (`useHydrated`): with Cache Components the
static shell can't carry server-action results back to a no-JS submit.
`npm run seed -- link member01@example.com` prints a sign-in link for a seeded member.
`npm run seed -- admin you@example.com` makes an existing user an admin.

## Conventions
- Don't build features beyond the agreed plan without asking.
- Mobile-first. Warm, minimal Scandinavian-café look: cream/oat backgrounds, espresso
  text, one clay accent, serif headings (Fraunces), lots of whitespace, rounded cards.
- Never hard-code the meeting day/time; read it from the table (or season default).
- New schema changes go in a new timestamped file in `supabase/migrations/`.
