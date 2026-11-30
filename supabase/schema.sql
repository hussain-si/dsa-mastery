-- =============================================================================
-- DSA Mastery: database schema
--
-- Run this once in the Supabase SQL editor (or with psql), then run seed.sql.
-- It is idempotent: safe to run again after pulling changes.
--
-- Two groups of tables:
--   1. Content catalogue (topics, lessons, problems, solutions, exercises,
--      assessments): read-only for the app; written by seed.sql.
--   2. User data (progress, attempts, notes, bookmarks, revision, mastery):
--      one row set per profile, protected by Row Level Security.
--
-- SECURITY MODEL (initial version, no Supabase Auth)
--   The app has no real authentication. Every request uses the public anon
--   key, and RLS limits user-data access to ONE profile id, returned by
--   public.app_profile_id(). Anyone holding the anon key (i.e. anyone who can
--   open the deployed site) can read and write that demo profile. Keep the
--   deployment private, or enable Supabase Auth (see docs/SECURITY.md); the
--   switch only requires redefining app_profile_id() to return auth.uid().
-- =============================================================================

-- gen_random_uuid() is built into Postgres 13+ (Supabase runs 15+), so no extension is needed.

-- -----------------------------------------------------------------------------
-- Profile resolution used by every RLS policy.
-- Today: the signed-in auth user if there is one, otherwise the demo profile.
-- With Supabase Auth: replace the body with  select auth.uid()
-- -----------------------------------------------------------------------------
create or replace function public.app_profile_id()
returns uuid
language sql
stable
as $$
  select coalesce(auth.uid(), '00000000-0000-4000-8000-000000000001'::uuid)
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 1. CONTENT CATALOGUE
-- =============================================================================

create table if not exists public.topics (
  id          text primary key,
  stage       smallint not null check (stage between 1 and 5),
  title       text not null,
  summary     text not null,
  sort_order  integer not null,
  module_id   text,
  learn       jsonb not null default '[]'::jsonb
);

create table if not exists public.topic_dependencies (
  topic_id    text not null references public.topics(id) on delete cascade,
  depends_on  text not null references public.topics(id) on delete cascade,
  primary key (topic_id, depends_on),
  check (topic_id <> depends_on)
);

create table if not exists public.lessons (
  id           text primary key,
  topic_id     text not null references public.topics(id) on delete cascade,
  title        text not null,
  subtitle     text,
  sort_order   integer not null,
  section_ids  text[] not null,
  content      jsonb not null,
  updated_at   timestamptz not null default now()
);

create table if not exists public.problems (
  id               text primary key,
  topic_id         text not null references public.topics(id) on delete cascade,
  title            text not null,
  level            text not null check (level in ('basic', 'intermediate', 'advanced')),
  patterns         text[] not null default '{}',
  assessment_only  boolean not null default false,
  content          jsonb not null,
  updated_at       timestamptz not null default now()
);

create table if not exists public.solutions (
  id                text primary key,              -- '<problem id>:<solution id>'
  problem_id        text not null references public.problems(id) on delete cascade,
  name              text not null,
  sort_order        integer not null,
  time_complexity   text not null,
  space_complexity  text not null,
  java_code         text not null,
  content           jsonb not null
);

create table if not exists public.exercises (
  id         text primary key,
  lesson_id  text not null references public.lessons(id) on delete cascade,
  topic_id   text not null references public.topics(id) on delete cascade,
  type       text not null check (type in ('predict', 'fill', 'bug', 'trace', 'choose', 'implement', 'optimize', 'compare', 'mcq')),
  level      text not null check (level in ('basic', 'intermediate', 'advanced')),
  content    jsonb not null
);

create table if not exists public.assessments (
  topic_id    text primary key references public.topics(id) on delete cascade,
  problem_id  text not null references public.problems(id),
  content     jsonb not null
);

create index if not exists lessons_topic_idx on public.lessons(topic_id);
create index if not exists problems_topic_idx on public.problems(topic_id);
create index if not exists solutions_problem_idx on public.solutions(problem_id);
create index if not exists exercises_lesson_idx on public.exercises(lesson_id);
create index if not exists topic_dependencies_dep_idx on public.topic_dependencies(depends_on);

-- =============================================================================
-- 2. USER DATA
-- =============================================================================

create table if not exists public.profiles (
  id            uuid primary key,          -- demo id today; auth.users.id later
  display_name  text not null default 'Learner',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  profile_id          uuid not null references public.profiles(id) on delete cascade,
  lesson_id           text not null references public.lessons(id) on delete cascade,
  completed_sections  text[] not null default '{}',
  last_section_id     text,
  last_opened_at      timestamptz,
  completed_at        timestamptz,
  updated_at          timestamptz not null default now(),
  primary key (profile_id, lesson_id)
);

create table if not exists public.exercise_attempts (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null references public.profiles(id) on delete cascade,
  exercise_id  text not null references public.exercises(id) on delete cascade,
  topic_id     text not null references public.topics(id) on delete cascade,
  lesson_id    text references public.lessons(id) on delete set null,
  is_correct   boolean not null,
  hints_used   integer not null default 0 check (hints_used >= 0),
  answer       jsonb,
  context      text not null default 'lesson',
  created_at   timestamptz not null default now()
);

create table if not exists public.problem_attempts (
  id                    uuid primary key default gen_random_uuid(),
  profile_id            uuid not null references public.profiles(id) on delete cascade,
  problem_id            text not null references public.problems(id) on delete cascade,
  topic_id              text not null references public.topics(id) on delete cascade,
  status                text not null check (status in ('solved', 'attempted')),
  verified              boolean not null default false,   -- true only when real tests ran
  language              text not null check (language in ('java', 'javascript')),
  hints_used            integer not null default 0 check (hints_used >= 0),
  viewed_solution       boolean not null default false,
  solved_independently  boolean not null default false,
  is_revision           boolean not null default false,
  is_assessment         boolean not null default false,
  duration_seconds      integer,
  code                  text,
  created_at            timestamptz not null default now()
);

create table if not exists public.saved_solutions (
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  problem_id  text not null references public.problems(id) on delete cascade,
  language    text not null check (language in ('java', 'javascript')),
  code        text not null,
  updated_at  timestamptz not null default now(),
  primary key (profile_id, problem_id, language)
);

create table if not exists public.playground_snippets (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  language    text not null check (language in ('java', 'javascript')),
  code        text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  body        text not null default '',
  topic_id    text references public.topics(id) on delete set null,
  problem_id  text references public.problems(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.bookmarks (
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  item_type   text not null check (item_type in ('topic', 'problem')),
  item_id     text not null,
  created_at  timestamptz not null default now(),
  primary key (profile_id, item_type, item_id)
);

create table if not exists public.revision_items (
  id                uuid primary key default gen_random_uuid(),
  profile_id        uuid not null references public.profiles(id) on delete cascade,
  item_type         text not null check (item_type in ('topic', 'problem')),
  item_id           text not null,
  rating            text not null check (rating in ('easy', 'understood', 'needs-practice', 'difficult', 'revise-later')),
  interval_days     integer not null check (interval_days > 0),
  due_date          date not null,
  review_count      integer not null default 0,
  lapses            integer not null default 0,
  last_reviewed_at  timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (profile_id, item_type, item_id)
);

create table if not exists public.revision_reviews (
  id                       uuid primary key default gen_random_uuid(),
  profile_id               uuid not null references public.profiles(id) on delete cascade,
  revision_item_id         uuid not null references public.revision_items(id) on delete cascade,
  item_type                text not null,
  item_id                  text not null,
  rating                   text not null,
  solved_without_solution  boolean,
  due_date                 date,
  reviewed_at              timestamptz not null default now()
);

create table if not exists public.topic_progress (
  profile_id              uuid not null references public.profiles(id) on delete cascade,
  topic_id                text not null references public.topics(id) on delete cascade,
  mastery_status          text not null default 'not-started'
                          check (mastery_status in ('not-started', 'learning', 'practicing', 'assessment-ready', 'mastered')),
  criteria                jsonb not null default '{}'::jsonb,
  explanation             text,
  explanation_updated_at  timestamptz,
  updated_at              timestamptz not null default now(),
  primary key (profile_id, topic_id)
);

create table if not exists public.mastery_assessments (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  topic_id    text not null references public.topics(id) on delete cascade,
  scores      jsonb not null,
  passed      boolean not null,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create table if not exists public.activity_events (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  kind        text not null,
  ref_id      text,
  topic_id    text references public.topics(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Indexes for the per-profile queries the app runs.
create index if not exists exercise_attempts_profile_idx on public.exercise_attempts(profile_id, created_at);
create index if not exists exercise_attempts_exercise_idx on public.exercise_attempts(profile_id, exercise_id);
create index if not exists problem_attempts_profile_idx on public.problem_attempts(profile_id, created_at);
create index if not exists problem_attempts_problem_idx on public.problem_attempts(profile_id, problem_id);
create index if not exists notes_profile_idx on public.notes(profile_id, updated_at desc);
create index if not exists snippets_profile_idx on public.playground_snippets(profile_id, updated_at desc);
create index if not exists revision_items_due_idx on public.revision_items(profile_id, due_date);
create index if not exists revision_reviews_profile_idx on public.revision_reviews(profile_id, reviewed_at);
create index if not exists mastery_assessments_profile_idx on public.mastery_assessments(profile_id, topic_id, created_at);
create index if not exists activity_events_profile_idx on public.activity_events(profile_id, created_at);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profiles', 'lesson_progress', 'saved_solutions', 'playground_snippets', 'notes', 'revision_items', 'topic_progress']
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- =============================================================================
-- 3. ROW LEVEL SECURITY
-- =============================================================================

-- Content: readable by everyone, writable by nobody through the API.
do $$
declare t text;
begin
  foreach t in array array['topics', 'topic_dependencies', 'lessons', 'problems', 'solutions', 'exercises', 'assessments']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "content is readable" on public.%I', t);
    execute format('create policy "content is readable" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

-- Profiles: only the resolved profile.
alter table public.profiles enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to anon, authenticated
  using (id = public.app_profile_id())
  with check (id = public.app_profile_id());

-- User data: only rows of the resolved profile, for read and write.
do $$
declare t text;
begin
  foreach t in array array['lesson_progress', 'exercise_attempts', 'problem_attempts', 'saved_solutions', 'playground_snippets',
                           'notes', 'bookmarks', 'revision_items', 'revision_reviews', 'topic_progress',
                           'mastery_assessments', 'activity_events']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to anon, authenticated using (profile_id = public.app_profile_id()) with check (profile_id = public.app_profile_id())',
      t);
  end loop;
end $$;

-- Table privileges (RLS still applies on top of these).
grant usage on schema public to anon, authenticated;
grant select on public.topics, public.topic_dependencies, public.lessons, public.problems,
                public.solutions, public.exercises, public.assessments to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.lesson_progress, public.exercise_attempts,
                public.problem_attempts, public.saved_solutions, public.playground_snippets, public.notes,
                public.bookmarks, public.revision_items, public.revision_reviews, public.topic_progress,
                public.mastery_assessments, public.activity_events to anon, authenticated;
grant execute on function public.app_profile_id() to anon, authenticated;
