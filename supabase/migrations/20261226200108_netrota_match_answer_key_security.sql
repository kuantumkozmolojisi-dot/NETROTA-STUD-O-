-- Move competitive answer keys out of public rows and validate all answers on the server.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.netrota_match_answer_keys (
  match_type text not null check (match_type in ('duel','room')),
  match_id uuid not null,
  question_index integer not null check (question_index >= 0),
  correct_index integer not null check (correct_index >= 0),
  primary key (match_type, match_id, question_index)
);
alter table private.netrota_match_answer_keys enable row level security;
revoke all on private.netrota_match_answer_keys from public, anon, authenticated;

create or replace function public.netrota_create_duel(
  p_opponent_id uuid, p_question_set jsonb, p_answer_keys jsonb
) returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_i integer;
  v_q jsonb;
  v_key integer;
  v_total integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  if p_opponent_id is null or p_opponent_id = v_user then raise exception 'Geçerli bir rakip seç.'; end if;
  if not exists (
    select 1 from public.netrota_friend_requests f
    where f.status = 'accepted'
      and ((f.requester_id = v_user and f.recipient_id = p_opponent_id)
        or (f.requester_id = p_opponent_id and f.recipient_id = v_user))
  ) then raise exception 'Yalnızca arkadaş listendeki bir öğrenciye düello gönderebilirsin.'; end if;
  if jsonb_typeof(p_question_set) <> 'array' or jsonb_typeof(p_answer_keys) <> 'array' then
    raise exception 'Soru paketi geçersiz.';
  end if;
  v_total := jsonb_array_length(p_question_set);
  if v_total < 1 or v_total > 10 or jsonb_array_length(p_answer_keys) <> v_total then
    raise exception 'Düello soru sayısı geçersiz.';
  end if;

  for v_i in 0..v_total-1 loop
    v_q := p_question_set -> v_i;
    if jsonb_typeof(v_q -> 'options') <> 'array' or jsonb_array_length(v_q -> 'options') < 2
       or coalesce(length(v_q ->> 'prompt'),0) < 5 then
      raise exception 'Düello sorularından biri eksik.';
    end if;
    v_key := (p_answer_keys ->> v_i)::integer;
    if v_key < 0 or v_key >= jsonb_array_length(v_q -> 'options') then
      raise exception 'Düello cevap anahtarı geçersiz.';
    end if;
  end loop;

  insert into public.netrota_duels(challenger_id, opponent_id, status, question_set)
  values (v_user, p_opponent_id, 'pending', p_question_set)
  returning id into v_id;

  for v_i in 0..v_total-1 loop
    insert into private.netrota_match_answer_keys(match_type, match_id, question_index, correct_index)
    values ('duel', v_id, v_i, (p_answer_keys ->> v_i)::integer);
  end loop;
  return v_id;
end;
$$;
revoke all on function public.netrota_create_duel(uuid,jsonb,jsonb) from public;
grant execute on function public.netrota_create_duel(uuid,jsonb,jsonb) to authenticated;

create or replace function public.netrota_create_room(
  p_title text, p_invite_code text, p_max_players integer, p_question_set jsonb, p_answer_keys jsonb
) returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_i integer;
  v_q jsonb;
  v_key integer;
  v_total integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  if char_length(trim(p_title)) not between 3 and 60 then raise exception 'Oda adı 3–60 karakter olmalı.'; end if;
  if p_invite_code !~ '^[A-Z0-9]{6}$' then raise exception 'Davet kodu geçersiz.'; end if;
  if p_max_players < 2 or p_max_players > 8 then raise exception 'Oyuncu sayısı 2–8 arasında olmalı.'; end if;
  if jsonb_typeof(p_question_set) <> 'array' or jsonb_typeof(p_answer_keys) <> 'array' then
    raise exception 'Soru paketi geçersiz.';
  end if;
  v_total := jsonb_array_length(p_question_set);
  if v_total < 1 or v_total > 10 or jsonb_array_length(p_answer_keys) <> v_total then
    raise exception 'Yarışma soru sayısı geçersiz.';
  end if;

  for v_i in 0..v_total-1 loop
    v_q := p_question_set -> v_i;
    if jsonb_typeof(v_q -> 'options') <> 'array' or jsonb_array_length(v_q -> 'options') < 2
       or coalesce(length(v_q ->> 'prompt'),0) < 5 then
      raise exception 'Yarışma sorularından biri eksik.';
    end if;
    v_key := (p_answer_keys ->> v_i)::integer;
    if v_key < 0 or v_key >= jsonb_array_length(v_q -> 'options') then
      raise exception 'Yarışma cevap anahtarı geçersiz.';
    end if;
  end loop;

  insert into public.netrota_competition_rooms(invite_code, title, host_id, max_players, status, question_set)
  values (p_invite_code, trim(p_title), v_user, p_max_players, 'waiting', p_question_set)
  returning id into v_id;

  insert into public.netrota_room_members(room_id, user_id) values (v_id, v_user);
  for v_i in 0..v_total-1 loop
    insert into private.netrota_match_answer_keys(match_type, match_id, question_index, correct_index)
    values ('room', v_id, v_i, (p_answer_keys ->> v_i)::integer);
  end loop;
  return v_id;
end;
$$;
revoke all on function public.netrota_create_room(text,text,integer,jsonb,jsonb) from public;
grant execute on function public.netrota_create_room(text,text,integer,jsonb,jsonb) to authenticated;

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

  return jsonb_build_object('correct', v_is_correct, 'score', case when v_user = v_duel.challenger_id then v_challenger_score else v_opponent_score end,
    'answered', case when v_user = v_duel.challenger_id then v_challenger_done else v_opponent_done end,
    'total', v_total, 'status', case when v_challenger_done >= v_total and v_opponent_done >= v_total then 'completed' else 'active' end);
end;
$$;
revoke all on function public.netrota_submit_duel_answer(uuid,integer,integer) from public;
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
  end if;

  return jsonb_build_object('correct', v_is_correct, 'score', v_score, 'answered', v_answered, 'total', v_total);
end;
$$;
revoke all on function public.netrota_submit_room_answer(uuid,integer,integer) from public;
grant execute on function public.netrota_submit_room_answer(uuid,integer,integer) to authenticated;