CREATE OR REPLACE FUNCTION public.netrota_create_duel(p_opponent_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_row record;
  v_options text[];
  v_public_set jsonb := '[]'::jsonb;
  v_keys integer[] := array[]::integer[];
  v_explanations text[] := array[]::text[];
  v_count integer := 0;
  v_i integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  if p_opponent_id is null or p_opponent_id = v_user then raise exception 'Geçerli bir rakip seç.'; end if;
  if not exists (
    select 1 from public.netrota_friend_requests f
    where f.status = 'accepted'
      and ((f.requester_id = v_user and f.recipient_id = p_opponent_id)
        or (f.requester_id = p_opponent_id and f.recipient_id = v_user))
  ) then raise exception 'Yalnızca arkadaş listendeki bir öğrenciye düello gönderebilirsin.'; end if;

  for v_row in
    select id, prompt, correct_answer, explanation
    from private.netrota_match_question_bank
    where game_type = 'yazar-eser' and enabled
    order by random()
    limit 5
  loop
    select array_agg(wrong.value order by random()) into v_options
    from (
      select correct_answer as value
      from private.netrota_match_question_bank
      where game_type = 'yazar-eser' and enabled and id <> v_row.id
      order by random()
      limit 3
    ) wrong;
    v_options := array_append(v_options, v_row.correct_answer);
    select array_agg(shuffled.option_value order by random()) into v_options
    from unnest(v_options) as shuffled(option_value);

    v_public_set := v_public_set || jsonb_build_array(jsonb_build_object(
      'prompt', v_row.prompt,
      'options', to_jsonb(v_options)
    ));
    v_keys := array_append(v_keys, array_position(v_options, v_row.correct_answer) - 1);
    v_explanations := array_append(v_explanations, v_row.explanation);
    v_count := v_count + 1;
  end loop;

  if v_count <> 5 then raise exception 'Düello soru havuzu yeterli değil.'; end if;

  insert into public.netrota_duels(challenger_id, opponent_id, status, question_set)
  values (v_user, p_opponent_id, 'pending', v_public_set)
  returning id into v_id;

  for v_i in 1..v_count loop
    insert into private.netrota_match_answer_keys(match_type,match_id,question_index,correct_index,explanation)
    values ('duel',v_id,v_i-1,v_keys[v_i],v_explanations[v_i]);
  end loop;
  return v_id;
end;
$function$


CREATE OR REPLACE FUNCTION public.netrota_create_room(p_title text, p_invite_code text, p_max_players integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_row record;
  v_options text[];
  v_public_set jsonb := '[]'::jsonb;
  v_keys integer[] := array[]::integer[];
  v_explanations text[] := array[]::text[];
  v_count integer := 0;
  v_i integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  if char_length(trim(p_title)) not between 3 and 60 then raise exception 'Oda adı 3–60 karakter olmalı.'; end if;
  if p_invite_code !~ '^[A-Z0-9]{6}$' then raise exception 'Davet kodu geçersiz.'; end if;
  if p_max_players < 2 or p_max_players > 8 then raise exception 'Oyuncu sayısı 2–8 arasında olmalı.'; end if;

  for v_row in
    select id, prompt, correct_answer, explanation
    from private.netrota_match_question_bank
    where game_type = 'kavram' and enabled
    order by random()
    limit 5
  loop
    select array_agg(wrong.value order by random()) into v_options
    from (
      select correct_answer as value
      from private.netrota_match_question_bank
      where game_type = 'kavram' and enabled and id <> v_row.id
      order by random()
      limit 3
    ) wrong;
    v_options := array_append(v_options, v_row.correct_answer);
    select array_agg(shuffled.option_value order by random()) into v_options
    from unnest(v_options) as shuffled(option_value);

    v_public_set := v_public_set || jsonb_build_array(jsonb_build_object(
      'prompt', v_row.prompt,
      'options', to_jsonb(v_options)
    ));
    v_keys := array_append(v_keys, array_position(v_options, v_row.correct_answer) - 1);
    v_explanations := array_append(v_explanations, v_row.explanation);
    v_count := v_count + 1;
  end loop;

  if v_count <> 5 then raise exception 'Yarışma soru havuzu yeterli değil.'; end if;

  insert into public.netrota_competition_rooms(invite_code,title,host_id,max_players,status,question_set)
  values (p_invite_code,trim(p_title),v_user,p_max_players,'waiting',v_public_set)
  returning id into v_id;

  insert into public.netrota_room_members(room_id,user_id) values (v_id,v_user);
  for v_i in 1..v_count loop
    insert into private.netrota_match_answer_keys(match_type,match_id,question_index,correct_index,explanation)
    values ('room',v_id,v_i-1,v_keys[v_i],v_explanations[v_i]);
  end loop;
  return v_id;
end;
$function$


CREATE OR REPLACE FUNCTION public.netrota_submit_duel_answer(p_duel_id uuid, p_question_index integer, p_selected_index integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  v_user uuid := auth.uid();
  v_duel public.netrota_duels%rowtype;
  v_question jsonb;
  v_correct integer;
  v_explanation text;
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
  if not found or v_user not in (v_duel.challenger_id,v_duel.opponent_id) then raise exception 'Düello bulunamadı.'; end if;
  if v_duel.status <> 'active' then raise exception 'Düello şu anda cevap kabul etmiyor.'; end if;
  v_total := jsonb_array_length(v_duel.question_set);
  if p_question_index < 0 or p_question_index >= v_total then raise exception 'Soru numarası geçersiz.'; end if;
  v_question := v_duel.question_set -> p_question_index;
  select correct_index, explanation into v_correct, v_explanation
  from private.netrota_match_answer_keys
  where match_type='duel' and match_id=p_duel_id and question_index=p_question_index;
  if not found then raise exception 'Düello cevap anahtarı bulunamadı.'; end if;
  if p_selected_index < 0 or p_selected_index >= jsonb_array_length(v_question -> 'options') then raise exception 'Seçenek geçersiz.'; end if;
  v_is_correct := p_selected_index = v_correct;

  insert into public.netrota_duel_answers(duel_id,user_id,question_index,selected_index,is_correct)
  values (p_duel_id,v_user,p_question_index,p_selected_index,v_is_correct)
  on conflict (duel_id,user_id,question_index) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then raise exception 'Bu soruya daha önce cevap verdin.'; end if;

  select count(*) filter (where user_id=v_duel.challenger_id and is_correct),
         count(*) filter (where user_id=v_duel.opponent_id and is_correct),
         count(*) filter (where user_id=v_duel.challenger_id),
         count(*) filter (where user_id=v_duel.opponent_id)
  into v_challenger_score,v_opponent_score,v_challenger_done,v_opponent_done
  from public.netrota_duel_answers where duel_id=p_duel_id;

  v_winner := case when v_challenger_done >= v_total and v_opponent_done >= v_total
    then case when v_challenger_score > v_opponent_score then v_duel.challenger_id
              when v_opponent_score > v_challenger_score then v_duel.opponent_id else null end
    else null end;

  update public.netrota_duels set challenger_score=v_challenger_score,opponent_score=v_opponent_score,
    status=case when v_challenger_done>=v_total and v_opponent_done>=v_total then 'completed' else status end,
    winner_id=v_winner,
    completed_at=case when v_challenger_done>=v_total and v_opponent_done>=v_total then now() else completed_at end
  where id=p_duel_id;

  if v_challenger_done>=v_total and v_opponent_done>=v_total then
    insert into public.netrota_point_events(user_id,source_type,source_id,points)
    values
      (v_duel.challenger_id,'duel',p_duel_id,case when v_winner=v_duel.challenger_id then 25 when v_winner is null then 15 else 10 end),
      (v_duel.opponent_id,'duel',p_duel_id,case when v_winner=v_duel.opponent_id then 25 when v_winner is null then 15 else 10 end)
    on conflict (user_id,source_type,source_id) do nothing;
  end if;

  return jsonb_build_object('correct',v_is_correct,'explanation',v_explanation,
    'score',case when v_user=v_duel.challenger_id then v_challenger_score else v_opponent_score end,
    'answered',case when v_user=v_duel.challenger_id then v_challenger_done else v_opponent_done end,
    'total',v_total,'status',case when v_challenger_done>=v_total and v_opponent_done>=v_total then 'completed' else 'active' end);
end;
$function$


CREATE OR REPLACE FUNCTION public.netrota_submit_room_answer(p_room_id uuid, p_question_index integer, p_selected_index integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  v_user uuid := auth.uid();
  v_room public.netrota_competition_rooms%rowtype;
  v_question jsonb;
  v_correct integer;
  v_explanation text;
  v_rows integer;
  v_is_correct boolean;
  v_score integer;
  v_answered integer;
  v_total integer;
  v_members integer;
  v_finished integer;
begin
  if v_user is null then raise exception 'Giriş gerekli.'; end if;
  select * into v_room from public.netrota_competition_rooms where id=p_room_id for update;
  if not found or v_room.status <> 'running' then raise exception 'Yarışma odası aktif değil.'; end if;
  if not exists (select 1 from public.netrota_room_members where room_id=p_room_id and user_id=v_user) then raise exception 'Bu odanın üyesi değilsin.'; end if;
  v_total := jsonb_array_length(v_room.question_set);
  if p_question_index<0 or p_question_index>=v_total then raise exception 'Soru numarası geçersiz.'; end if;
  v_question := v_room.question_set -> p_question_index;
  select correct_index,explanation into v_correct,v_explanation
  from private.netrota_match_answer_keys
  where match_type='room' and match_id=p_room_id and question_index=p_question_index;
  if not found then raise exception 'Yarışma cevap anahtarı bulunamadı.'; end if;
  if p_selected_index<0 or p_selected_index>=jsonb_array_length(v_question -> 'options') then raise exception 'Seçenek geçersiz.'; end if;
  v_is_correct := p_selected_index=v_correct;

  insert into public.netrota_room_answers(room_id,user_id,question_index,selected_index,is_correct)
  values (p_room_id,v_user,p_question_index,p_selected_index,v_is_correct)
  on conflict (room_id,user_id,question_index) do nothing;
  get diagnostics v_rows=row_count;
  if v_rows=0 then raise exception 'Bu soruya daha önce cevap verdin.'; end if;

  select count(*) filter (where is_correct),count(*) into v_score,v_answered
  from public.netrota_room_answers where room_id=p_room_id and user_id=v_user;
  update public.netrota_room_members set score=v_score,answered_count=v_answered
  where room_id=p_room_id and user_id=v_user;

  select count(*) into v_members from public.netrota_room_members where room_id=p_room_id;
  select count(*) into v_finished from public.netrota_room_members where room_id=p_room_id and answered_count>=v_total;
  if v_members>=2 and v_finished=v_members then
    update public.netrota_competition_rooms set status='completed',completed_at=now() where id=p_room_id;
    insert into public.netrota_point_events(user_id,source_type,source_id,points)
    select m.user_id,'room',p_room_id,
      case when m.score=(select max(m2.score) from public.netrota_room_members m2 where m2.room_id=p_room_id) then 20 else 10 end
    from public.netrota_room_members m where m.room_id=p_room_id
    on conflict (user_id,source_type,source_id) do nothing;
  end if;

  return jsonb_build_object('correct',v_is_correct,'explanation',v_explanation,'score',v_score,'answered',v_answered,'total',v_total);
end;
$function$

revoke all on function public.netrota_create_duel(uuid) from public,anon;
grant execute on function public.netrota_create_duel(uuid) to authenticated;
revoke all on function public.netrota_create_room(text,text,integer) from public,anon;
grant execute on function public.netrota_create_room(text,text,integer) to authenticated;
revoke all on function public.netrota_submit_duel_answer(uuid,integer,integer) from public,anon;
grant execute on function public.netrota_submit_duel_answer(uuid,integer,integer) to authenticated;
revoke all on function public.netrota_submit_room_answer(uuid,integer,integer) from public,anon;
grant execute on function public.netrota_submit_room_answer(uuid,integer,integer) to authenticated;