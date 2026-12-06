# Fika Break — project brief

## What it is
A mobile-friendly website for a Toronto pilot. Busy downtown office workers sign up for a
weekly **20-minute coffee break** (default **Wednesday 3:00 pm**) at a partner café. They're
matched into **tables of ~5 strangers**, keep the same table for a **4–6 week "season"**, then
get reshuffled so **nobody repeats a tablemate**. Each table has a volunteer **table captain**.

**House rules:** just conversation, no selling (no pitching, recruiting, or prospecting).

**Pilot scale:** ~40 members, 1–3 partner cafés around King & Bay.

## Stack: plain static HTML (decided; do not reintroduce a framework)
- **Three files only:** `index.html` (landing page + sign-up form), `style.css`, `script.js`.
- **No frameworks, no build step, no npm, no package.json.** Double-clicking `index.html`
  must open a working page from `file://`. Use relative paths (`style.css`, not `/style.css`).
- **Supabase** via the CDN `<script>` tag
  (`https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js`),
  which exposes `window.supabase.createClient`.
- `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the publishable key) sit at the top of `script.js`.
  They are public by design; security comes from Row Level Security. Never put the
  service-role / secret key in these files.
- Mobile-first CSS in plain `style.css` (CSS variables, one `min-width: 640px` breakpoint).
  Fonts: Fraunces (headings) + Inter (body) from Google Fonts, with system fallbacks.
- Plain JavaScript, no modules or bundling (`type="module"` would break `file://`).
- History: an earlier Next.js + Supabase Auth version was deleted on purpose (it is in git
  history if ever needed). Don't bring it back unless asked.

## Design
- The design and copy come from the user's `fika-break.html`. Keep its look and wording;
  don't restyle or rewrite copy without asking.
- *Status:* that file hasn't reached the repo yet. `index.html` and `style.css` are an interim
  version in the same spirit (cream/oat background, espresso text, clay accent, serif
  headings, rounded cards). Replace them with the user's design when it arrives, keeping the
  form field names below so `script.js` keeps working.

## Database (`supabase-setup.sql`, pasted into Supabase > SQL Editor)
Table `public.members`: `id`, `first_name`, `last_name`, `email`, `company`, `role`,
`interests` (text[]), `can_do_wednesday`, `wants_to_captain`, `created_at`.
- Unique on `lower(email)`. The form treats error code `23505` as "already signed up" and
  shows a friendly message.
- RLS on. One policy: `anon`/`authenticated` may **INSERT only**. No select/update/delete.
  Column grants also stop the public from setting `id` or `created_at`.
- Inserts must **not** chain `.select()`: the public can't read rows back, so it would fail.
- The script is safe to re-run. Schema changes: edit `supabase-setup.sql` so it stays
  re-runnable, and tell the user to run the new part in the dashboard.

## Sign-up form contract (`index.html` ↔ `script.js`)
- `<form id="signup-form">` and a message element `<p id="signup-message" hidden>`.
- Fields by `name`: `first_name`*, `last_name`*, `email`*, `company`, `role`,
  `interests` (checkboxes, several with the same name; max 5, enforced in JS),
  `can_do_wednesday` (checkbox), `wants_to_captain` (checkbox). * = required.
- Optional `#interest-count` shows "n of 5".
- `website` is a hidden spam-trap field: if it's filled in, the script pretends success.
- Message classes: `success`, `info` (already signed up), `error`.

## Product decisions (from earlier planning; apply when these features are built)
1. **Privacy.** Tablemates see first name + last initial only; full names, email and company
   are for admins only.
2. **Dropouts.** Fill empty seats from the waitlist first. If a table drops below 3 with no
   waitlist, merge it with another table at the same café and slot. Changes take effect at
   the next Fika, never the same week.
3. **No-shows.** Track RSVPs and attendance. After 2 consecutive misses, email "still in?".
   No reply in 3 days → paused, seat offered to the waitlist. Never auto-delete; admins can
   reactivate. Log a reason whenever someone leaves.
4. **Schedule.** Pilot is Wednesday 3pm for everyone; store day/time per table so other
   slots can be tested later. Members can't change it; admins can.

These need logins and server logic that a static site doesn't have yet. For now, admins
manage sign-ups in the Supabase dashboard. Ask before adding anything beyond the sign-up form.

## Testing
Open `index.html` directly, or serve the folder (`python3 -m http.server`) and test on a
phone-sized viewport. To test inserts, point `script.js` at a Supabase project that has
`supabase-setup.sql` applied.
