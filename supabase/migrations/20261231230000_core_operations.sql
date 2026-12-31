-- All mutating operations serialize on the project row, so numbering and batch
-- transitions cannot race. Only the command function may mutate these tables.
alter table public.projects add column next_batch_number integer not null default 1 check (next_batch_number > 0);
alter table public.projects add column next_ticket_number integer not null default 1 check (next_ticket_number > 0);
alter table public.batches add column description text not null default '';
update public.projects p set next_batch_number = coalesce((select max(number) + 1 from public.batches where project_id=p.id),1), next_ticket_number = coalesce((select max(number) + 1 from public.tickets where project_id=p.id),1);
revoke insert, update, delete on public.batches, public.tickets, public.assignments from authenticated;
revoke insert on public.activity_records from authenticated;
-- Project counters are private to the command function.
revoke insert, update on public.projects from authenticated;
grant insert (name) on public.projects to authenticated;
grant update (name) on public.projects to authenticated;

create function public.ticket_command(p_project_id uuid, p_action text, p_data jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  v_owner uuid := auth.uid();
  v_project public.projects%rowtype;
  v_batch public.batches%rowtype;
  v_ticket public.tickets%rowtype;
  v_id uuid;
  v_number integer;
  v_status text;
  v_result jsonb;
  v_batch_id uuid;
  v_action_text text;
begin
  if v_owner is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if jsonb_typeof(p_data) <> 'object' then raise exception 'invalid data' using errcode = '22023'; end if;
  select * into v_project from public.projects where id = p_project_id and owner_id = v_owner for update;
  if not found then raise exception 'project not found' using errcode = 'P0002'; end if;

  if p_action = 'batch.create' then
    v_number := v_project.next_batch_number;
    update public.projects set next_batch_number = next_batch_number + 1 where id = p_project_id;
    insert into public.batches(owner_id, project_id, number, name, description)
      values(v_owner, p_project_id, v_number, p_data->>'name', coalesce(p_data->>'description','')) returning * into v_batch;
    v_result := to_jsonb(v_batch); v_action_text := 'batch.created';
  elsif p_action = 'batch.update' then
    v_id := (p_data->>'id')::uuid;
    update public.batches set name = coalesce(p_data->>'name', name), description = coalesce(p_data->>'description', description)
      where id = v_id and project_id = p_project_id and owner_id = v_owner returning * into v_batch;
    if not found then raise exception 'batch not found' using errcode = 'P0002'; end if;
    v_result := to_jsonb(v_batch); v_action_text := 'batch.updated';
  elsif p_action = 'batch.complete' then
    v_id := (p_data->>'id')::uuid;
    select * into v_batch from public.batches where id=v_id and project_id=p_project_id and owner_id=v_owner;
    if not found then raise exception 'batch not found' using errcode = 'P0002'; end if;
    if exists(select 1 from public.batches where project_id=p_project_id and number < v_batch.number and status <> 'completed') then
      raise exception 'previous batch is incomplete' using errcode = 'P0001'; end if;
    if not exists(select 1 from public.tickets where batch_id=v_id) or exists(select 1 from public.tickets where batch_id=v_id and status <> 'closed') then
      raise exception 'all tickets must be closed and batch must not be empty' using errcode = 'P0001'; end if;
    update public.batches set status='completed' where id=v_id returning * into v_batch;
    v_result := to_jsonb(v_batch); v_action_text := 'batch.completed';
  elsif p_action in ('ticket.create','ticket.update','ticket.delete') then
    if p_action <> 'ticket.create' then
      v_id := (p_data->>'id')::uuid;
      select * into v_ticket from public.tickets where id=v_id and project_id=p_project_id and owner_id=v_owner;
      if not found then raise exception 'ticket not found' using errcode = 'P0002'; end if;
    end if;
    if p_action = 'ticket.delete' then
      if v_ticket.batch_id is not null and exists(select 1 from public.batches where id=v_ticket.batch_id and status='completed') then raise exception 'completed batch is immutable' using errcode='P0001'; end if;
      delete from public.tickets where id=v_id;
      v_result := jsonb_build_object('id',v_id); v_action_text := 'ticket.deleted';
    else
      if p_action = 'ticket.create' or p_data ? 'batch_id' then v_batch_id := (p_data->>'batch_id')::uuid; else v_batch_id := v_ticket.batch_id; end if;
      if p_action = 'ticket.update' and v_ticket.batch_id is not null and exists(select 1 from public.batches where id=v_ticket.batch_id and status='completed') then raise exception 'completed batch is immutable' using errcode='P0001'; end if;
      if v_batch_id is not null then
        select * into v_batch from public.batches where id=v_batch_id and project_id=p_project_id and owner_id=v_owner;
        if not found then raise exception 'batch not found' using errcode='P0002'; end if;
        if v_batch.status='completed' then raise exception 'completed batch is immutable' using errcode='P0001'; end if;
      end if;
      if p_data ? 'acceptance_criteria' and jsonb_typeof(p_data->'acceptance_criteria') <> 'array' then raise exception 'invalid acceptance criteria' using errcode='22023'; end if;
      v_status := coalesce(p_data->>'status', case when p_action='ticket.create' then 'todo' else v_ticket.status end);
      if v_status not in ('todo','in_progress','done','closed') then raise exception 'invalid status' using errcode='22023'; end if;
      -- Later batches accept planning and backlog edits; work cannot advance while an earlier batch is incomplete.
      if v_batch_id is not null and v_status <> 'todo' and exists(select 1 from public.batches where project_id=p_project_id and number < v_batch.number and status <> 'completed') then raise exception 'previous batch is incomplete' using errcode='P0001'; end if;
      if p_action = 'ticket.create' then
        v_number := v_project.next_ticket_number;
        update public.projects set next_ticket_number=next_ticket_number+1 where id=p_project_id;
        insert into public.tickets(owner_id,project_id,batch_id,number,title,description,acceptance_criteria,status)
          values(v_owner,p_project_id,v_batch_id,v_number,p_data->>'title',coalesce(p_data->>'description',''),coalesce(p_data->'acceptance_criteria','[]'::jsonb),v_status) returning * into v_ticket;
        v_action_text := 'ticket.created';
      else
        update public.tickets set batch_id=v_batch_id, title=coalesce(p_data->>'title',title), description=coalesce(p_data->>'description',description), acceptance_criteria=coalesce(p_data->'acceptance_criteria',acceptance_criteria), status=v_status where id=v_id returning * into v_ticket;
        v_action_text := 'ticket.updated';
      end if;
      v_id := v_ticket.id; v_result := to_jsonb(v_ticket);
    end if;
  elsif p_action in ('assignment.create','assignment.delete') then
    v_id := (p_data->>'ticket_id')::uuid;
    select * into v_ticket from public.tickets where id=v_id and project_id=p_project_id and owner_id=v_owner;
    if not found then raise exception 'ticket not found' using errcode='P0002'; end if;
    if v_ticket.batch_id is not null and exists(select 1 from public.batches where id=v_ticket.batch_id and status='completed') then raise exception 'completed batch is immutable' using errcode='P0001'; end if;
    if p_action='assignment.create' then
      insert into public.assignments(owner_id,project_id,ticket_id,assignee) values(v_owner,p_project_id,v_id,p_data->>'assignee') returning to_jsonb(assignments.*) into v_result;
    else
      delete from public.assignments where ticket_id=v_id and owner_id=v_owner and assignee=p_data->>'assignee' returning to_jsonb(assignments.*) into v_result;
      if not found then raise exception 'assignment not found' using errcode='P0002'; end if;
    end if;
    v_action_text := p_action;
  else raise exception 'unknown action' using errcode = '22023'; end if;

  insert into public.activity_records(owner_id,project_id,ticket_id,action)
    values(v_owner,p_project_id,case when p_action in ('ticket.create','ticket.update','assignment.create','assignment.delete') then v_id else null end,v_action_text);
  return v_result;
end $$;
revoke all on function public.ticket_command(uuid,text,jsonb) from public, anon;
grant execute on function public.ticket_command(uuid,text,jsonb) to authenticated;
