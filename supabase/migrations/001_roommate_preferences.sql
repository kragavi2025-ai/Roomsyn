-- RoomSync Initial Database Migration
-- File: supabase/migrations/001_roommate_preferences.sql
-- Purpose: Create student_profiles and roommate_preferences tables with RLS,
--          JSONB validation constraints, indexes, and updated_at triggers.

-- Ensure gen_random_uuid() is available
create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Shared updated_at Trigger Function
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. Student Profiles Table
-- ============================================================================
create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  student_id text,
  full_name text not null default '',
  email text not null default '',
  academic_year text not null default '',
  department text not null default '',
  preferred_hall text not null default '',
  room_type text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint student_profiles_student_id_unique unique (student_id),
  constraint student_profiles_student_id_nonempty check (
    student_id is null or char_length(btrim(student_id)) > 0
  ),
  constraint student_profiles_bio_length check (char_length(bio) <= 1000)
);

create index if not exists idx_student_profiles_preferred_hall
  on public.student_profiles (preferred_hall);

drop trigger if exists trg_student_profiles_updated_at on public.student_profiles;
create trigger trg_student_profiles_updated_at
  before update on public.student_profiles
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- 3. Roommate Preferences Table
-- ============================================================================
-- Data separation:
--   - structured_lifestyle_ml: structured questionnaire answers (Sections 1-4)
--     used for ML roommate compatibility scoring (only when record_kind = 'submitted').
--   - accommodation_preferences: hostel block, room type, floor, facilities (Section 5)
--     used for housing allocation, separate from roommate compatibility.
--   - human_review_notes: optional free-text notes (Section 6) for human housing
--     staff review only; NEVER used as ML compatibility input.
create table if not exists public.roommate_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_kind text not null,
  structured_lifestyle_ml jsonb not null default '{}'::jsonb,
  accommodation_preferences jsonb not null default '{}'::jsonb,
  human_review_notes jsonb not null default '{"additional_description": null, "ml_verified": false}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint roommate_preferences_record_kind_check
    check (record_kind in ('draft', 'submitted')),

  -- Allow at most one 'draft' and one 'submitted' record per user
  constraint roommate_preferences_user_kind_unique
    unique (user_id, record_kind),

  -- Ensure all three JSONB fields store JSON objects
  constraint roommate_preferences_structured_ml_is_object
    check (jsonb_typeof(structured_lifestyle_ml) = 'object'),
  constraint roommate_preferences_accommodation_is_object
    check (jsonb_typeof(accommodation_preferences) = 'object'),
  constraint roommate_preferences_human_notes_is_object
    check (jsonb_typeof(human_review_notes) = 'object'),

  -- Enforce additional_description type (null or string) and 1000-char limit
  constraint roommate_preferences_additional_desc_type
    check (
      not (human_review_notes ? 'additional_description')
      or jsonb_typeof(human_review_notes -> 'additional_description') in ('null', 'string')
    ),
  constraint roommate_preferences_additional_desc_length
    check (
      (human_review_notes ->> 'additional_description') is null
      or char_length(human_review_notes ->> 'additional_description') <= 1000
    ),

  -- Enforce ml_verified stays false (human notes are never verified ML data)
  constraint roommate_preferences_ml_verified_must_be_false
    check (
      coalesce(human_review_notes -> 'ml_verified', 'false'::jsonb) = 'false'::jsonb
    )
);

-- Prevent changing record_kind ('draft' <-> 'submitted') on existing rows
create or replace function public.prevent_record_kind_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.record_kind is distinct from old.record_kind then
    raise exception 'Changing record_kind is not allowed';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_record_kind_change
on public.roommate_preferences;

create trigger trg_prevent_record_kind_change
before update on public.roommate_preferences
for each row
execute function public.prevent_record_kind_change();

-- Indexes for user lookup, submitted ML batch queries, and JSONB attribute queries
create index if not exists idx_roommate_preferences_user_id
  on public.roommate_preferences (user_id);

create index if not exists idx_roommate_preferences_submitted_updated_at
  on public.roommate_preferences (updated_at desc)
  where record_kind = 'submitted';

create index if not exists idx_roommate_preferences_structured_ml_gin
  on public.roommate_preferences using gin (structured_lifestyle_ml);

drop trigger if exists trg_roommate_preferences_updated_at on public.roommate_preferences;
create trigger trg_roommate_preferences_updated_at
  before update on public.roommate_preferences
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- 4. ML-Safe Projection View (Excludes Drafts & Human Review Notes)
-- ============================================================================
-- Security invoker ensures RLS from roommate_preferences is enforced for
-- caller roles; backend ML workers should read from this projection only.
create or replace view public.ml_submitted_lifestyle_inputs
with (security_invoker = true)
as
select
  id,
  user_id,
  structured_lifestyle_ml,
  updated_at
from public.roommate_preferences
where record_kind = 'submitted';

-- ============================================================================
-- 5. Row Level Security (RLS) & Privileges
-- ============================================================================
alter table public.student_profiles enable row level security;
alter table public.roommate_preferences enable row level security;

-- Lock down anonymous access; only authenticated users may access their own rows
revoke all on public.student_profiles from anon;
revoke all on public.roommate_preferences from anon;
revoke all on public.ml_submitted_lifestyle_inputs from anon;

grant select, insert, update on public.student_profiles to authenticated;
grant select, insert, update, delete on public.roommate_preferences to authenticated;
grant select on public.ml_submitted_lifestyle_inputs to authenticated;

-- student_profiles policies
drop policy if exists "Students can view own profile" on public.student_profiles;
create policy "Students can view own profile"
  on public.student_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Students can insert own profile" on public.student_profiles;
create policy "Students can insert own profile"
  on public.student_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Students can update own profile" on public.student_profiles;
create policy "Students can update own profile"
  on public.student_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- roommate_preferences policies
drop policy if exists "Students can view own preferences" on public.roommate_preferences;
create policy "Students can view own preferences"
  on public.roommate_preferences
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own preferences" on public.roommate_preferences;
create policy "Students can insert own preferences"
  on public.roommate_preferences
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can update own preferences" on public.roommate_preferences;
create policy "Students can update own preferences"
  on public.roommate_preferences
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own draft preferences" on public.roommate_preferences;
create policy "Students can delete own draft preferences"
  on public.roommate_preferences
  for delete
  to authenticated
  using ((select auth.uid()) = user_id and record_kind = 'draft');
