-- Some Supabase projects include this event-trigger function in public.
-- Event triggers execute on DDL; application roles do not need EXECUTE.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;
