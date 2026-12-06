-- Fika Break: initial schema
-- Times are stored as timestamptz; weekday/time-of-day values are America/Toronto local.
-- Weekdays use ISO numbering: 1 = Monday ... 7 = Sunday.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.member_role as enum ('member', 'admin');
create type public.member_status as enum ('active', 'paused', 'left');
create type public.status_actor as enum ('self', 'admin', 'system');
create type public.season_status as enum ('draft', 'enrolling', 'matching', 'active', 'completed');
create type public.enrollment_status as enum ('enrolled', 'waitlisted', 'withdrawn');
create type public.table_status as enum ('active', 'merged', 'closed');
create type public.meetup_status as enum ('scheduled', 'held', 'cancelled');
create type public.rsvp_answer as enum ('yes', 'no');
create type public.roster_change_kind as enum ('seat_from_waitlist', 'remove_member', 'merge_tables');
create type public.roster_change_status as enum ('pending', 'applied', 'cancelled');
create type public.check_in_response as enum ('stay', 'leave');
create type public.check_in_outcome as enum ('kept', 'left', 'paused');
create type public.report_reason as enum ('selling', 'conduct', 'other');
create type public.report_status as enum ('open', 'resolved');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Members
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  first_name text check (char_length(first_name) between 1 and 60),
  last_name text check (char_length(last_name) between 1 and 60),
  company text check (char_length(company) <= 120),
  job_function text check (char_length(job_function) <= 60),
  neighbourhood text check (char_length(neighbourhood) <= 60),
  interests text[] check (interests is null or cardinality(interests) between 3 and 5),
  bio text check (char_length(bio) <= 280),
  role public.member_role not null default 'member',
  status public.member_status not null default 'active',
  agreed_rules_at timestamptz,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.profiles.company is 'Admins only. Never shown to tablemates.';
comment on column public.profiles.neighbourhood is 'Where the member lives (conversation starter).';

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Every new auth user gets a profile row; onboarding fills it in.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create table public.time_slots (
  id smallint generated always as identity primary key,
  weekday smallint not null check (weekday between 1 and 7),
  start_time time not null,
  duration_minutes smallint not null default 20 check (duration_minutes between 10 and 120),
  is_pilot_default boolean not null default false,
  active boolean not null default true,
  unique (weekday, start_time)
);

insert into public.time_slots (weekday, start_time, is_pilot_default)
select d, t::time, (d = 3 and t = '15:00')
from generate_series(1, 5) as d
cross join (values ('10:00'), ('15:00')) as times (t);

create table public.profile_availability (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  slot_id smallint not null references public.time_slots (id) on delete cascade,
  primary key (profile_id, slot_id)
);

create table public.membership_events (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  from_status public.member_status,
  to_status public.member_status not null,
  reason text,
  actor public.status_actor not null,
  actor_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint reason_required_when_leaving
    check (to_status = 'active' or char_length(coalesce(reason, '')) > 0)
);
create index membership_events_profile_idx on public.membership_events (profile_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Cafés, seasons, enrollment
-- ---------------------------------------------------------------------------
create table public.cafes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  lat numeric(9, 6),
  lng numeric(9, 6),
  max_tables smallint not null default 2 check (max_tables > 0),
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_on date not null,
  weeks smallint not null check (weeks between 4 and 6),
  default_weekday smallint not null default 3 check (default_weekday between 1 and 7),
  default_start_time time not null default '15:00',
  default_duration_minutes smallint not null default 20,
  enrollment_closes_at timestamptz,
  status public.season_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.enrollments (
  season_id uuid not null references public.seasons (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  status public.enrollment_status not null default 'enrolled',
  preferred_cafe_ids uuid[] not null default '{}',
  willing_to_captain boolean not null default false,
  waitlisted_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (season_id, profile_id)
);
create index enrollments_waitlist_idx on public.enrollments (season_id, waitlisted_at)
  where status = 'waitlisted';

-- ---------------------------------------------------------------------------
-- Tables (groups), seats, meetups
-- ---------------------------------------------------------------------------
create table public.tables (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  cafe_id uuid not null references public.cafes (id),
  label text not null,
  captain_id uuid references public.profiles (id) on delete set null,
  -- Stored per table on purpose: never hard-code the meeting time.
  weekday smallint not null check (weekday between 1 and 7),
  start_time time not null,
  duration_minutes smallint not null default 20,
  status public.table_status not null default 'active',
  merged_into uuid references public.tables (id),
  created_at timestamptz not null default now(),
  constraint merged_has_target check ((status = 'merged') = (merged_into is not null))
);
create index tables_season_idx on public.tables (season_id);

create table public.table_members (
  id uuid primary key default gen_random_uuid(),
  table_id uuid not null references public.tables (id) on delete cascade,
  season_id uuid not null references public.seasons (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  joined_on date not null default current_date,
  left_on date,
  left_reason text,
  constraint left_needs_reason check (left_on is null or char_length(coalesce(left_reason, '')) > 0),
  constraint left_after_joined check (left_on is null or left_on >= joined_on)
);
-- One active seat per person per season. Past seats stay for the no-repeat rule.
create unique index table_members_one_active_seat
  on public.table_members (season_id, profile_id) where left_on is null;
create index table_members_table_idx on public.table_members (table_id) where left_on is null;
create index table_members_profile_idx on public.table_members (profile_id);

-- Every pair that has ever shared a table (a < b). The matcher must avoid these.
create view public.past_tablemates
with (security_invoker = true) as
select distinct
  least(a.profile_id, b.profile_id) as profile_a,
  greatest(a.profile_id, b.profile_id) as profile_b
from public.table_members a
join public.table_members b
  on a.table_id = b.table_id and a.profile_id <> b.profile_id;

create table public.roster_changes (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  kind public.roster_change_kind not null,
  profile_id uuid references public.profiles (id) on delete cascade,
  from_table_id uuid references public.tables (id) on delete cascade,
  to_table_id uuid references public.tables (id) on delete cascade,
  reason text not null,
  -- Date of the next Fika. Changes never apply in the week they were requested.
  effective_on date not null,
  status public.roster_change_status not null default 'pending',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  applied_at timestamptz,
  constraint not_same_week check (effective_on > (created_at at time zone 'America/Toronto')::date),
  constraint kind_shape check (
    (kind = 'seat_from_waitlist' and profile_id is not null and to_table_id is not null)
    or (kind = 'remove_member' and profile_id is not null and from_table_id is not null)
    or (kind = 'merge_tables' and from_table_id is not null and to_table_id is not null
        and from_table_id <> to_table_id)
  )
);
create index roster_changes_due_idx on public.roster_changes (effective_on) where status = 'pending';

create table public.meetups (
  id uuid primary key default gen_random_uuid(),
  table_id uuid not null references public.tables (id) on delete cascade,
  week_number smallint not null check (week_number between 1 and 6),
  starts_at timestamptz not null,
  status public.meetup_status not null default 'scheduled',
  captain_note text check (char_length(captain_note) <= 1000),
  unique (table_id, week_number)
);
create index meetups_starts_at_idx on public.meetups (starts_at);

create table public.attendance (
  meetup_id uuid not null references public.meetups (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  rsvp public.rsvp_answer,
  rsvp_at timestamptz,
  attended boolean,
  marked_by uuid references public.profiles (id) on delete set null,
  primary key (meetup_id, profile_id)
);
create index attendance_profile_idx on public.attendance (profile_id);

-- ---------------------------------------------------------------------------
-- No-show check-ins and reports
-- ---------------------------------------------------------------------------
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  reason text not null default 'Missed 2 Fikas in a row',
  sent_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 days',
  responded_at timestamptz,
  response public.check_in_response,
  outcome public.check_in_outcome,
  resolved_at timestamptz
);
create unique index check_ins_one_open on public.check_ins (profile_id) where resolved_at is null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid references public.profiles (id) on delete set null,
  meetup_id uuid references public.meetups (id) on delete set null,
  reason public.report_reason not null,
  details text not null check (char_length(details) between 1 and 2000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Helper functions used by policies and the app
-- ---------------------------------------------------------------------------

-- Tables the current user sits at right now.
create or replace function public.my_active_table_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select tm.table_id
  from public.table_members tm
  join public.tables t on t.id = tm.table_id
  where tm.profile_id = auth.uid() and tm.left_on is null and t.status = 'active';
$$;

create or replace function public.is_captain_of(p_table_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.tables where id = p_table_id and captain_id = auth.uid());
$$;

-- Current tablemates, with the privacy rule applied: first name + last initial only.
create or replace function public.get_tablemates()
returns table (
  table_id uuid,
  profile_id uuid,
  display_name text,
  job_function text,
  neighbourhood text,
  interests text[],
  bio text,
  is_captain boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    tm.table_id,
    p.id,
    p.first_name || coalesce(' ' || left(p.last_name, 1) || '.', ''),
    p.job_function,
    p.neighbourhood,
    p.interests,
    p.bio,
    t.captain_id = p.id
  from public.table_members tm
  join public.tables t on t.id = tm.table_id
  join public.profiles p on p.id = tm.profile_id
  where tm.left_on is null
    and tm.table_id in (select public.my_active_table_ids())
  order by p.first_name;
$$;

-- Status changes always go through here so a reason is logged.
-- Members may pause or leave themselves; only admins can reactivate or change others.
create or replace function public.change_member_status(
  p_profile_id uuid,
  p_status public.member_status,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.member_status;
  v_admin boolean := public.is_admin();
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  if not v_admin and (p_profile_id <> auth.uid() or p_status = 'active') then
    raise exception 'only admins can do that';
  end if;

  select status into v_old from public.profiles where id = p_profile_id for update;
  if not found then
    raise exception 'member not found';
  end if;
  if v_old = p_status then
    return;
  end if;

  update public.profiles set status = p_status where id = p_profile_id;
  insert into public.membership_events (profile_id, from_status, to_status, reason, actor, actor_id)
  values (
    p_profile_id, v_old, p_status, nullif(trim(p_reason), ''),
    case when p_profile_id = auth.uid() and not v_admin then 'self' else 'admin' end::public.status_actor,
    auth.uid()
  );
end;
$$;

-- Captains (and admins) mark who showed up.
create or replace function public.mark_attendance(p_meetup_id uuid, p_profile_id uuid, p_attended boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table_id uuid;
begin
  select table_id into v_table_id from public.meetups where id = p_meetup_id;
  if v_table_id is null then
    raise exception 'meetup not found';
  end if;
  if not (public.is_admin() or public.is_captain_of(v_table_id)) then
    raise exception 'only the table captain can mark attendance';
  end if;

  insert into public.attendance (meetup_id, profile_id, attended, marked_by)
  values (p_meetup_id, p_profile_id, p_attended, auth.uid())
  on conflict (meetup_id, profile_id)
  do update set attended = excluded.attended, marked_by = excluded.marked_by;
end;
$$;

revoke execute on function public.change_member_status(uuid, public.member_status, text) from public, anon;
revoke execute on function public.mark_attendance(uuid, uuid, boolean) from public, anon;
revoke execute on function public.get_tablemates() from public, anon;
revoke execute on function public.my_active_table_ids() from public, anon;
revoke execute on function public.is_captain_of(uuid) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.time_slots enable row level security;
alter table public.profile_availability enable row level security;
alter table public.membership_events enable row level security;
alter table public.cafes enable row level security;
alter table public.seasons enable row level security;
alter table public.enrollments enable row level security;
alter table public.tables enable row level security;
alter table public.table_members enable row level security;
alter table public.roster_changes enable row level security;
alter table public.meetups enable row level security;
alter table public.attendance enable row level security;
alter table public.check_ins enable row level security;
alter table public.reports enable row level security;

-- Nothing is readable without signing in.
revoke all on all tables in schema public from anon;

-- profiles: own row; admins see all. Members can only edit their own descriptive fields.
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke insert, update, delete on public.profiles from authenticated;
grant update (first_name, last_name, company, job_function, neighbourhood, interests, bio,
              agreed_rules_at, onboarded_at)
  on public.profiles to authenticated;

-- time_slots: reference data.
create policy "time_slots: read" on public.time_slots
  for select to authenticated using (true);
revoke insert, update, delete on public.time_slots from authenticated;

-- availability: own rows.
create policy "availability: read own" on public.profile_availability
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy "availability: add own" on public.profile_availability
  for insert to authenticated with check (profile_id = auth.uid());
create policy "availability: remove own" on public.profile_availability
  for delete to authenticated using (profile_id = auth.uid());

-- membership_events: own history; writes only via change_member_status().
create policy "membership_events: read own" on public.membership_events
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.membership_events from authenticated;

-- cafes & seasons: readable by members; managed by admins.
create policy "cafes: read" on public.cafes
  for select to authenticated using (active or public.is_admin());
create policy "cafes: admin write" on public.cafes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "seasons: read" on public.seasons
  for select to authenticated using (status <> 'draft' or public.is_admin());
create policy "seasons: admin write" on public.seasons
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- enrollments: members enrol themselves and edit their preferences; admins manage status.
create policy "enrollments: read own" on public.enrollments
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy "enrollments: enrol self" on public.enrollments
  for insert to authenticated with check (profile_id = auth.uid() or public.is_admin());
create policy "enrollments: update own" on public.enrollments
  for update to authenticated
  using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.enrollments from authenticated;
grant insert (season_id, profile_id, preferred_cafe_ids, willing_to_captain) on public.enrollments to authenticated;
grant update (preferred_cafe_ids, willing_to_captain) on public.enrollments to authenticated;

-- tables: members see their own table; only admins change day/time or anything else.
create policy "tables: read own" on public.tables
  for select to authenticated
  using (id in (select public.my_active_table_ids()) or public.is_admin());
create policy "tables: admin write" on public.tables
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- table_members: own seats (tablemates come from get_tablemates()); admins manage.
create policy "table_members: read own" on public.table_members
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy "table_members: admin write" on public.table_members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- roster_changes & check_ins: admins (and the service-role weekly job) only.
create policy "roster_changes: admin" on public.roster_changes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "check_ins: admin read" on public.check_ins
  for select to authenticated using (public.is_admin());
revoke insert, update, delete on public.check_ins from authenticated;

-- meetups: members see their table's meetups; captains may edit the note.
create policy "meetups: read own table" on public.meetups
  for select to authenticated
  using (table_id in (select public.my_active_table_ids()) or public.is_admin());
create policy "meetups: captain note" on public.meetups
  for update to authenticated
  using (public.is_captain_of(table_id) or public.is_admin())
  with check (public.is_captain_of(table_id) or public.is_admin());
create policy "meetups: admin write" on public.meetups
  for insert to authenticated with check (public.is_admin());
create policy "meetups: admin delete" on public.meetups
  for delete to authenticated using (public.is_admin());
revoke update on public.meetups from authenticated;
grant update (captain_note) on public.meetups to authenticated;

-- attendance: members RSVP for themselves; captains see their table; marking via mark_attendance().
create policy "attendance: read" on public.attendance
  for select to authenticated
  using (
    profile_id = auth.uid()
    or public.is_admin()
    or public.is_captain_of((select m.table_id from public.meetups m where m.id = meetup_id))
  );
create policy "attendance: rsvp self" on public.attendance
  for insert to authenticated
  with check (
    profile_id = auth.uid()
    and meetup_id in (
      select m.id from public.meetups m where m.table_id in (select public.my_active_table_ids())
    )
  );
create policy "attendance: update own rsvp" on public.attendance
  for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
revoke insert, update, delete on public.attendance from authenticated;
grant insert (meetup_id, profile_id, rsvp, rsvp_at) on public.attendance to authenticated;
grant update (rsvp, rsvp_at) on public.attendance to authenticated;

-- reports: anyone signed in can file one; only admins read or resolve.
create policy "reports: file" on public.reports
  for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports: admin read" on public.reports
  for select to authenticated using (public.is_admin());
create policy "reports: admin update" on public.reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
revoke insert, update, delete on public.reports from authenticated;
grant insert (reporter_id, subject_id, meetup_id, reason, details) on public.reports to authenticated;
grant update (status, resolved_at) on public.reports to authenticated;
