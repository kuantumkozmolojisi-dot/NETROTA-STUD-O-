-- Serialize room joins and starts to enforce room capacity and minimum player count.
create or replace function public.netrota_join_room(p_room_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.netrota_competition_rooms%rowtype;
  v_count integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  select * into v_room
  from public.netrota_competition_rooms
  where id = p_room_id
  for update;
  if not found then raise exception 'Yarışma odası bulunamadı.'; end if;

  if exists (select 1 from public.netrota_room_members where room_id = p_room_id and user_id = v_user) then
    return jsonb_build_object('joined', true, 'already_member', true);
  end if;
  if v_room.status <> 'waiting' then raise exception 'Bu oda artık katılıma açık değil.'; end if;

  select count(*) into v_count from public.netrota_room_members where room_id = p_room_id;
  if v_count >= v_room.max_players then raise exception 'Yarışma odası dolu.'; end if;

  insert into public.netrota_room_members(room_id, user_id) values (p_room_id, v_user);
  return jsonb_build_object('joined', true, 'already_member', false, 'members', v_count + 1);
end;
$$;
revoke all on function public.netrota_join_room(uuid) from public, anon;
grant execute on function public.netrota_join_room(uuid) to authenticated;

create or replace function public.netrota_start_room(p_room_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.netrota_competition_rooms%rowtype;
  v_count integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  select * into v_room
  from public.netrota_competition_rooms
  where id = p_room_id
  for update;
  if not found or v_room.host_id <> v_user then raise exception 'Bu odayı yalnızca kurucusu başlatabilir.'; end if;
  if v_room.status <> 'waiting' then raise exception 'Yarışma zaten başlatılmış veya kapatılmış.'; end if;

  select count(*) into v_count from public.netrota_room_members where room_id = p_room_id;
  if v_count < 2 then raise exception 'Yarışmayı başlatmak için en az iki oyuncu gerekli.'; end if;

  update public.netrota_competition_rooms
  set status = 'running', started_at = now()
  where id = p_room_id;

  return jsonb_build_object('started', true, 'members', v_count);
end;
$$;
revoke all on function public.netrota_start_room(uuid) from public, anon;
grant execute on function public.netrota_start_room(uuid) to authenticated;

revoke insert on public.netrota_room_members from authenticated;
revoke update on public.netrota_competition_rooms from authenticated;
grant select, delete on public.netrota_room_members to authenticated;
grant select on public.netrota_competition_rooms to authenticated;