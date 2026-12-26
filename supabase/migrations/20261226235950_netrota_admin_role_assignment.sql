-- Server-only role assignment. Users cannot update profiles.role directly.
create or replace function private.netrota_admin_set_user_role(
  p_user_id uuid,
  p_role text
) returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_actor_role text;
begin
  if v_actor is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_user_id is null or p_role is null or p_role not in ('student','parent','coach','admin','moderator') then
    raise exception 'Invalid user or role' using errcode = '22023';
  end if;

  select p.role into v_actor_role
  from public.profiles p
  where p.user_id = v_actor;

  if v_actor_role is null or v_actor_role not in ('admin','moderator') then
    raise exception 'Staff role required' using errcode = '42501';
  end if;
  if p_role in ('admin','moderator') and v_actor_role <> 'admin' then
    raise exception 'Only an administrator can assign staff roles' using errcode = '42501';
  end if;

  update public.profiles
    set role = p_role, updated_at = now()
  where user_id = p_user_id;
  if not found then raise exception 'Profile not found' using errcode = 'P0002'; end if;
end;
$function$;

revoke all on function private.netrota_admin_set_user_role(uuid,text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.netrota_admin_set_user_role(uuid,text) to authenticated;

create or replace function public.netrota_admin_set_user_role(
  p_user_id uuid,
  p_role text
) returns void
language sql
security invoker
set search_path = ''
as $function$
  select private.netrota_admin_set_user_role(p_user_id, p_role);
$function$;
revoke all on function public.netrota_admin_set_user_role(uuid,text) from public, anon;
grant execute on function public.netrota_admin_set_user_role(uuid,text) to authenticated;

drop policy if exists netrota_relationship_role_request on public.netrota_user_relationships;
create policy netrota_relationship_role_request
  on public.netrota_user_relationships for insert to authenticated
  with check (
    related_user_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.profiles actor
      where actor.user_id = (select auth.uid())
        and actor.role = relationship_role
        and actor.role in ('parent', 'coach')
    )
    and exists (
      select 1 from public.profiles student
      where student.user_id = student_id and student.role = 'student'
    )
  );
