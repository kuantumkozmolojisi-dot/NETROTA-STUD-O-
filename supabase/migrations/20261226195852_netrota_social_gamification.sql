-- NetRota social, games and gamification base schema.
-- Answer keys are moved to the private schema by the following security migration.

create table if not exists public.netrota_friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(user_id) on delete cascade,
  recipient_id uuid not null references public.profiles(user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint netrota_friend_not_self check (requester_id <> recipient_id)
);
create unique index if not exists netrota_friend_pair_active_idx
  on public.netrota_friend_requests (least(requester_id, recipient_id), greatest(requester_id, recipient_id))
  where status in ('pending','accepted');

create table if not exists public.netrota_duels (
  id uuid primary key default gen_random_uuid(),
  challenger_id uuid not null references public.profiles(user_id) on delete cascade,
  opponent_id uuid not null references public.profiles(user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','active','completed','declined')),
  question_set jsonb not null check (jsonb_typeof(question_set) = 'array' and jsonb_array_length(question_set) between 1 and 10),
  challenger_score integer not null default 0 check (challenger_score >= 0),
  opponent_score integer not null default 0 check (opponent_score >= 0),
  winner_id uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint netrota_duel_not_self check (challenger_id <> opponent_id)
);
create index if not exists netrota_duels_challenger_idx on public.netrota_duels(challenger_id, created_at desc);
create index if not exists netrota_duels_opponent_idx on public.netrota_duels(opponent_id, created_at desc);

create table if not exists public.netrota_duel_answers (
  id uuid primary key default gen_random_uuid(),
  duel_id uuid not null references public.netrota_duels(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  question_index integer not null check (question_index >= 0),
  selected_index integer not null check (selected_index >= 0),
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  unique (duel_id, user_id, question_index)
);
create index if not exists netrota_duel_answers_match_idx on public.netrota_duel_answers(duel_id);

create table if not exists public.netrota_competition_rooms (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique check (invite_code ~ '^[A-Z0-9]{6}$'),
  title text not null check (char_length(title) between 3 and 60),
  host_id uuid not null references public.profiles(user_id) on delete cascade,
  max_players integer not null default 8 check (max_players between 2 and 8),
  status text not null default 'waiting' check (status in ('waiting','running','completed','cancelled')),
  question_set jsonb not null check (jsonb_typeof(question_set) = 'array' and jsonb_array_length(question_set) between 1 and 10),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);
create index if not exists netrota_rooms_status_idx on public.netrota_competition_rooms(status, created_at desc);

create table if not exists public.netrota_room_members (
  room_id uuid not null references public.netrota_competition_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  score integer not null default 0 check (score >= 0),
  answered_count integer not null default 0 check (answered_count >= 0),
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.netrota_room_answers (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.netrota_competition_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  question_index integer not null check (question_index >= 0),
  selected_index integer not null check (selected_index >= 0),
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  unique (room_id, user_id, question_index)
);
create index if not exists netrota_room_answers_room_idx on public.netrota_room_answers(room_id);

create table if not exists public.netrota_study_groups (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 60),
  description text not null default '' check (char_length(description) <= 500),
  owner_id uuid not null references public.profiles(user_id) on delete cascade,
  invite_code text not null unique check (invite_code ~ '^[A-Z0-9]{6}$'),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists netrota_study_groups_created_idx on public.netrota_study_groups(created_at desc);

create table if not exists public.netrota_study_group_members (
  group_id uuid not null references public.netrota_study_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.netrota_study_group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.netrota_study_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists netrota_group_messages_idx on public.netrota_study_group_messages(group_id, created_at);

create table if not exists public.netrota_game_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  session_id uuid not null,
  game_type text not null check (game_type in ('yazar-eser','kronoloji','kavram','harita')),
  correct_count integer not null check (correct_count >= 0),
  total_count integer not null check (total_count between 1 and 20 and correct_count <= total_count),
  points integer not null check (points >= 0 and points <= 205),
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);
create index if not exists netrota_game_results_user_date_idx on public.netrota_game_results(user_id, created_at desc);

create table if not exists public.netrota_point_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  source_type text not null check (source_type in ('game','duel','room','event')),
  source_id uuid not null,
  points integer not null check (points between 0 and 1000),
  created_at timestamptz not null default now(),
  unique (user_id, source_type, source_id)
);
create index if not exists netrota_point_events_date_idx on public.netrota_point_events(created_at desc);
create index if not exists netrota_point_events_user_date_idx on public.netrota_point_events(user_id, created_at desc);

create table if not exists public.netrota_user_badges (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  badge_key text not null check (badge_key in ('first-game','100-xp','four-games','ten-games')),
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_key)
);

create table if not exists public.netrota_event_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  event_key text not null,
  period_key text not null,
  created_at timestamptz not null default now(),
  unique (user_id, event_key, period_key)
);

create table if not exists public.netrota_arena_events (
  event_key text primary key,
  title text not null,
  description text not null,
  cadence text not null check (cadence in ('daily','weekly')),
  is_active boolean not null default true
);
insert into public.netrota_arena_events(event_key,title,description,cadence) values
 ('daily-quiz','Günün 5 sorusu','Beş soruluk mini oyunlardan birini tamamla ve günlük hedefini işaretle.','daily'),
 ('weekly-history','Haftalık kronoloji ligi','Tarihî olayları sırala; haftalık puan tablosunda yüksel.','weekly'),
 ('weekly-literature','Yazar–eser maratonu','Edebiyat eşleştirmelerinde doğruluk oranını geliştir.','weekly'),
 ('weekly-map','Harita keşif görevi','Türkiye haritasındaki şehirleri konumlarıyla öğren.','weekly')
on conflict (event_key) do update set title = excluded.title, description = excluded.description, cadence = excluded.cadence;

alter table public.netrota_friend_requests enable row level security;
alter table public.netrota_duels enable row level security;
alter table public.netrota_duel_answers enable row level security;
alter table public.netrota_competition_rooms enable row level security;
alter table public.netrota_room_members enable row level security;
alter table public.netrota_room_answers enable row level security;
alter table public.netrota_study_groups enable row level security;
alter table public.netrota_study_group_members enable row level security;
alter table public.netrota_study_group_messages enable row level security;
alter table public.netrota_game_results enable row level security;
alter table public.netrota_point_events enable row level security;
alter table public.netrota_user_badges enable row level security;
alter table public.netrota_event_checkins enable row level security;
alter table public.netrota_arena_events enable row level security;

create policy "netrota_friend_participant_read" on public.netrota_friend_requests
  for select to authenticated using ((select auth.uid()) in (requester_id, recipient_id));
create policy "netrota_friend_request_create" on public.netrota_friend_requests
  for insert to authenticated with check (requester_id = (select auth.uid()) and recipient_id <> (select auth.uid()));
create policy "netrota_friend_recipient_update" on public.netrota_friend_requests
  for update to authenticated using (recipient_id = (select auth.uid()) and status = 'pending')
  with check (recipient_id = (select auth.uid()) and status in ('accepted','declined'));

create policy "netrota_duel_participant_read" on public.netrota_duels
  for select to authenticated using ((select auth.uid()) in (challenger_id, opponent_id));
create policy "netrota_duel_challenge_create" on public.netrota_duels
  for insert to authenticated with check (challenger_id = (select auth.uid()) and opponent_id <> (select auth.uid()));
create policy "netrota_duel_opponent_respond" on public.netrota_duels
  for update to authenticated using (opponent_id = (select auth.uid()) and status = 'pending')
  with check (opponent_id = (select auth.uid()) and status in ('active','declined'));

create policy "netrota_duel_answers_participant_read" on public.netrota_duel_answers
  for select to authenticated using (exists (
    select 1 from public.netrota_duels d where d.id = duel_id
      and (select auth.uid()) in (d.challenger_id, d.opponent_id)
  ));

create policy "netrota_rooms_authenticated_read" on public.netrota_competition_rooms
  for select to authenticated using (true);
create policy "netrota_room_host_create" on public.netrota_competition_rooms
  for insert to authenticated with check (host_id = (select auth.uid()));
create policy "netrota_room_host_start" on public.netrota_competition_rooms
  for update to authenticated using (host_id = (select auth.uid()) and status = 'waiting')
  with check (host_id = (select auth.uid()) and status in ('waiting','running'));

create policy "netrota_room_members_read" on public.netrota_room_members
  for select to authenticated using (true);
create policy "netrota_room_member_join" on public.netrota_room_members
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.netrota_competition_rooms r
      where r.id = room_id and r.status = 'waiting'
        and (select count(*) from public.netrota_room_members m where m.room_id = r.id) < r.max_players
    )
  );
create policy "netrota_room_member_leave" on public.netrota_room_members
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "netrota_room_answers_member_read" on public.netrota_room_answers
  for select to authenticated using (exists (
    select 1 from public.netrota_room_members m where m.room_id = room_id and m.user_id = (select auth.uid())
  ));

create policy "netrota_study_groups_public_read" on public.netrota_study_groups
  for select to authenticated using (
    is_public = true or owner_id = (select auth.uid()) or exists (
      select 1 from public.netrota_study_group_members m where m.group_id = id and m.user_id = (select auth.uid())
    )
  );
create policy "netrota_study_groups_owner_create" on public.netrota_study_groups
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "netrota_study_groups_owner_update" on public.netrota_study_groups
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "netrota_group_members_read" on public.netrota_study_group_members
  for select to authenticated using (
    user_id = (select auth.uid()) or exists (
      select 1 from public.netrota_study_groups g where g.id = group_id and g.is_public = true
    )
  );
create policy "netrota_group_member_join" on public.netrota_study_group_members
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.netrota_study_groups g where g.id = group_id and g.is_public = true
    )
  );
create policy "netrota_group_member_leave" on public.netrota_study_group_members
  for delete to authenticated using (user_id = (select auth.uid()) or role = 'owner');

create policy "netrota_group_messages_member_read" on public.netrota_study_group_messages
  for select to authenticated using (exists (
    select 1 from public.netrota_study_group_members m where m.group_id = group_id and m.user_id = (select auth.uid())
  ));
create policy "netrota_group_messages_member_insert" on public.netrota_study_group_messages
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.netrota_study_group_members m where m.group_id = group_id and m.user_id = (select auth.uid())
    )
  );
create policy "netrota_group_messages_owner_delete" on public.netrota_study_group_messages
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "netrota_game_results_owner_read" on public.netrota_game_results
  for select to authenticated using (user_id = (select auth.uid()));
create policy "netrota_points_leaderboard_read" on public.netrota_point_events
  for select to authenticated using (true);
create policy "netrota_badges_public_read" on public.netrota_user_badges
  for select to authenticated using (true);
create policy "netrota_event_checkins_owner_read" on public.netrota_event_checkins
  for select to authenticated using (user_id = (select auth.uid()));
create policy "netrota_event_checkins_owner_insert" on public.netrota_event_checkins
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "netrota_arena_events_authenticated_read" on public.netrota_arena_events
  for select to authenticated using (is_active = true);

grant select, insert, update, delete on public.netrota_friend_requests to authenticated;
grant select, insert, update on public.netrota_duels to authenticated;
grant select on public.netrota_duel_answers to authenticated;
grant select, insert, update on public.netrota_competition_rooms to authenticated;
grant select, insert, delete on public.netrota_room_members to authenticated;
grant select on public.netrota_room_answers to authenticated;
grant select, insert, update on public.netrota_study_groups to authenticated;
grant select, insert, delete on public.netrota_study_group_members to authenticated;
grant select, insert, delete on public.netrota_study_group_messages to authenticated;
grant select on public.netrota_game_results to authenticated;
grant select on public.netrota_point_events to authenticated;
grant select on public.netrota_user_badges to authenticated;
grant select, insert on public.netrota_event_checkins to authenticated;
grant select on public.netrota_arena_events to authenticated;

create or replace function public.netrota_record_game_result(
  p_game_type text, p_session_id uuid, p_correct integer, p_total integer
) returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_points integer;
  v_id uuid;
begin
  if v_user is null then raise exception 'Bu işlem için giriş yapmalısın.'; end if;
  if p_game_type not in ('yazar-eser','kronoloji','kavram','harita') then raise exception 'Geçersiz oyun türü.'; end if;
  if p_session_id is null or p_total < 1 or p_total > 20 or p_correct < 0 or p_correct > p_total then
    raise exception 'Oyun sonucu geçersiz.';
  end if;
  v_points := (p_correct * 10) + 5;
  insert into public.netrota_game_results(user_id, session_id, game_type, correct_count, total_count, points)
  values (v_user, p_session_id, p_game_type, p_correct, p_total, v_points)
  on conflict (user_id, session_id) do nothing
  returning id into v_id;
  if v_id is null then return jsonb_build_object('duplicate', true, 'points', 0); end if;

  insert into public.netrota_point_events(user_id, source_type, source_id, points)
  values (v_user, 'game', v_id, v_points);

  insert into public.netrota_user_badges(user_id, badge_key)
  values (v_user, 'first-game') on conflict do nothing;
  if (select coalesce(sum(points),0) from public.netrota_game_results where user_id = v_user) >= 100 then
    insert into public.netrota_user_badges(user_id, badge_key) values (v_user, '100-xp') on conflict do nothing;
  end if;
  if (select count(distinct game_type) from public.netrota_game_results where user_id = v_user) >= 4 then
    insert into public.netrota_user_badges(user_id, badge_key) values (v_user, 'four-games') on conflict do nothing;
  end if;
  if (select count(*) from public.netrota_game_results where user_id = v_user) >= 10 then
    insert into public.netrota_user_badges(user_id, badge_key) values (v_user, 'ten-games') on conflict do nothing;
  end if;
  return jsonb_build_object('duplicate', false, 'points', v_points, 'correct', p_correct, 'total', p_total);
end;
$$;
revoke all on function public.netrota_record_game_result(text,uuid,integer,integer) from public;
grant execute on function public.netrota_record_game_result(text,uuid,integer,integer) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_friend_requests') then alter publication supabase_realtime add table public.netrota_friend_requests; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_duels') then alter publication supabase_realtime add table public.netrota_duels; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_duel_answers') then alter publication supabase_realtime add table public.netrota_duel_answers; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_competition_rooms') then alter publication supabase_realtime add table public.netrota_competition_rooms; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_room_members') then alter publication supabase_realtime add table public.netrota_room_members; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_room_answers') then alter publication supabase_realtime add table public.netrota_room_answers; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_study_group_messages') then alter publication supabase_realtime add table public.netrota_study_group_messages; end if;
  end if;
end $$;