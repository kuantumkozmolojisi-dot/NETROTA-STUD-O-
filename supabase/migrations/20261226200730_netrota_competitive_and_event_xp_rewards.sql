-- Reward duel/room outcomes and daily/weekly event check-ins with leaderboard XP.
create or replace function public.netrota_submit_duel_answer(
  p_duel_id uuid, p_question_index integer, p_selected_index integer
) returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_duel public.netrota_duels%rowtype;
  v_question jsonb;
  v_correct integer;
  v_rows integer;
  v_challenger_score integer;
  v_opponent_score integer;
  v_challenger_done integer;
  v_opponent_done integer;
  v_total integer;
  v_is_correct boolean;
  v_winner uuid;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  select * into v_duel from public.netrota_duels where id = p_duel_id for update;
  if not found or v_user not in (v_duel.challenger_id, v_duel.opponent_id) then raise exception 'Düello bulunamadı.'; end if;
  if v_duel.status <> 'active' then raise exception 'Düello şu anda cevap kabul etmiyor.'; end if;
  v_total := jsonb_array_length(v_duel.question_set);
  if p_question_index < 0 or p_question_index >= v_total then raise exception 'Soru numarası geçersiz.'; end if;
  v_question := v_duel.question_set -> p_question_index;
  select correct_index into v_correct from private.netrota_match_answer_keys
   where match_type = 'duel' and match_id = p_duel_id and question_index = p_question_index;
  if not found then raise exception 'Düello cevap anahtarı bulunamadı.'; end if;
  if p_selected_index < 0 or p_selected_index >= jsonb_array_length(v_question -> 'options') then raise exception 'Seçenek geçersiz.'; end if;
  v_is_correct := p_selected_index = v_correct;

  insert into public.netrota_duel_answers(duel_id, user_id, question_index, selected_index, is_correct)
  values (p_duel_id, v_user, p_question_index, p_selected_index, v_is_correct)
  on conflict (duel_id, user_id, question_index) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then raise exception 'Bu soruya daha önce cevap verdin.'; end if;

  select count(*) filter (where user_id = v_duel.challenger_id and is_correct),
         count(*) filter (where user_id = v_duel.opponent_id and is_correct),
         count(*) filter (where user_id = v_duel.challenger_id),
         count(*) filter (where user_id = v_duel.opponent_id)
    into v_challenger_score, v_opponent_score, v_challenger_done, v_opponent_done
    from public.netrota_duel_answers where duel_id = p_duel_id;

  v_winner := case when v_challenger_done >= v_total and v_opponent_done >= v_total
    then case when v_challenger_score > v_opponent_score then v_duel.challenger_id
              when v_opponent_score > v_challenger_score then v_duel.opponent_id else null end
    else null end;

  update public.netrota_duels set
    challenger_score = v_challenger_score,
    opponent_score = v_opponent_score,
    status = case when v_challenger_done >= v_total and v_opponent_done >= v_total then 'completed' else status end,
    winner_id = v_winner,
    completed_at = case when v_challenger_done >= v_total and v_opponent_done >= v_total then now() else completed_at end
  where id = p_duel_id;

  if v_challenger_done >= v_total and v_opponent_done >= v_total then
    insert into public.netrota_point_events(user_id, source_type, source_id, points)
    values
      (v_duel.challenger_id, 'duel', p_duel_id,
        case when v_winner = v_duel.challenger_id then 25 when v_winner is null then 15 else 10 end),
      (v_duel.opponent_id, 'duel', p_duel_id,
        case when v_winner = v_duel.opponent_id then 25 when v_winner is null then 15 else 10 end)
    on conflict (user_id, source_type, source_id) do nothing;
  end if;

  return jsonb_build_object('correct', v_is_correct, 'score', case when v_user = v_duel.challenger_id then v_challenger_score else v_opponent_score end,
    'answered', case when v_user = v_duel.challenger_id then v_challenger_done else v_opponent_done end,
    'total', v_total, 'status', case when v_challenger_done >= v_total and v_opponent_done >= v_total then 'completed' else 'active' end);
end;
$$;
revoke all on function public.netrota_submit_duel_answer(uuid,integer,integer) from public, anon;
grant execute on function public.netrota_submit_duel_answer(uuid,integer,integer) to authenticated;

create or replace function public.netrota_submit_room_answer(
  p_room_id uuid, p_question_index integer, p_selected_index integer
) returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_room public.netrota_competition_rooms%rowtype;
  v_question jsonb;
  v_correct integer;
  v_rows integer;
  v_is_correct boolean;
  v_score integer;
  v_answered integer;
  v_total integer;
  v_members integer;
  v_finished integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  select * into v_room from public.netrota_competition_rooms where id = p_room_id for update;
  if not found or v_room.status <> 'running' then raise exception 'Yarışma odası aktif değil.'; end if;
  if not exists (select 1 from public.netrota_room_members where room_id = p_room_id and user_id = v_user) then
    raise exception 'Bu odanın üyesi değilsin.';
  end if;
  v_total := jsonb_array_length(v_room.question_set);
  if p_question_index < 0 or p_question_index >= v_total then raise exception 'Soru numarası geçersiz.'; end if;
  v_question := v_room.question_set -> p_question_index;
  select correct_index into v_correct from private.netrota_match_answer_keys
   where match_type = 'room' and match_id = p_room_id and question_index = p_question_index;
  if not found then raise exception 'Yarışma cevap anahtarı bulunamadı.'; end if;
  if p_selected_index < 0 or p_selected_index >= jsonb_array_length(v_question -> 'options') then raise exception 'Seçenek geçersiz.'; end if;
  v_is_correct := p_selected_index = v_correct;

  insert into public.netrota_room_answers(room_id, user_id, question_index, selected_index, is_correct)
  values (p_room_id, v_user, p_question_index, p_selected_index, v_is_correct)
  on conflict (room_id, user_id, question_index) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then raise exception 'Bu soruya daha önce cevap verdin.'; end if;

  select count(*) filter (where is_correct), count(*) into v_score, v_answered
    from public.netrota_room_answers where room_id = p_room_id and user_id = v_user;
  update public.netrota_room_members set score = v_score, answered_count = v_answered
    where room_id = p_room_id and user_id = v_user;

  select count(*) into v_members from public.netrota_room_members where room_id = p_room_id;
  select count(*) into v_finished from public.netrota_room_members where room_id = p_room_id and answered_count >= v_total;
  if v_members >= 2 and v_finished = v_members then
    update public.netrota_competition_rooms set status = 'completed', completed_at = now() where id = p_room_id;
    insert into public.netrota_point_events(user_id, source_type, source_id, points)
    select m.user_id, 'room', p_room_id,
      case when m.score = (select max(m2.score) from public.netrota_room_members m2 where m2.room_id = p_room_id) then 20 else 10 end
    from public.netrota_room_members m where m.room_id = p_room_id
    on conflict (user_id, source_type, source_id) do nothing;
  end if;

  return jsonb_build_object('correct', v_is_correct, 'score', v_score, 'answered', v_answered, 'total', v_total);
end;
$$;
revoke all on function public.netrota_submit_room_answer(uuid,integer,integer) from public, anon;
grant execute on function public.netrota_submit_room_answer(uuid,integer,integer) to authenticated;

create or replace function private.netrota_award_event_checkin_points()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_points integer;
begin
  select case cadence when 'daily' then 5 when 'weekly' then 15 else 0 end
    into v_points
  from public.netrota_arena_events
  where event_key = new.event_key and is_active = true;
  if v_points is null then raise exception 'Etkinlik aktif değil veya bulunamadı.'; end if;
  insert into public.netrota_point_events(user_id, source_type, source_id, points)
  values (new.user_id, 'event', new.id, v_points)
  on conflict (user_id, source_type, source_id) do nothing;
  return new;
end;
$$;
revoke all on function private.netrota_award_event_checkin_points() from public, anon, authenticated;
drop trigger if exists netrota_event_checkin_award_points on public.netrota_event_checkins;
create trigger netrota_event_checkin_award_points
after insert on public.netrota_event_checkins
for each row execute function private.netrota_award_event_checkin_points();

create or replace function private.netrota_award_total_xp_badge()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
begin
  if (select coalesce(sum(points),0) from public.netrota_point_events where user_id = new.user_id) >= 100 then
    insert into public.netrota_user_badges(user_id, badge_key)
    values (new.user_id, '100-xp') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function private.netrota_award_total_xp_badge() from public, anon, authenticated;
drop trigger if exists netrota_total_xp_badge on public.netrota_point_events;
create trigger netrota_total_xp_badge
after insert on public.netrota_point_events
for each row execute function private.netrota_award_total_xp_badge();

drop policy if exists "netrota_event_checkins_owner_insert" on public.netrota_event_checkins;
create policy "netrota_event_checkins_owner_insert" on public.netrota_event_checkins
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.netrota_arena_events e
      where e.event_key = netrota_event_checkins.event_key
        and e.is_active = true
        and (
          (e.cadence = 'daily' and netrota_event_checkins.period_key = to_char(now() at time zone 'Europe/Istanbul','YYYY-MM-DD'))
          or
          (e.cadence = 'weekly' and netrota_event_checkins.period_key = to_char(now() at time zone 'Europe/Istanbul','IYYY-"W"IW'))
        )
    )
  );