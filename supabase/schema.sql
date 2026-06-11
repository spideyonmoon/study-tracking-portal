-- ============================================================
-- Study Tracking Portal — Supabase / PostgreSQL schema
-- ============================================================
-- The app ships with localStorage persistence (no backend needed).
-- Run this in the Supabase SQL editor when you're ready to add
-- cloud sync / multi-device support. Row Level Security ensures
-- each user only ever sees their own rows.
-- ============================================================

-- Users are managed by Supabase Auth (auth.users).
-- This profile table extends it.
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  daily_goal_minutes integer not null default 360,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  name_bn text,
  color text not null default '#6366f1',
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  name text not null,
  status text not null default 'not_started'
    check (status in ('not_started','started','learning','practicing','revising','mastered')),
  weak boolean not null default false,
  revisions smallint not null default 0 check (revisions between 0 and 5),
  last_revision date,
  created_at timestamptz not null default now()
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete set null,
  minutes integer not null check (minutes > 0),
  session_date date not null default current_date,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.mcq_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete set null,
  total integer not null check (total > 0),
  correct integer not null check (correct >= 0),
  record_date date not null default current_date,
  created_at timestamptz not null default now(),
  check (correct <= total)
);

create table if not exists public.cq_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete set null,
  cq_count integer not null default 1 check (cq_count > 0),
  marks_obtained numeric(6,2) not null check (marks_obtained >= 0),
  total_marks numeric(6,2) not null check (total_marks > 0),
  weak_areas text not null default '',
  notes text not null default '',
  record_date date not null default current_date,
  created_at timestamptz not null default now(),
  check (marks_obtained <= total_marks)
);

create table if not exists public.revision_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  revision_number smallint not null check (revision_number between 1 and 5),
  revised_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (chapter_id, revision_number)
);

create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  subject_id uuid references public.subjects (id) on delete set null, -- null = combined
  total_marks numeric(7,2) not null check (total_marks > 0),
  marks_obtained numeric(7,2) not null check (marks_obtained >= 0),
  mistakes text not null default '',
  test_date date not null default current_date,
  created_at timestamptz not null default now(),
  check (marks_obtained <= total_marks)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  task_type text not null default 'daily' check (task_type in ('daily','weekly')),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  deadline date,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  note_type text not null default 'chapter'
    check (note_type in ('chapter','formula','mistake','quick')),
  subject_id uuid references public.subjects (id) on delete set null,
  title text not null default 'Untitled note',
  content text not null default '',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  target_date date,
  target_minutes integer,
  achieved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_chapters_subject on public.chapters (subject_id);
create index if not exists idx_sessions_user_date on public.study_sessions (user_id, session_date);
create index if not exists idx_mcq_user_date on public.mcq_records (user_id, record_date);
create index if not exists idx_mocks_user_date on public.mock_tests (user_id, test_date);
create index if not exists idx_tasks_user_done on public.tasks (user_id, done);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.users enable row level security;
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.study_sessions enable row level security;
alter table public.mcq_records enable row level security;
alter table public.cq_records enable row level security;
alter table public.revision_records enable row level security;
alter table public.mock_tests enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;
alter table public.goals enable row level security;

create policy "own profile" on public.users
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Same owner-only policy for every data table:
do $$
declare t text;
begin
  foreach t in array array[
    'subjects','chapters','study_sessions','mcq_records','cq_records',
    'revision_records','mock_tests','tasks','notes','goals'
  ] loop
    execute format(
      'create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      t
    );
  end loop;
end $$;
