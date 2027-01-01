alter table public.projects add column github_base jsonb not null default '{}';
revoke update(last_synced) on public.projects from authenticated;

create function public.reset_ticket_sync() returns trigger language plpgsql as $$
begin
  if (new.repo,new.branch,new.folder) is distinct from (old.repo,old.branch,old.folder) then
    new.github_base := '{}';
    new.last_synced := null;
  end if;
  return new;
end $$;
create trigger reset_ticket_sync before update of repo,branch,folder on public.projects
for each row execute function public.reset_ticket_sync();

create function public.apply_ticket_sync(p_project jsonb, p_versions jsonb, p_changes jsonb, p_base jsonb)
returns void language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  target public.projects%rowtype;
  change jsonb;
  result jsonb;
begin
  select * into target from public.projects where id=(p_project->>'id')::uuid and owner_id=auth.uid() for update;
  if not found or to_jsonb(target) is distinct from p_project or
    (select coalesce(jsonb_object_agg(id,to_jsonb(t)),'{}') from public.tickets t where project_id=target.id) is distinct from p_versions
  then raise exception 'Workspace changed'; end if;
  for change in select value from jsonb_array_elements(p_changes) loop
    result := public.ticket_command(target.id,case when change ? 'id' then 'ticket.update' else 'ticket.create' end,change);
    if result->>'number' is distinct from change->>'number' then raise exception 'Ticket number changed'; end if;
  end loop;
  update public.projects set github_base=p_base,last_synced=now() where id=target.id;
end $$;
revoke all on function public.apply_ticket_sync(jsonb,jsonb,jsonb,jsonb) from public;
grant execute on function public.apply_ticket_sync(jsonb,jsonb,jsonb,jsonb) to authenticated;
