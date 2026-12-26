-- NetRota: durable exam recovery, optimistic sync revisions, and server-owned roles.
-- Backward-compatible: existing app_state rows are retained and backfilled as revision 1.
-- No user data is deleted or rewritten.

alter table public.netrota_studio_state
  add column if not exists version bigint not null default 1,
  add column if not exists last_change_id uuid;

create table if not exists public.netrota_studio_state_revisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  version bigint not null check (version > 0),
  change_id uuid not null,
  device_id text,
  app_state jsonb not null,
  created_at timestamptz not null default now(),
  constraint netrota_state_revision_version_uq unique (user_id, version),
  constraint netrota_state_revision_change_uq unique (user_id, change_id)
);
create index if not exists netrota_state_revisions_user_created_idx
  on public.netrota_studio_state_revisions(user_id, created_at desc);

create table if not exists public.netrota_sync_conflicts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  change_id uuid not null,
  expected_version bigint not null,
  current_version bigint not null,
  local_state jsonb not null,
  remote_state jsonb not null,
  device_id text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_version bigint,
  constraint netrota_sync_conflict_change_uq unique (user_id, change_id)
);
create index if not exists netrota_sync_conflicts_user_open_idx
  on public.netrota_sync_conflicts(user_id, created_at desc) where resolved_at is null;

alter table public.netrota_studio_state_revisions enable row level security;
alter table public.netrota_sync_conflicts enable row level security;
drop policy if exists netrota_state_revisions_owner_read on public.netrota_studio_state_revisions;
create policy netrota_state_revisions_owner_read
  on public.netrota_studio_state_revisions for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists netrota_sync_conflicts_owner_read on public.netrota_sync_conflicts;
create policy netrota_sync_conflicts_owner_read
  on public.netrota_sync_conflicts for select to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.netrota_studio_state_revisions from anon, authenticated;
grant select on public.netrota_studio_state_revisions to authenticated;
revoke all on public.netrota_sync_conflicts from anon, authenticated;
grant select on public.netrota_sync_conflicts to authenticated;

insert into public.netrota_studio_state_revisions(user_id, version, change_id, device_id, app_state, created_at)
select s.user_id, s.version, coalesce(s.last_change_id, gen_random_uuid()), 'migration-backfill', s.app_state, s.updated_at
from public.netrota_studio_state s
where not exists (
  select 1 from public.netrota_studio_state_revisions r
  where r.user_id = s.user_id and r.version = s.version
)
on conflict do nothing;

create or replace function public.netrota_save_studio_state(
  p_expected_version bigint,
  p_app_state jsonb,
  p_change_id uuid,
  p_device_id text default null,
  p_resolves_change_id uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_current_version bigint;
  v_current_state jsonb;
  v_saved_version bigint;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_expected_version < 0 or p_change_id is null or p_app_state is null
     or jsonb_typeof(p_app_state) <> 'object' then
    raise exception 'Invalid sync payload' using errcode = '22023';
  end if;

  -- Serialize first-write and concurrent device saves per account, including when no row exists yet.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  select r.version into v_saved_version
  from public.netrota_studio_state_revisions r
  where r.user_id = v_user and r.change_id = p_change_id;
  if found then
    return jsonb_build_object('saved', true, 'conflict', false, 'version', v_saved_version, 'duplicate', true);
  end if;

  select s.version, s.app_state
    into v_current_version, v_current_state
  from public.netrota_studio_state s
  where s.user_id = v_user
  for update;

  if not found then
    if p_expected_version <> 0 then
      insert into public.netrota_sync_conflicts(
        user_id, change_id, expected_version, current_version, local_state, remote_state, device_id
      ) values (v_user, p_change_id, p_expected_version, 0, p_app_state, '{}'::jsonb, p_device_id)
      on conflict (user_id, change_id) do nothing;
      return jsonb_build_object('saved', false, 'conflict', true, 'current_version', 0, 'current_app_state', '{}'::jsonb);
    end if;
    insert into public.netrota_studio_state(user_id, app_state, updated_at, version, last_change_id)
    values (v_user, p_app_state, now(), 1, p_change_id);
    v_saved_version := 1;
  elsif v_current_version <> p_expected_version then
    insert into public.netrota_sync_conflicts(
      user_id, change_id, expected_version, current_version, local_state, remote_state, device_id
    ) values (v_user, p_change_id, p_expected_version, v_current_version, p_app_state, v_current_state, p_device_id)
    on conflict (user_id, change_id) do nothing;
    return jsonb_build_object(
      'saved', false, 'conflict', true,
      'current_version', v_current_version, 'current_app_state', v_current_state
    );
  else
    v_saved_version := v_current_version + 1;
    update public.netrota_studio_state
      set app_state = p_app_state, updated_at = now(),
          version = v_saved_version, last_change_id = p_change_id
    where user_id = v_user;
  end if;

  insert into public.netrota_studio_state_revisions(user_id, version, change_id, device_id, app_state)
  values (v_user, v_saved_version, p_change_id, left(coalesce(p_device_id, ''), 120), p_app_state);

  if p_resolves_change_id is not null then
    update public.netrota_sync_conflicts
      set resolved_at = now(), resolved_version = v_saved_version
    where user_id = v_user and change_id = p_resolves_change_id and resolved_at is null;
  end if;

  return jsonb_build_object('saved', true, 'conflict', false, 'version', v_saved_version, 'duplicate', false);
end;
$function$;

revoke all on function public.netrota_save_studio_state(bigint, jsonb, uuid, text, uuid) from public, anon;
grant execute on function public.netrota_save_studio_state(bigint, jsonb, uuid, text, uuid) to authenticated;

revoke insert, update on public.profiles from anon, authenticated;
grant update (username, display_name, avatar_path, bio, school_grade, is_public, updated_at)
  on public.profiles to authenticated;

alter table public.profiles
  drop constraint if exists profiles_role_allowed_check;
alter table public.profiles
  add constraint profiles_role_allowed_check
  check (role in ('student', 'parent', 'coach', 'admin', 'moderator'));

create table if not exists public.netrota_user_relationships (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  related_user_id uuid not null references auth.users(id) on delete cascade,
  relationship_role text not null check (relationship_role in ('parent', 'coach')),
  status text not null default 'pending' check (status in ('pending', 'active', 'rejected', 'revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  accepted_at timestamptz,
  constraint netrota_relationship_not_self check (student_id <> related_user_id),
  constraint netrota_relationship_unique unique (student_id, related_user_id, relationship_role)
);
create index if not exists netrota_relationship_student_idx
  on public.netrota_user_relationships(student_id, status);
create index if not exists netrota_relationship_related_idx
  on public.netrota_user_relationships(related_user_id, status);
alter table public.netrota_user_relationships enable row level security;

drop policy if exists netrota_relationship_participant_read on public.netrota_user_relationships;
create policy netrota_relationship_participant_read
  on public.netrota_user_relationships for select to authenticated
  using ((select auth.uid()) in (student_id, related_user_id));

drop policy if exists netrota_relationship_role_request on public.netrota_user_relationships;
create policy netrota_relationship_role_request
  on public.netrota_user_relationships for insert to authenticated
  with check (
    related_user_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.profiles p
      where p.user_id = (select auth.uid())
        and p.role = relationship_role
        and p.role in ('parent', 'coach')
    )
  );

drop policy if exists netrota_relationship_student_response on public.netrota_user_relationships;
create policy netrota_relationship_student_response
  on public.netrota_user_relationships for update to authenticated
  using (student_id = (select auth.uid()) and status = 'pending')
  with check (student_id = (select auth.uid()) and status in ('active', 'rejected'));

revoke all on public.netrota_user_relationships from anon, authenticated;
grant select on public.netrota_user_relationships to authenticated;
grant insert (student_id, related_user_id, relationship_role, status) on public.netrota_user_relationships to authenticated;
grant update (status, updated_at, accepted_at) on public.netrota_user_relationships to authenticated;

comment on table public.netrota_studio_state_revisions is 'Append-only versioned snapshots used for sync recovery.';
comment on table public.netrota_sync_conflicts is 'Preserves both local and remote snapshots when optimistic sync detects a stale device.';
comment on table public.netrota_user_relationships is 'Bilateral parent/coach-to-student relationship requests; role is assigned server-side.';
