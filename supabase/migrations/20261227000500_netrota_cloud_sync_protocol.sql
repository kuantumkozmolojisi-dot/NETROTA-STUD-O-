-- NetRota multi-device synchronization protocol.
-- Uses optimistic versions, an append-only operation/history log and durable conflict snapshots.
create table if not exists public.netrota_sync_documents (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  version bigint not null default 1 check (version > 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.netrota_sync_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  version bigint not null,
  operation_id uuid not null,
  device_id text not null default 'unknown',
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  created_at timestamptz not null default now(),
  unique(user_id, operation_id),
  unique(user_id, version)
);
create index if not exists netrota_sync_history_user_created_idx
  on public.netrota_sync_history(user_id, created_at desc);

create table if not exists public.netrota_sync_conflicts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  base_version bigint not null,
  cloud_version bigint not null,
  local_state jsonb not null check (jsonb_typeof(local_state) = 'object'),
  cloud_state jsonb not null check (jsonb_typeof(cloud_state) = 'object'),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolution_version bigint,
  unique(user_id, operation_id)
);
create index if not exists netrota_sync_conflicts_user_created_idx
  on public.netrota_sync_conflicts(user_id, created_at desc);

alter table public.netrota_sync_documents enable row level security;
alter table public.netrota_sync_history enable row level security;
alter table public.netrota_sync_conflicts enable row level security;

drop policy if exists netrota_sync_documents_owner_read on public.netrota_sync_documents;
create policy netrota_sync_documents_owner_read on public.netrota_sync_documents
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists netrota_sync_history_owner_read on public.netrota_sync_history;
create policy netrota_sync_history_owner_read on public.netrota_sync_history
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists netrota_sync_conflicts_owner_read on public.netrota_sync_conflicts;
create policy netrota_sync_conflicts_owner_read on public.netrota_sync_conflicts
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.netrota_sync_documents, public.netrota_sync_history, public.netrota_sync_conflicts from anon, authenticated;
grant select on public.netrota_sync_documents, public.netrota_sync_history, public.netrota_sync_conflicts to authenticated;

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
  v_current public.netrota_sync_documents%rowtype;
  v_next_version bigint;
  v_existing public.netrota_sync_history%rowtype;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  if p_operation_id is null or p_base_version is null or p_base_version < 0 or p_state is null or jsonb_typeof(p_state) <> 'object' then
    raise exception 'Senkronizasyon isteği geçersiz.';
  end if;
  if coalesce(length(p_device_id), 0) > 120 then raise exception 'Cihaz kimliği çok uzun.'; end if;

  -- Serialize all writes for one account before checking idempotency/version.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':netrota-sync', 0));

  select * into v_existing from public.netrota_sync_history
    where user_id = v_user and operation_id = p_operation_id;
  if found then
    select * into v_current from public.netrota_sync_documents where user_id = v_user;
    return jsonb_build_object('status','duplicate','version',v_current.version,'state',v_current.state);
  end if;

  select * into v_current from public.netrota_sync_documents where user_id = v_user;
  if not found then
    if p_base_version <> 0 then
      insert into public.netrota_sync_conflicts(user_id,operation_id,base_version,cloud_version,local_state,cloud_state)
      values (v_user,p_operation_id,p_base_version,0,p_state,'{}'::jsonb)
      on conflict (user_id,operation_id) do nothing;
      return jsonb_build_object('status','conflict','version',0,'state',null);
    end if;
    v_next_version := 1;
    insert into public.netrota_sync_documents(user_id,state,version)
      values (v_user,p_state,v_next_version);
  else
    if v_current.version <> p_base_version then
      insert into public.netrota_sync_conflicts(user_id,operation_id,base_version,cloud_version,local_state,cloud_state)
      values (v_user,p_operation_id,p_base_version,v_current.version,p_state,v_current.state)
      on conflict (user_id,operation_id) do nothing;
      return jsonb_build_object('status','conflict','version',v_current.version,'state',v_current.state);
    end if;
    v_next_version := v_current.version + 1;
    update public.netrota_sync_documents
      set state = p_state, version = v_next_version, updated_at = now()
      where user_id = v_user;
  end if;

  insert into public.netrota_sync_history(user_id,version,operation_id,device_id,state)
    values (v_user,v_next_version,p_operation_id,coalesce(nullif(p_device_id,''),'unknown'),p_state);
  update public.netrota_sync_conflicts
    set resolved_at = now(), resolution_version = v_next_version
    where user_id = v_user and resolved_at is null;

  return jsonb_build_object('status','applied','version',v_next_version,'state',p_state);
end;
$$;
revoke all on function private.netrota_sync_apply_internal(uuid,bigint,jsonb,text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.netrota_sync_apply_internal(uuid,bigint,jsonb,text) to authenticated;

-- PostgREST exposes this invoker wrapper; privileged writes stay in the unexposed private schema.
create or replace function public.netrota_sync_apply(
  p_operation_id uuid,
  p_base_version bigint,
  p_state jsonb,
  p_device_id text default 'unknown'
) returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $
  select private.netrota_sync_apply_internal(p_operation_id,p_base_version,p_state,p_device_id);
$;
revoke all on function public.netrota_sync_apply(uuid,bigint,jsonb,text) from public, anon;
grant execute on function public.netrota_sync_apply(uuid,bigint,jsonb,text) to authenticated;

-- RPC reads avoid depending on whether the project's Data API exposes new tables directly.
create or replace function public.netrota_sync_get()
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $
  select jsonb_build_object('state',state,'version',version,'updated_at',updated_at)
  from public.netrota_sync_documents where user_id = (select auth.uid());
$;
create or replace function public.netrota_sync_get_version(p_version bigint)
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $
  select jsonb_build_object('state',state,'version',version,'created_at',created_at,'device_id',device_id)
  from public.netrota_sync_history
  where user_id = (select auth.uid()) and version = p_version;
$;
create or replace function public.netrota_sync_history()
returns jsonb
language sql
security invoker
set search_path = public, pg_temp
as $
  select coalesce(jsonb_agg(jsonb_build_object(
    'version',version,'created_at',created_at,'device_id',device_id
  ) order by version desc),'[]'::jsonb)
  from (
    select version,created_at,device_id from public.netrota_sync_history
    where user_id = (select auth.uid()) order by version desc limit 25
  ) h;
$;
revoke all on function public.netrota_sync_get() from public, anon;
revoke all on function public.netrota_sync_get_version(bigint) from public, anon;
revoke all on function public.netrota_sync_history() from public, anon;
grant execute on function public.netrota_sync_get() to authenticated;
grant execute on function public.netrota_sync_get_version(bigint) to authenticated;
grant execute on function public.netrota_sync_history() to authenticated;

-- Preserve existing single-row cloud backups when this migration is first applied.
do $$
begin
  if to_regclass('public.netrota_studio_state') is not null then
    execute $q$
      insert into public.netrota_sync_documents(user_id,state,version)
      select user_id, app_state, 1
      from public.netrota_studio_state
      where app_state is not null and jsonb_typeof(app_state) = 'object'
      on conflict (user_id) do nothing
    $q$;
    execute $q$
      insert into public.netrota_sync_history(user_id,version,operation_id,device_id,state)
      select d.user_id,d.version,gen_random_uuid(),'legacy-import',d.state
      from public.netrota_sync_documents d
      where not exists (select 1 from public.netrota_sync_history h where h.user_id=d.user_id)
      on conflict do nothing
    $q$;
  end if;
end $$;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_sync_documents') then
    alter publication supabase_realtime add table public.netrota_sync_documents;
  end if;
end $$;
