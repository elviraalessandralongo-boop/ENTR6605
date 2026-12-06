#!/usr/bin/env node
// Fika Break test data.
//
//   npm run seed                      create/refresh 40 fake members, 2 cafés, 1 season
//   npm run seed -- reset             delete everything this script created
//   npm run seed -- link <email>      print a sign-in link for any user (no email sent)
//   npm run seed -- admin <email>     make an existing user an admin
//
// Add --remote to run against a non-local Supabase project.
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (read from .env.local).

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const args = process.argv.slice(2).filter((a) => a !== "--remote");
const allowRemote = process.argv.includes("--remote");

if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}
const isLocal = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(url);
if (!isLocal && !allowRemote) {
  console.error(`Refusing to touch ${url} without --remote. This creates fake members.`);
  process.exit(1);
}

const supabase = createClient(url, secret, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const SEED_DOMAIN = "example.com";
const SEED_PREFIX = "member";
const SEASON_NAME = "Winter Pilot (test)";

// --- deterministic randomness so every run produces the same people -------
let state = 6605;
function rand() {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (list) => list[Math.floor(rand() * list.length)];
function sample(list, n) {
  const copy = [...list];
  const out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
}

// --- fake people (fictional names and companies) ---------------------------
const PEOPLE = [
  ["Amara", "Okafor"], ["Liam", "Tremblay"], ["Priya", "Raman"], ["Mateo", "Silva"],
  ["Sofia", "Lindqvist"], ["Wei", "Zhang"], ["Hannah", "Goldberg"], ["Kwame", "Mensah"],
  ["Isabelle", "Gagnon"], ["Arjun", "Mehta"], ["Noor", "Haddad"], ["Daniel", "Kowalski"],
  ["Mei", "Tanaka"], ["Owen", "MacDonald"], ["Fatima", "Siddiqui"], ["Lucas", "Ferreira"],
  ["Chloe", "Nguyen"], ["Ethan", "Roy"], ["Yasmin", "Abdi"], ["Gabriel", "Rossi"],
  ["Aisha", "Bello"], ["Noah", "Andersson"], ["Leila", "Karimi"], ["Samuel", "Osei"],
  ["Zoe", "Papadopoulos"], ["Ryan", "Chen"], ["Maya", "Patel"], ["Julien", "Bouchard"],
  ["Grace", "Kim"], ["Tomás", "Herrera"], ["Ingrid", "Nilsson"], ["Marcus", "Campbell"],
  ["Elena", "Popescu"], ["Jamal", "Wright"], ["Anika", "Sharma"], ["Felix", "Wagner"],
  ["Rosa", "Morales"], ["Kenji", "Watanabe"], ["Olivia", "Brennan"], ["Tariq", "Hussain"],
];

const COMPANIES = [
  "Harbourline Capital", "Maple & Finch LLP", "Northgate Insurance", "Lakeshore Analytics",
  "Adelaide Street Partners", "Bayfront Consulting", "Cedarway Bank", "Front Street Media",
  "Union Square Health", "Wellington Software", "Queensway Realty", "Ontario Mutual Trust",
];

const JOB_FUNCTIONS = [
  "Accounting & audit", "Consulting", "Data & analytics", "Design", "Engineering & IT",
  "Finance & banking", "HR & people", "Insurance & risk", "Legal & compliance",
  "Marketing & comms", "Operations", "Product", "Real estate", "Sales & business development",
];

const NEIGHBOURHOODS = [
  "The Annex", "CityPlace", "Corktown", "The Danforth", "Downtown core", "High Park",
  "The Junction", "King West", "Leslieville", "Liberty Village", "Little Italy",
  "Midtown (Yonge & Eglinton)", "North York", "Riverdale", "Roncesvalles", "St. Lawrence",
  "Trinity Bellwoods", "Outside Toronto (GTA)",
];

const INTERESTS = [
  "Baking", "Board games", "Books", "Climbing", "Coffee", "Cooking", "Cycling", "Design",
  "Dogs", "Film", "Gardening", "Hiking", "History", "Languages", "Live music", "Parenting",
  "Photography", "Podcasts", "Running", "Science", "Tech", "Theatre", "Toronto sports",
  "Travel", "Volunteering", "Wine", "Yoga",
];

// Member index (0-based) -> special status for testing.
const SPECIAL_STATUS = {
  37: { status: "paused", reason: "No reply to still-in check after 2 missed Fikas" },
  38: { status: "left", reason: "Changed jobs, now working in Mississauga" },
  39: { status: "left", reason: "Schedule no longer allows a weekday break" },
};
const WAITLISTED = new Set([34, 35, 36]);

const CAFES = [
  {
    name: "Kanel Coffee Bar (placeholder)",
    address: "King St W & Bay St, Toronto",
    lat: 43.6487,
    lng: -79.3806,
    max_tables: 4,
    notes: "Test data. Ask for the long table at the back.",
  },
  {
    name: "Lingon Café (placeholder)",
    address: "Adelaide St W & York St, Toronto",
    lat: 43.6494,
    lng: -79.3839,
    max_tables: 3,
    notes: "Test data. Window counter seats five.",
  },
];

// --- helpers ---------------------------------------------------------------
async function allUsers() {
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 1000) return users;
  }
}

const seedEmail = (i) => `${SEED_PREFIX}${String(i + 1).padStart(2, "0")}@${SEED_DOMAIN}`;
const isSeedEmail = (email) =>
  new RegExp(`^${SEED_PREFIX}\\d{2}@${SEED_DOMAIN.replace(".", "\\.")}$`).test(email ?? "");

function must(result, what) {
  if (result.error) {
    console.error(`Failed to ${what}:`, result.error.message);
    process.exit(1);
  }
  return result.data;
}

/** The first Wednesday at least two weeks from today, as YYYY-MM-DD. */
function nextSeasonStart() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  while (d.getDay() !== 3) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

// --- commands --------------------------------------------------------------
async function seed() {
  const existing = new Map((await allUsers()).map((u) => [u.email, u.id]));
  const slots = must(await supabase.from("time_slots").select("id, weekday, start_time, is_pilot_default"), "load time slots");
  const pilotSlot = slots.find((s) => s.is_pilot_default);
  const otherSlots = slots.filter((s) => !s.is_pilot_default);

  // Cafés
  for (const cafe of CAFES) {
    const found = must(await supabase.from("cafes").select("id").eq("name", cafe.name).maybeSingle(), "look up café");
    if (!found) must(await supabase.from("cafes").insert(cafe), "create café");
  }

  // Season
  let season = must(await supabase.from("seasons").select("id").eq("name", SEASON_NAME).maybeSingle(), "look up season");
  if (!season) {
    season = must(
      await supabase
        .from("seasons")
        .insert({ name: SEASON_NAME, starts_on: nextSeasonStart(), weeks: 6, status: "enrolling" })
        .select("id")
        .single(),
      "create season",
    );
  }

  let created = 0;
  for (let i = 0; i < PEOPLE.length; i++) {
    const [first, last] = PEOPLE[i];
    const email = seedEmail(i);
    let id = existing.get(email);
    if (!id) {
      const data = must(
        await supabase.auth.admin.createUser({ email, email_confirm: true, user_metadata: { seed: true } }),
        `create ${email}`,
      );
      id = data.user.id;
      created++;
    }

    const special = SPECIAL_STATUS[i];
    const onboarded = new Date(Date.now() - (40 - i) * 86_400_000).toISOString();

    must(
      await supabase
        .from("profiles")
        .update({
          first_name: first,
          last_name: last,
          company: pick(COMPANIES),
          job_function: pick(JOB_FUNCTIONS),
          neighbourhood: pick(NEIGHBOURHOODS),
          interests: sample(INTERESTS, 3 + Math.floor(rand() * 3)),
          status: special?.status ?? "active",
          agreed_rules_at: onboarded,
          onboarded_at: onboarded,
        })
        .eq("id", id),
      `update profile for ${email}`,
    );

    // Most people can do the pilot slot; everyone picks a few others too.
    const slotIds = sample(otherSlots, 1 + Math.floor(rand() * 4)).map((s) => s.id);
    if (rand() < 0.9 && pilotSlot) slotIds.push(pilotSlot.id);
    must(await supabase.from("profile_availability").delete().eq("profile_id", id), "clear availability");
    must(
      await supabase.from("profile_availability").insert(slotIds.map((slot_id) => ({ profile_id: id, slot_id }))),
      "save availability",
    );

    // Status history with reasons.
    must(await supabase.from("membership_events").delete().eq("profile_id", id), "clear events");
    if (special) {
      must(
        await supabase.from("membership_events").insert({
          profile_id: id,
          from_status: "active",
          to_status: special.status,
          reason: special.reason,
          actor: special.status === "paused" ? "system" : "self",
          actor_id: special.status === "paused" ? null : id,
        }),
        "log status change",
      );
    }

    // Enrol active members in the test season; a few go on the waitlist.
    if (!special) {
      const waitlisted = WAITLISTED.has(i);
      must(
        await supabase.from("enrollments").upsert(
          {
            season_id: season.id,
            profile_id: id,
            status: waitlisted ? "waitlisted" : "enrolled",
            waitlisted_at: waitlisted ? new Date(Date.now() - (40 - i) * 3_600_000).toISOString() : null,
            willing_to_captain: rand() < 0.25,
          },
          { onConflict: "season_id,profile_id" },
        ),
        "enrol member",
      );
    }
  }

  console.log(
    `Seeded ${PEOPLE.length} members (${created} new): 37 active (34 enrolled, 3 waitlisted), 1 paused, 2 left.`,
  );
  console.log(`Cafés: ${CAFES.map((c) => c.name).join(", ")}. Season: ${SEASON_NAME}.`);
  console.log(`Try: npm run seed -- link ${seedEmail(0)}`);
}

async function reset() {
  const users = (await allUsers()).filter((u) => isSeedEmail(u.email));
  for (const u of users) must(await supabase.auth.admin.deleteUser(u.id), `delete ${u.email}`);
  must(await supabase.from("seasons").delete().eq("name", SEASON_NAME), "delete season");
  must(await supabase.from("cafes").delete().in("name", CAFES.map((c) => c.name)), "delete cafés");
  console.log(`Removed ${users.length} seeded members, the test season and placeholder cafés.`);
}

async function link(email) {
  if (!email) throw new Error("Usage: npm run seed -- link <email>");
  const data = must(await supabase.auth.admin.generateLink({ type: "magiclink", email }), "generate link");
  console.log(`${siteUrl}/auth/confirm?token_hash=${data.properties.hashed_token}&type=magiclink`);
}

async function makeAdmin(email) {
  if (!email) throw new Error("Usage: npm run seed -- admin <email>");
  const data = must(
    await supabase.from("profiles").update({ role: "admin" }).eq("email", email.toLowerCase()).select("id"),
    "make admin",
  );
  if (!data.length) {
    console.error(`No user with email ${email}. Sign in once first so the account exists.`);
    process.exit(1);
  }
  console.log(`${email} is now an admin.`);
}

const [command, value] = args;
const commands = { reset, link: () => link(value), admin: () => makeAdmin(value) };
await (commands[command] ?? seed)();
