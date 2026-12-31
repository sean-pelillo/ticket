-- Each row belongs to one account. Composite foreign keys prevent crossing
-- project or owner boundaries even when identifiers are guessed.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 200),
  created_at timestamptz not null default now(),
  unique (id, owner_id)
);

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  project_id uuid not null,
  number integer not null check (number > 0),
  name text not null check (length(trim(name)) between 1 and 200),
  status text not null default 'open' check (status in ('open', 'locked', 'completed')),
  created_at timestamptz not null default now(),
  unique (project_id, number),
  unique (id, project_id, owner_id),
  foreign key (project_id, owner_id) references public.projects(id, owner_id) on delete cascade
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  project_id uuid not null,
  batch_id uuid,
  number integer not null check (number > 0),
  title text not null check (length(trim(title)) between 1 and 300),
  description text not null default '',
  acceptance_criteria jsonb not null default '[]'::jsonb check (jsonb_typeof(acceptance_criteria) = 'array'),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done', 'closed')),
  created_at timestamptz not null default now(),
  unique (project_id, number),
  unique (id, project_id, owner_id),
  foreign key (project_id, owner_id) references public.projects(id, owner_id) on delete cascade,
  foreign key (batch_id, project_id, owner_id) references public.batches(id, project_id, owner_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  project_id uuid not null,
  ticket_id uuid not null,
  assignee text not null check (length(trim(assignee)) between 1 and 200),
  created_at timestamptz not null default now(),
  unique (ticket_id, assignee),
  foreign key (ticket_id, project_id, owner_id) references public.tickets(id, project_id, owner_id) on delete cascade
);

create table public.activity_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  project_id uuid not null,
  ticket_id uuid,
  action text not null check (length(trim(action)) between 1 and 200),
  created_at timestamptz not null default now(),
  foreign key (project_id, owner_id) references public.projects(id, owner_id) on delete cascade,
  foreign key (ticket_id, project_id, owner_id) references public.tickets(id, project_id, owner_id) on delete cascade
);

create index batches_owner_id_idx on public.batches(owner_id);
create index tickets_owner_id_idx on public.tickets(owner_id);
create index assignments_owner_id_idx on public.assignments(owner_id);
create index activity_records_owner_id_idx on public.activity_records(owner_id);

-- Explicitly deny anonymous access and grant only operations covered by RLS.
revoke all on public.projects, public.batches, public.tickets, public.assignments, public.activity_records from public, anon, authenticated;
grant select, insert, update, delete on public.projects, public.batches, public.tickets, public.assignments to authenticated;
grant select, insert on public.activity_records to authenticated;

alter table public.projects enable row level security;
alter table public.batches enable row level security;
alter table public.tickets enable row level security;
alter table public.assignments enable row level security;
alter table public.activity_records enable row level security;

create policy projects_owner on public.projects for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy batches_owner on public.batches for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy tickets_owner on public.tickets for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy assignments_owner on public.assignments for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy activity_select on public.activity_records for select to authenticated using ((select auth.uid()) = owner_id);
create policy activity_insert on public.activity_records for insert to authenticated with check ((select auth.uid()) = owner_id);
