-- Fika Break: members table for the sign-up form.
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Safe to run more than once.
--
-- Who can do what:
--   * The public website (the "anon" key in script.js) can only INSERT new sign-ups.
--   * Nobody using that key can read, change or delete anyone's data.
--   * You see sign-ups in Supabase > Table Editor > members (the dashboard bypasses these rules).

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(trim(first_name)) between 1 and 60),
  last_name text not null check (char_length(trim(last_name)) between 1 and 60),
  email text not null check (
    char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  company text check (char_length(company) <= 120),
  role text check (char_length(role) <= 120),
  interests text[] not null default '{}' check (cardinality(interests) <= 12),
  can_do_wednesday boolean not null default false,
  wants_to_captain boolean not null default false,
  created_at timestamptz not null default now()
);

-- One sign-up per email address, ignoring upper/lower case.
-- The website shows a friendly message when this rule blocks a duplicate.
create unique index if not exists members_email_unique on public.members (lower(email));

-- Row Level Security: on, with a single policy that allows inserts only.
alter table public.members enable row level security;

drop policy if exists "Public can sign up" on public.members;
create policy "Public can sign up"
  on public.members
  for insert
  to anon, authenticated
  with check (true);

-- Belt and braces: the public roles may insert these columns and nothing else.
-- (id and created_at are always filled in by the database.)
revoke all on public.members from anon, authenticated;
grant insert (first_name, last_name, email, company, role, interests, can_do_wednesday, wants_to_captain)
  on public.members to anon, authenticated;
