-- Extend the live NetRota version/conflict schema without duplicating it.
-- The existing netrota_studio_state.version/last_change_id and
-- netrota_sync_conflicts(change_id, expected_version, current_version, ...)
-- are the canonical concurrency records in this Supabase project.

create table if not exists public.netrota_sync_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  version bigint not null check (version > 0),
  change_id uuid not null,
  device_id text not null default 'unknown',
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  created_at timestamptz not null default now(),
  unique(user_id, change_id),
  unique(user_id, version)
);
create index if not exists netrota_sync_history_user_created_idx
  on public.netrota_sync_history(user_id, created_at desc);

alter table public.netrota_sync_history enable row level security;
revoke all on public.netrota_sync_history from anon, authenticated;
grant select on public.netrota_sync_history to authenticated;
drop policy if exists netrota_sync_history_owner_read on public.netrota_sync_history;
create policy netrota_sync_history_owner_read on public.netrota_sync_history
  for select to authenticated using (user_id = (select auth.uid()));

-- Seed immutable history for existing state rows; never alter or delete current data.
insert into public.netrota_sync_history(user_id,version,change_id,device_id,state,created_at)
select s.user_id,s.version,coalesce(s.last_change_id,gen_random_uuid()),'legacy-import',s.app_state,s.updated_at
from public.netrota_studio_state s
where jsonb_typeof(s.app_state) = 'object'
on conflict do nothing;

create schema if not exists private;

create or replace function private.netrota_sync_apply_internal(
  p_operation_id uuid,
  p_base_version bigint,
  p_state jsonb,
  p_device_id text default 'unknown'
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_current public.netrota_studio_state%rowtype;
  v_existing public.netrota_sync_history%rowtype;
  v_next_version bigint;
  v_device text := coalesce(nullif(p_device_id,''),'unknown');
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  if p_operation_id is null or p_base_version is null or p_base_version < 0
     or p_state is null or jsonb_typeof(p_state) <> 'object' then
    raise exception 'Senkronizasyon isteği geçersiz.';
  end if;
  if length(v_device) > 120 then raise exception 'Cihaz kimliği çok uzun.'; end if;

  -- Serialize writes per account. The same operation id is safe to retry.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':netrota-sync', 0));

  select * into v_existing
  from public.netrota_sync_history
  where user_id = v_user and change_id = p_operation_id;
  if found then
    select * into v_current from public.netrota_studio_state where user_id = v_user;
    return jsonb_build_object(
      'status','duplicate','version',v_current.version,'state',v_current.app_state
    );
  end if;

  select * into v_current
  from public.netrota_studio_state
  where user_id = v_user
  for update;

  if not found then
    if p_base_version <> 0 then
      insert into public.netrota_sync_conflicts(
        user_id,change_id,expected_version,current_version,local_state,remote_state,device_id
      ) values (v_user,p_operation_id,p_base_version,0,p_state,'{}'::jsonb,v_device)
      on conflict (user_id,change_id) do nothing;
      return jsonb_build_object('status','conflict','version',0,'state',null);
    end if;
    v_next_version := 1;
    insert into public.netrota_studio_state(user_id,app_state,version,last_change_id,updated_at)
    values (v_user,p_state,v_next_version,p_operation_id,now());
  else
    if v_current.version <> p_base_version then
      insert into public.netrota_sync_conflicts(
        user_id,change_id,expected_version,current_version,local_state,remote_state,device_id
      ) values (
        v_user,p_operation_id,p_base_version,v_current.version,p_state,v_current.app_state,v_device
      )
      on conflict (user_id,change_id) do nothing;
      return jsonb_build_object(
        'status','conflict','version',v_current.version,'state',v_current.app_state
      );
    end if;
    v_next_version := v_current.version + 1;
    update public.netrota_studio_state
    set app_state = p_state,
        version = v_next_version,
        last_change_id = p_operation_id,
        updated_at = now()
    where user_id = v_user;
  end if;

  insert into public.netrota_sync_history(user_id,version,change_id,device_id,state)
  values (v_user,v_next_version,p_operation_id,v_device,p_state);

  update public.netrota_sync_conflicts
  set resolved_at = now(), resolved_version = v_next_version
  where user_id = v_user and resolved_at is null;

  return jsonb_build_object('status','applied','version',v_next_version,'state',p_state);
end;
$$;
revoke all on function private.netrota_sync_apply_internal(uuid,bigint,jsonb,text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.netrota_sync_apply_internal(uuid,bigint,jsonb,text) to authenticated;

-- Public RPC wrappers are SECURITY INVOKER; privileged writes remain private.
create or replace function public.netrota_sync_apply(
  p_operation_id uuid,
  p_base_version bigint,
  p_state jsonb,
  p_device_id text default 'unknown'
) returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $$
  select private.netrota_sync_apply_internal(p_operation_id,p_base_version,p_state,p_device_id);
$$;

create or replace function public.netrota_sync_get()
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $$
  select jsonb_build_object('state',app_state,'version',version,'updated_at',updated_at)
  from public.netrota_studio_state where user_id = (select auth.uid());
$$;

create or replace function public.netrota_sync_get_version(p_version bigint)
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $$
  select jsonb_build_object('state',state,'version',version,'created_at',created_at,'device_id',device_id)
  from public.netrota_sync_history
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
    select version,created_at,device_id from public.netrota_sync_history
    where user_id = (select auth.uid()) order by version desc limit 25
  ) h;
$$;

revoke all on function public.netrota_sync_apply(uuid,bigint,jsonb,text) from public, anon;
revoke all on function public.netrota_sync_get() from public, anon;
revoke all on function public.netrota_sync_get_version(bigint) from public, anon;
revoke all on function public.netrota_sync_history() from public, anon;
grant execute on function public.netrota_sync_apply(uuid,bigint,jsonb,text) to authenticated;
grant execute on function public.netrota_sync_get() to authenticated;
grant execute on function public.netrota_sync_get_version(bigint) to authenticated;
grant execute on function public.netrota_sync_history() to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_studio_state'
     ) then
    alter publication supabase_realtime add table public.netrota_studio_state;
  end if;
end $$;
