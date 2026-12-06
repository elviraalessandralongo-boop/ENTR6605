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
- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase: Auth (email magic link) + Postgres, with Row Level Security on every table
- Deployed on Vercel
- Time zone: all scheduling in `America/Toronto`; store times as `timestamptz`

## Status
Planning only. Data model and page list below are **proposals**, not yet built.

---

## Proposed data model (Postgres / Supabase)

### `profiles`
One row per member; `id` = `auth.users.id`.
| column | type | notes |
|---|---|---|
| id | uuid PK, FK → auth.users | |
| first_name | text | shown to tablemates |
| last_name | text | shown to tablemates (decide: full or initial) |
| email | text | private; from auth |
| work_area | text, nullable | e.g. "Bay & Adelaide" — no employer required |
| bio | text, nullable | short "ask me about…" line |
| role | enum `member` \| `admin` | captaincy is per table, not a global role |
| status | enum `active` \| `paused` \| `left` | |
| agreed_rules_at | timestamptz | must accept no-selling rule before enrolling |
| created_at | timestamptz | |

### `cafes`
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| name, address | text | |
| lat, lng | numeric, nullable | for a map link |
| max_tables | int | how many tables of 5 the café can host at once |
| notes | text | e.g. "back room, ask for Fika table" |
| active | bool | |

### `seasons`
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| name | text | e.g. "Winter 1" |
| starts_on | date | first meetup week |
| weeks | int | 4–6 |
| default_weekday | int | 3 = Wednesday |
| default_time | time | 15:00 |
| duration_minutes | int | 20 |
| enrollment_closes_at | timestamptz | |
| status | enum `draft` \| `enrolling` \| `matching` \| `active` \| `completed` | |

### `enrollments` — who's in a given season
| column | type | notes |
|---|---|---|
| season_id, profile_id | composite PK | |
| preferred_cafe_ids | uuid[] | optional café preference |
| willing_to_captain | bool | |
| status | enum `enrolled` \| `waitlisted` \| `withdrawn` | |
| created_at | timestamptz | |

### `tables` — a group for one season
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| season_id | FK → seasons | |
| cafe_id | FK → cafes | |
| label | text | e.g. "Table 3" or a fun name |
| captain_id | FK → profiles, nullable | must also be a member of this table |
| weekday, start_time | int, time | defaults copied from season, overridable |

### `table_members`
| column | type | notes |
|---|---|---|
| table_id | FK → tables | |
| profile_id | FK → profiles | |
| season_id | FK → seasons | denormalized so we can enforce one table per person per season |
| | | **unique (season_id, profile_id)** |

### `meetups` — one row per table per week
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| table_id | FK → tables | |
| week_number | int | 1..season.weeks |
| starts_at | timestamptz | |
| status | enum `scheduled` \| `cancelled` \| `held` | |
| captain_note | text, nullable | |

Generated in bulk when a season's matching is published.

### `attendance`
| column | type | notes |
|---|---|---|
| meetup_id, profile_id | composite PK | |
| rsvp | enum `yes` \| `no` \| `unknown` | member sets ahead of time |
| attended | bool, nullable | captain marks after |

### `reports` — rule violations (e.g. selling) and safety concerns
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| reporter_id | FK → profiles | |
| subject_id | FK → profiles, nullable | |
| meetup_id | FK → meetups, nullable | |
| reason | enum `selling` \| `conduct` \| `other` | |
| details | text | |
| status | enum `open` \| `resolved` | admin-only visibility |

### Derived: `past_tablemates` (SQL view)
Every pair `(a, b)` who have ever shared a table, from a self-join on `table_members`
(where `a < b`). The matcher treats these pairs as hard "never again" constraints.

### Matching (server-side, admin-triggered)
- Input: enrolled members for the season, café capacities/preferences, `past_tablemates`.
- Constraints: table size 4–6 (target 5); **no repeated pairs** (hard); at least one
  `willing_to_captain` per table (soft, else admin assigns); respect café preference (soft).
- Approach for pilot scale: randomized greedy + retries in a TypeScript server action;
  admin previews the result, can swap people, then publishes (creates `tables`,
  `table_members`, `meetups`). Store nothing until publish.
- Capacity check: with 40 members at 5 per table, each person meets 4 new people per
  season, so the no-repeat rule stays satisfiable for roughly 8–9 seasons.

### Access rules (RLS outline)
- Members read their own profile; read first name / bio of **current tablemates only**.
- Members read their own table, its café, its meetups; update their own RSVP.
- The table's captain can update `attended` and `captain_note` for their table's meetups.
- Members create reports; only admins read them.
- Admins (`profiles.role = 'admin'`) have full access; matching runs with the service role.

---

## Proposed pages (App Router)

### Public
| route | purpose |
|---|---|
| `/` | Landing: concept, how a season works, house rules, "Join the pilot" |
| `/rules` | House rules (conversation only, no selling, be on time, 20 min) |
| `/login` | Email magic-link sign-in / sign-up |
| `/auth/callback` | Supabase auth redirect handler |

### Member
| route | purpose |
|---|---|
| `/onboarding` | Name, work area, short bio, accept rules, willing to captain? |
| `/home` | This week at a glance: date/time, café + map link, tablemates, RSVP yes/no |
| `/table` | Current table: members, captain, café details, full season schedule |
| `/seasons` | Upcoming season: enroll / withdraw, café preference, captain opt-in |
| `/profile` | Edit profile, pause membership, notification settings |
| `/report` | Report a rule break (selling) or concern, privately to admins |

### Captain (members who captain a table)
| route | purpose |
|---|---|
| `/captain` | Their table's upcoming meetup, RSVPs, mark attendance, leave a note, conversation-starter prompts |

### Admin
| route | purpose |
|---|---|
| `/admin` | Overview: active season, enrollment count, attendance rate, open reports |
| `/admin/members` | List / search members, change status, make admin |
| `/admin/cafes` | Add / edit partner cafés and capacity |
| `/admin/seasons` | Create seasons, open/close enrollment |
| `/admin/seasons/[id]/match` | Run matcher, preview tables, swap members, assign captains, publish |
| `/admin/seasons/[id]` | Published tables, meetups, attendance by week |
| `/admin/reports` | Review and resolve reports |

### Notifications (later)
Email via Supabase Auth or Resend: welcome, "you've been matched" at season start,
weekly reminder Tuesday, season-end "you'll be reshuffled" notice.

---

## Open questions
- Show tablemates' full last name, or first name + initial only?
- Minimum viable table if people drop mid-season (merge tables? backfill from waitlist?).
- No-show policy (e.g. 2 missed meetups without RSVP → paused).
- Do cafés need any login, or does the admin manage them entirely? (Assume admin-only.)
- Allow per-table time changes, or keep everyone on Wednesday 3pm for the pilot?

## Conventions
- Don't build features beyond the agreed plan without asking.
- Keep the UI mobile-first; most use will be on a phone on the way to coffee.
