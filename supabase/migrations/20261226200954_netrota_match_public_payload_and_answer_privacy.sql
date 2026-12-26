-- Strip answer/explanation fields before storing public competitive question payloads.
-- Correct indices remain in private.netrota_match_answer_keys.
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
  v_public_set jsonb;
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

  select jsonb_agg(jsonb_build_object('prompt', q.value -> 'prompt', 'options', q.value -> 'options') order by q.ordinality)
    into v_public_set
  from jsonb_array_elements(p_question_set) with ordinality as q(value, ordinality);

  insert into public.netrota_duels(challenger_id, opponent_id, status, question_set)
  values (v_user, p_opponent_id, 'pending', v_public_set)
  returning id into v_id;

  for v_i in 0..v_total-1 loop
    insert into private.netrota_match_answer_keys(match_type, match_id, question_index, correct_index)
    values ('duel', v_id, v_i, (p_answer_keys ->> v_i)::integer);
  end loop;
  return v_id;
end;
$$;
revoke all on function public.netrota_create_duel(uuid,jsonb,jsonb) from public, anon;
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
  v_public_set jsonb;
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

  select jsonb_agg(jsonb_build_object('prompt', q.value -> 'prompt', 'options', q.value -> 'options') order by q.ordinality)
    into v_public_set
  from jsonb_array_elements(p_question_set) with ordinality as q(value, ordinality);

  insert into public.netrota_competition_rooms(invite_code, title, host_id, max_players, status, question_set)
  values (p_invite_code, trim(p_title), v_user, p_max_players, 'waiting', v_public_set)
  returning id into v_id;

  insert into public.netrota_room_members(room_id, user_id) values (v_id, v_user);
  for v_i in 0..v_total-1 loop
    insert into private.netrota_match_answer_keys(match_type, match_id, question_index, correct_index)
    values ('room', v_id, v_i, (p_answer_keys ->> v_i)::integer);
  end loop;
  return v_id;
end;
$$;
revoke all on function public.netrota_create_room(text,text,integer,jsonb,jsonb) from public, anon;
grant execute on function public.netrota_create_room(text,text,integer,jsonb,jsonb) to authenticated;

drop policy if exists "netrota_duel_answers_participant_read" on public.netrota_duel_answers;
create policy "netrota_duel_answers_participant_read" on public.netrota_duel_answers
  for select to authenticated using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.netrota_duels d
      where d.id = netrota_duel_answers.duel_id
        and (select auth.uid()) in (d.challenger_id, d.opponent_id)
    )
  );

drop policy if exists "netrota_room_answers_member_read" on public.netrota_room_answers;
create policy "netrota_room_answers_member_read" on public.netrota_room_answers
  for select to authenticated using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.netrota_room_members m
      where m.room_id = netrota_room_answers.room_id and m.user_id = (select auth.uid())
    )
  );