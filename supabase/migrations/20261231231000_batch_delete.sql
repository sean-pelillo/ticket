-- Deleting an unfinished batch returns its tickets to the backlog.
create function public.ticket_delete_batch(p_project_id uuid, p_batch_id uuid)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare v_owner uuid := auth.uid(); v_batch public.batches%rowtype;
begin
  if v_owner is null then raise exception 'authentication required' using errcode='42501'; end if;
  perform 1 from public.projects where id=p_project_id and owner_id=v_owner for update;
  if not found then raise exception 'project not found' using errcode='P0002'; end if;
  select * into v_batch from public.batches where id=p_batch_id and project_id=p_project_id and owner_id=v_owner;
  if not found then raise exception 'batch not found' using errcode='P0002'; end if;
  if v_batch.status='completed' then raise exception 'completed batch is immutable' using errcode='P0001'; end if;
  update public.tickets set batch_id=null where batch_id=p_batch_id and project_id=p_project_id and owner_id=v_owner;
  delete from public.batches where id=p_batch_id;
  insert into public.activity_records(owner_id,project_id,action) values(v_owner,p_project_id,'batch.deleted');
  return jsonb_build_object('id',p_batch_id);
end $$;
revoke all on function public.ticket_delete_batch(uuid,uuid) from public, anon;
grant execute on function public.ticket_delete_batch(uuid,uuid) to authenticated;
