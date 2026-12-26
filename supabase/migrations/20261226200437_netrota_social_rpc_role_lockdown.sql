-- Supabase default privileges can add explicit anon EXECUTE grants.
-- Remove those grants from the social SECURITY DEFINER RPCs. Each function
-- still validates auth.uid() and remains callable only by authenticated users.
revoke all on function public.netrota_record_game_result(text,uuid,integer,integer) from anon;
revoke all on function public.netrota_create_duel(uuid,jsonb,jsonb) from anon;
revoke all on function public.netrota_create_room(text,text,integer,jsonb,jsonb) from anon;
revoke all on function public.netrota_submit_duel_answer(uuid,integer,integer) from anon;
revoke all on function public.netrota_submit_room_answer(uuid,integer,integer) from anon;
revoke all on function public.netrota_get_leaderboard(integer) from anon;

grant execute on function public.netrota_record_game_result(text,uuid,integer,integer) to authenticated;
grant execute on function public.netrota_create_duel(uuid,jsonb,jsonb) to authenticated;
grant execute on function public.netrota_create_room(text,text,integer,jsonb,jsonb) to authenticated;
grant execute on function public.netrota_submit_duel_answer(uuid,integer,integer) to authenticated;
grant execute on function public.netrota_submit_room_answer(uuid,integer,integer) to authenticated;
grant execute on function public.netrota_get_leaderboard(integer) to authenticated;