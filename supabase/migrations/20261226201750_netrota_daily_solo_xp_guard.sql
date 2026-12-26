-- Prevent farming solo-game leaderboard XP by spoofing client-reported scores.
-- Award one fixed participation reward per game type per Istanbul calendar day.
create unique index if not exists netrota_game_results_daily_type_unique
on public.netrota_game_results (
  user_id,
  game_type,
  ((created_at at time zone 'Europe/Istanbul')::date)
);

create or replace function public.netrota_record_game_result(
  p_game_type text, p_session_id uuid, p_correct integer, p_total integer
) returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_points integer := 5;
  v_id uuid;
  v_local_day text;
  v_day_start timestamptz;
begin
  if v_user is null then raise exception 'Bu işlem için giriş yapmalısın.'; end if;
  if p_game_type not in ('yazar-eser','kronoloji','kavram','harita') then raise exception 'Geçersiz oyun türü.'; end if;
  if p_session_id is null or p_total < 1 or p_total > 20 or p_correct < 0 or p_correct > p_total then
    raise exception 'Oyun sonucu geçersiz.';
  end if;

  v_local_day := to_char(now() at time zone 'Europe/Istanbul','YYYY-MM-DD');
  v_day_start := (v_local_day::date::timestamp at time zone 'Europe/Istanbul');
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || p_game_type || ':' || v_local_day, 0));

  if exists (
    select 1 from public.netrota_game_results r
    where r.user_id = v_user
      and r.game_type = p_game_type
      and r.created_at >= v_day_start
      and r.created_at < v_day_start + interval '1 day'
  ) then
    return jsonb_build_object('duplicate', true, 'points', 0, 'message', 'Bu oyun türü için bugünkü XP zaten alındı.');
  end if;

  insert into public.netrota_game_results(user_id,session_id,game_type,correct_count,total_count,points)
  values (v_user,p_session_id,p_game_type,p_correct,p_total,v_points)
  on conflict do nothing
  returning id into v_id;

  if v_id is null then
    return jsonb_build_object('duplicate',true,'points',0);
  end if;

  insert into public.netrota_point_events(user_id,source_type,source_id,points)
  values (v_user,'game',v_id,v_points)
  on conflict (user_id,source_type,source_id) do nothing;

  insert into public.netrota_user_badges(user_id,badge_key)
  values (v_user,'first-game') on conflict do nothing;

  if (select count(distinct game_type) from public.netrota_game_results where user_id=v_user) >= 4 then
    insert into public.netrota_user_badges(user_id,badge_key)
    values (v_user,'four-games') on conflict do nothing;
  end if;
  if (select count(*) from public.netrota_game_results where user_id=v_user) >= 10 then
    insert into public.netrota_user_badges(user_id,badge_key)
    values (v_user,'ten-games') on conflict do nothing;
  end if;

  return jsonb_build_object('duplicate',false,'points',v_points,'correct',p_correct,'total',p_total);
end;
$$;
revoke all on function public.netrota_record_game_result(text,uuid,integer,integer) from public,anon;
grant execute on function public.netrota_record_game_result(text,uuid,integer,integer) to authenticated;