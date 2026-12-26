-- Restrict client writes to the exact columns and operations used by the UI.
-- Server-owned room/duel creation, scoring and answer writes continue through checked RPCs.
revoke insert, update, delete on public.netrota_duels from anon, authenticated;
grant select on public.netrota_duels to authenticated;
grant update (status) on public.netrota_duels to authenticated;

revoke insert, update, delete on public.netrota_competition_rooms from anon, authenticated;
grant select on public.netrota_competition_rooms to authenticated;

revoke insert, update, delete on public.netrota_room_members from anon, authenticated;
grant select on public.netrota_room_members to authenticated;

revoke insert, update, delete on public.netrota_duel_answers from anon, authenticated;
grant select on public.netrota_duel_answers to authenticated;

revoke insert, update, delete on public.netrota_room_answers from anon, authenticated;
grant select on public.netrota_room_answers to authenticated;

revoke update on public.netrota_friend_requests from anon, authenticated;
grant update (status, updated_at) on public.netrota_friend_requests to authenticated;

-- Public-facing room reads remain available to signed-in users for lobby discovery.
-- The RPCs remain the only path that can mint questions, answer keys, scores or room state.
