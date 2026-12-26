-- Consolidate on the pre-existing NetRota revision log and compare-and-swap RPC.
-- The live project already owns netrota_studio_state_revisions and
-- public.netrota_save_studio_state; do not maintain a second history/write path.

create or replace function public.netrota_sync_get_version(p_version bigint)
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'state',app_state,'version',version,'created_at',created_at,'device_id',device_id
  )
  from public.netrota_studio_state_revisions
  where user_id = (select auth.uid()) and version = p_version;
$$;

create or replace function public.netrota_sync_history()
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'version',version,'created_at',created_at,'device_id',device_id
  ) order by version desc),'[]'::jsonb)
  from (
    select version,created_at,coalesce(device_id,'unknown') as device_id
    from public.netrota_studio_state_revisions
    where user_id = (select auth.uid())
    order by version desc
    limit 25
  ) h;
$$;

revoke all on function public.netrota_sync_get_version(bigint) from public, anon;
revoke all on function public.netrota_sync_history() from public, anon;
grant execute on function public.netrota_sync_get_version(bigint) to authenticated;
grant execute on function public.netrota_sync_history() to authenticated;

-- Retire the duplicate writer. All client writes now go through the existing
-- netrota_save_studio_state RPC, which also resolves the exact archived conflict.
drop function if exists public.netrota_sync_apply(uuid,bigint,jsonb,text);
drop function if exists private.netrota_sync_apply_internal(uuid,bigint,jsonb,text);

-- The newly introduced duplicate history table is removed only while empty.
-- If it ever contains data, abort rather than discard it.
do $$
begin
  if to_regclass('public.netrota_sync_history') is not null then
    if exists (select 1 from public.netrota_sync_history limit 1) then
      raise exception 'Duplicate sync history contains data; preserve and migrate it before removal.';
    end if;
    drop table public.netrota_sync_history;
  end if;
end $$;
