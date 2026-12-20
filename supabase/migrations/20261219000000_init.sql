-- Menday — initial database schema
-- Run once in a fresh Supabase project: SQL Editor -> New query -> paste -> Run.
-- It creates tables, triggers, row-level security, storage policies and RPCs.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enum types
-- ---------------------------------------------------------------------------

do $$ begin
  create type public.user_role as enum ('user', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ticket_status as enum (
    'intake', 'diagnosing', 'waiting_part', 'ready', 'collected', 'unrepairable'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ticket_priority as enum ('low', 'medium', 'high');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ticket_category as enum (
    'electronics', 'appliance', 'clothing', 'furniture', 'bicycle', 'toy', 'other'
  );
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  workshop_name text not null default '',
  default_priority public.ticket_priority not null default 'medium',
  role public.user_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_len check (char_length(full_name) <= 80),
  constraint profiles_workshop_name_len check (char_length(workshop_name) <= 80)
);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  item_name text not null,
  owner_name text not null,
  owner_contact text,
  category public.ticket_category not null default 'other',
  issue text not null,
  status public.ticket_status not null default 'intake',
  priority public.ticket_priority not null default 'medium',
  received_on date not null default current_date,
  target_date date,
  diagnosis text,
  resolution_note text,
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tickets_item_name_len check (char_length(trim(item_name)) between 2 and 80),
  constraint tickets_owner_name_len check (char_length(trim(owner_name)) between 2 and 80),
  constraint tickets_owner_contact_len check (owner_contact is null or char_length(owner_contact) <= 120),
  constraint tickets_issue_len check (char_length(trim(issue)) between 10 and 1000),
  constraint tickets_diagnosis_len check (diagnosis is null or char_length(diagnosis) <= 1500),
  constraint tickets_resolution_len check (resolution_note is null or char_length(resolution_note) <= 1500),
  constraint tickets_photo_path_len check (photo_path is null or char_length(photo_path) <= 300),
  constraint tickets_target_after_received check (target_date is null or target_date >= received_on)
);

create index if not exists tickets_user_updated_idx
  on public.tickets (user_id, updated_at desc);
create index if not exists tickets_user_status_idx
  on public.tickets (user_id, status);
create index if not exists tickets_user_target_idx
  on public.tickets (user_id, target_date);

create table if not exists public.repair_notes (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  body text not null,
  minutes_spent integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint repair_notes_body_len check (char_length(trim(body)) between 2 and 1000),
  constraint repair_notes_minutes_range check (minutes_spent is null or minutes_spent between 0 and 600)
);

create index if not exists repair_notes_ticket_created_idx
  on public.repair_notes (ticket_id, created_at desc);
create index if not exists repair_notes_user_created_idx
  on public.repair_notes (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Triggers and helper functions
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists tickets_set_updated_at on public.tickets;
create trigger tickets_set_updated_at
  before update on public.tickets
  for each row execute function public.set_updated_at();

drop trigger if exists repair_notes_set_updated_at on public.repair_notes;
create trigger repair_notes_set_updated_at
  before update on public.repair_notes
  for each row execute function public.set_updated_at();

-- Create a profile row for every new auth user (email magic link or OAuth).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, workshop_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(
      coalesce(
        nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
        nullif(trim(new.raw_user_meta_data ->> 'user_name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Volunteer'
      ),
      80
    ),
    left(coalesce(new.raw_user_meta_data ->> 'workshop_name', ''), 80)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.tickets enable row level security;
alter table public.repair_notes enable row level security;

-- Profiles: everyone reads/updates their own row; admins may read all rows.
drop policy if exists "Profiles are viewable by their owner" on public.profiles;
create policy "Profiles are viewable by their owner"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Tickets: only the owner can read or change a ticket.
drop policy if exists "Users manage their own tickets" on public.tickets;
create policy "Users manage their own tickets"
  on public.tickets for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Repair notes: only the ticket owner can read or change its notes.
drop policy if exists "Users manage notes on their own tickets" on public.repair_notes;
create policy "Users manage notes on their own tickets"
  on public.repair_notes for all
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_id and t.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_id and t.user_id = (select auth.uid())
    )
  );

-- Table privileges. Profiles only allow editing the three preference columns,
-- so a user can never promote themselves to admin or change their email.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name, workshop_name, default_priority) on table public.profiles to authenticated;

revoke all on table public.tickets from anon, authenticated;
grant select, insert, update, delete on table public.tickets to authenticated;

revoke all on table public.repair_notes from anon, authenticated;
grant select, insert, update, delete on table public.repair_notes to authenticated;

-- ---------------------------------------------------------------------------
-- Aggregate stats (tickets themselves stay private)
-- ---------------------------------------------------------------------------

create or replace function public.my_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_tickets', count(*),
    'open_tickets', count(*) filter (where status in ('intake', 'diagnosing', 'waiting_part')),
    'ready_count', count(*) filter (where status = 'ready'),
    'collected_count', count(*) filter (where status = 'collected'),
    'fixed_count', count(*) filter (where status in ('ready', 'collected')),
    'unrepairable_count', count(*) filter (where status = 'unrepairable'),
    'tickets_this_month', count(*) filter (where created_at >= date_trunc('month', now())),
    'total_minutes', coalesce((
      select sum(n.minutes_spent) from public.repair_notes n
      where n.user_id = auth.uid()
    ), 0),
    'minutes_this_month', coalesce((
      select sum(n.minutes_spent) from public.repair_notes n
      where n.user_id = auth.uid() and n.created_at >= date_trunc('month', now())
    ), 0),
    'active_volunteers', 0,
    'by_category', coalesce((
      select jsonb_object_agg(category, cnt)
      from (
        select category::text as category, count(*) as cnt
        from public.tickets
        where user_id = auth.uid()
        group by category
      ) s
    ), '{}'::jsonb),
    'by_status', coalesce((
      select jsonb_object_agg(status, cnt)
      from (
        select status::text as status, count(*) as cnt
        from public.tickets
        where user_id = auth.uid()
        group by status
      ) s
    ), '{}'::jsonb)
  )
  into v_result
  from public.tickets
  where user_id = auth.uid();

  return v_result;
end;
$$;

revoke all on function public.my_dashboard_stats() from public, anon;
grant execute on function public.my_dashboard_stats() to authenticated;

create or replace function public.admin_ticket_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_tickets', count(*),
    'open_tickets', count(*) filter (where status in ('intake', 'diagnosing', 'waiting_part')),
    'ready_count', count(*) filter (where status = 'ready'),
    'collected_count', count(*) filter (where status = 'collected'),
    'fixed_count', count(*) filter (where status in ('ready', 'collected')),
    'unrepairable_count', count(*) filter (where status = 'unrepairable'),
    'tickets_this_month', count(*) filter (where created_at >= date_trunc('month', now())),
    'total_minutes', coalesce((
      select sum(n.minutes_spent) from public.repair_notes n
    ), 0),
    'minutes_this_month', coalesce((
      select sum(n.minutes_spent) from public.repair_notes n
      where n.created_at >= date_trunc('month', now())
    ), 0),
    'active_volunteers', (
      select count(distinct t.user_id) from public.tickets t
    ),
    'by_category', coalesce((
      select jsonb_object_agg(category, cnt)
      from (
        select category::text as category, count(*) as cnt
        from public.tickets
        group by category
      ) s
    ), '{}'::jsonb),
    'by_status', coalesce((
      select jsonb_object_agg(status, cnt)
      from (
        select status::text as status, count(*) as cnt
        from public.tickets
        group by status
      ) s
    ), '{}'::jsonb)
  )
  into v_result
  from public.tickets;

  return v_result;
end;
$$;

revoke all on function public.admin_ticket_stats() from public, anon;
grant execute on function public.admin_ticket_stats() to authenticated;

-- ---------------------------------------------------------------------------
-- Profile backfill for users who signed up before this migration ran
-- ---------------------------------------------------------------------------

insert into public.profiles (id, email, full_name, workshop_name)
select
  u.id,
  coalesce(u.email, ''),
  left(
    coalesce(
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'user_name'), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      'Volunteer'
    ),
    80
  ),
  left(coalesce(u.raw_user_meta_data ->> 'workshop_name', ''), 80)
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Storage: private ticket photo bucket, one folder per user id
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ticket-photos',
  'ticket-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "ticket_photos_select_own" on storage.objects;
create policy "ticket_photos_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'ticket-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "ticket_photos_insert_own" on storage.objects;
create policy "ticket_photos_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'ticket-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "ticket_photos_update_own" on storage.objects;
create policy "ticket_photos_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'ticket-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'ticket-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "ticket_photos_delete_own" on storage.objects;
create policy "ticket_photos_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'ticket-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
