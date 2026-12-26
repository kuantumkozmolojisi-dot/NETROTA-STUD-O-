create or replace function public.netrota_get_my_total_xp()
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_total bigint;
begin
  if v_user is null then raise exception 'Toplam XP bilgisini görmek için giriş gerekli.'; end if;
  select coalesce(sum(points),0)::bigint into v_total
  from public.netrota_point_events
  where user_id = v_user;
  return v_total;
end;
$$;
revoke all on function public.netrota_get_my_total_xp() from public, anon;
grant execute on function public.netrota_get_my_total_xp() to authenticated;