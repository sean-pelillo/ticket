-- One handshake timestamp per account and client family. No prompts or tokens.
create table public.agent_connections (
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 agent_id text not null check (agent_id in ('codex','claude-code','cursor','copilot','gemini','other')),
 last_seen timestamptz not null default now(),
 primary key (owner_id,agent_id)
);
alter table public.agent_connections enable row level security;
revoke all on public.agent_connections from public, anon, authenticated;
grant select, insert, update on public.agent_connections to authenticated;
create policy own_connections on public.agent_connections for all to authenticated
 using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
