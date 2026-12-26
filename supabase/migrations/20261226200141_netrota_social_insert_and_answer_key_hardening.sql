-- Tighten membership checks and restrict mutable social match fields.
drop policy if exists "netrota_study_groups_public_read" on public.netrota_study_groups;
create policy "netrota_study_groups_public_read" on public.netrota_study_groups
  for select to authenticated using (is_public = true or owner_id = (select auth.uid()));

drop policy if exists "netrota_group_member_join" on public.netrota_study_group_members;
create policy "netrota_group_member_join" on public.netrota_study_group_members
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.netrota_study_groups g
      where g.id = group_id and (
        (g.is_public = true and role = 'member')
        or (g.owner_id = (select auth.uid()) and role = 'owner')
      )
    )
  );

drop policy if exists "netrota_group_member_leave" on public.netrota_study_group_members;
create policy "netrota_group_member_leave" on public.netrota_study_group_members
  for delete to authenticated using (
    user_id = (select auth.uid())
    or exists (select 1 from public.netrota_study_groups g where g.id = group_id and g.owner_id = (select auth.uid()))
  );

revoke update on public.netrota_friend_requests from authenticated;
grant update(status, updated_at) on public.netrota_friend_requests to authenticated;
revoke update on public.netrota_duels from authenticated;
grant update(status) on public.netrota_duels to authenticated;
revoke update on public.netrota_competition_rooms from authenticated;
grant update(status) on public.netrota_competition_rooms to authenticated;

revoke insert on public.netrota_duels from authenticated;
revoke insert on public.netrota_competition_rooms from authenticated;
grant select, update(status) on public.netrota_duels to authenticated;
grant select, update(status) on public.netrota_competition_rooms to authenticated;

revoke all on schema private from public, anon, authenticated;
revoke all on private.netrota_match_answer_keys from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='community_posts') then alter publication supabase_realtime add table public.community_posts; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='community_comments') then alter publication supabase_realtime add table public.community_comments; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_game_results') then alter publication supabase_realtime add table public.netrota_game_results; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_point_events') then alter publication supabase_realtime add table public.netrota_point_events; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='netrota_user_badges') then alter publication supabase_realtime add table public.netrota_user_badges; end if;
  end if;
end $$;