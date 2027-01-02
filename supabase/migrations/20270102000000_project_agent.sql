alter table public.projects add column default_agent_id text
  check (default_agent_id in ('codex','claude-code','cursor','copilot','gemini','other'));
grant update(default_agent_id) on public.projects to authenticated;
