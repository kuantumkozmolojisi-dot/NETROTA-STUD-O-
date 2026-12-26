create or replace function private.netrota_save_studio_state(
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
  if v_user is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_expected_version < 0 or p_change_id is null or p_app_state is null
     or jsonb_typeof(p_app_state) <> 'object' then
    raise exception 'Invalid sync payload' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  select r.version into v_saved_version
  from public.netrota_studio_state_revisions r
  where r.user_id = v_user and r.change_id = p_change_id;
  if found then
    return jsonb_build_object('saved', true, 'conflict', false, 'version', v_saved_version, 'duplicate', true);
  end if;

  select s.version, s.app_state into v_current_version, v_current_state
  from public.netrota_studio_state s where s.user_id = v_user for update;

  if not found then
    if p_expected_version <> 0 then
      insert into public.netrota_sync_conflicts(user_id,change_id,expected_version,current_version,local_state,remote_state,device_id)
      values (v_user,p_change_id,p_expected_version,0,p_app_state,'{}'::jsonb,p_device_id)
      on conflict (user_id,change_id) do nothing;
      return jsonb_build_object('saved',false,'conflict',true,'current_version',0,'current_app_state','{}'::jsonb);
    end if;
    insert into public.netrota_studio_state(user_id,app_state,updated_at,version,last_change_id)
    values (v_user,p_app_state,now(),1,p_change_id);
    v_saved_version := 1;
  elsif v_current_version <> p_expected_version then
    insert into public.netrota_sync_conflicts(user_id,change_id,expected_version,current_version,local_state,remote_state,device_id)
    values (v_user,p_change_id,p_expected_version,v_current_version,p_app_state,v_current_state,p_device_id)
    on conflict (user_id,change_id) do nothing;
    return jsonb_build_object('saved',false,'conflict',true,'current_version',v_current_version,'current_app_state',v_current_state);
  else
    v_saved_version := v_current_version + 1;
    update public.netrota_studio_state
      set app_state=p_app_state,updated_at=now(),version=v_saved_version,last_change_id=p_change_id
      where user_id=v_user;
  end if;

  insert into public.netrota_studio_state_revisions(user_id,version,change_id,device_id,app_state)
  values (v_user,v_saved_version,p_change_id,left(coalesce(p_device_id,''),120),p_app_state);

  if p_resolves_change_id is not null then
    update public.netrota_sync_conflicts set resolved_at=now(),resolved_version=v_saved_version
    where user_id=v_user and change_id=p_resolves_change_id and resolved_at is null;
  end if;
  return jsonb_build_object('saved',true,'conflict',false,'version',v_saved_version,'duplicate',false);
end;
$function$;

revoke all on function private.netrota_save_studio_state(bigint,jsonb,uuid,text,uuid) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.netrota_save_studio_state(bigint,jsonb,uuid,text,uuid) to authenticated;

create or replace function public.netrota_save_studio_state(
  p_expected_version bigint,
  p_app_state jsonb,
  p_change_id uuid,
  p_device_id text default null,
  p_resolves_change_id uuid default null
) returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.netrota_save_studio_state(
    p_expected_version, p_app_state, p_change_id, p_device_id, p_resolves_change_id
  );
$function$;

revoke all on function public.netrota_save_studio_state(bigint,jsonb,uuid,text,uuid) from public, anon;
grant execute on function public.netrota_save_studio_state(bigint,jsonb,uuid,text,uuid) to authenticated;
