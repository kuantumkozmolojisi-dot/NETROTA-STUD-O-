-- Fix row-scoped membership checks and aggregate leaderboards on the server.
drop policy if exists "netrota_room_answers_member_read" on public.netrota_room_answers;
create policy "netrota_room_answers_member_read" on public.netrota_room_answers
  for select to authenticated using (exists (
    select 1 from public.netrota_room_members m
    where m.room_id = netrota_room_answers.room_id and m.user_id = (select auth.uid())
  ));

drop policy if exists "netrota_group_messages_member_read" on public.netrota_study_group_messages;
create policy "netrota_group_messages_member_read" on public.netrota_study_group_messages
  for select to authenticated using (exists (
    select 1 from public.netrota_study_group_members m
    where m.group_id = netrota_study_group_messages.group_id and m.user_id = (select auth.uid())
  ));

drop policy if exists "netrota_group_messages_member_insert" on public.netrota_study_group_messages;
create policy "netrota_group_messages_member_insert" on public.netrota_study_group_messages
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.netrota_study_group_members m
      where m.group_id = netrota_study_group_messages.group_id and m.user_id = (select auth.uid())
    )
  );

create or replace function public.netrota_get_leaderboard(p_days integer)
returns table(user_id uuid, total_points bigint)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'Liderlik tablosu için giriş gerekli.'; end if;
  if p_days < 1 or p_days > 36500 then raise exception 'Dönem geçersiz.'; end if;
  return query
  select e.user_id, sum(e.points)::bigint
  from public.netrota_point_events e
  join public.profiles p on p.user_id = e.user_id and p.is_public = true
  where e.created_at >= now() - make_interval(days => p_days)
  group by e.user_id
  order by sum(e.points) desc, e.user_id
  limit 20;
end;
$$;
revoke all on function public.netrota_get_leaderboard(integer) from public;
grant execute on function public.netrota_get_leaderboard(integer) to authenticated;