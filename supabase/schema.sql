-- Puzzle to Path database schema.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.
-- Every table is locked with row-level security: a signed-in person can only
-- read and change their own rows, and signed-out visitors can't touch anything.

-- Waitlist tracker
create table if not exists public.waitlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  provider text not null check (char_length(provider) between 1 and 200),
  type text not null default 'Other' check (char_length(type) <= 60),
  added_on date not null default current_date,
  follow_up date,
  status text not null default 'Waiting' check (status in ('Waiting', 'Scheduled', 'Started', 'No longer needed')),
  created_at timestamptz not null default now()
);
create index if not exists waitlists_user_idx on public.waitlists (user_id);

-- Saved community events (event_id is the event file's id, e.g. "az/sample-tucson-swim")
create table if not exists public.saved_events (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  event_id text not null check (char_length(event_id) <= 200),
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

-- Saved letter drafts: one draft per template per person
create table if not exists public.letter_drafts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  template text not null check (template in ('iep', 'ins', 'ddd')),
  fields jsonb not null default '{}'::jsonb check (pg_column_size(fields) < 20000),
  updated_at timestamptz not null default now(),
  primary key (user_id, template)
);

alter table public.waitlists enable row level security;
alter table public.saved_events enable row level security;
alter table public.letter_drafts enable row level security;

-- Signed-out visitors get no access at all.
revoke all on public.waitlists, public.saved_events, public.letter_drafts from anon;
grant select, insert, update, delete on public.waitlists, public.saved_events, public.letter_drafts to authenticated;

drop policy if exists "own waitlists" on public.waitlists;
create policy "own waitlists" on public.waitlists for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own saved events" on public.saved_events;
create policy "own saved events" on public.saved_events for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own letter drafts" on public.letter_drafts;
create policy "own letter drafts" on public.letter_drafts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Limit how many waitlist rows one account can create (stops scripted abuse).
create or replace function public.limit_waitlists() returns trigger
language plpgsql security invoker set search_path = public as $$
begin
  if (select count(*) from public.waitlists where user_id = new.user_id) >= 200 then
    raise exception 'Waitlist limit reached';
  end if;
  return new;
end $$;
drop trigger if exists limit_waitlists on public.waitlists;
create trigger limit_waitlists before insert on public.waitlists
  for each row execute function public.limit_waitlists();
-- Only the trigger should call this function, never the API.
revoke execute on function public.limit_waitlists() from public, anon, authenticated;
