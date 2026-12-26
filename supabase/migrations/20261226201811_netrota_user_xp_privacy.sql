-- Point-event totals remain private; the leaderboard exposes only aggregated totals
-- for public profiles through its SECURITY DEFINER RPC.
drop policy if exists "netrota_points_leaderboard_read" on public.netrota_point_events;
create policy "netrota_points_owner_read" on public.netrota_point_events
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "netrota_badges_public_read" on public.netrota_user_badges;
create policy "netrota_badges_owner_read" on public.netrota_user_badges
  for select to authenticated using (user_id = (select auth.uid()));