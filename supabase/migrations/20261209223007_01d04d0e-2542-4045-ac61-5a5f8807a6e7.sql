create or replace function public.admin_api_status()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c public.worker_config;
begin
  perform public._require_admin();
  select * into c from public.worker_config where id = 1;
  return jsonb_build_object(
    'enabled', c.enabled and c.api_key is not null,
    'last4', case when c.api_key is null then null else right(c.api_key, 4) end,
    'connected', c.enabled and c.api_key is not null
                 and coalesce((select t.connected and t.updated_at > now() - interval '90 seconds'
                               from public.table_state t where t.robot = 'bacbo'), false),
    'last_error', c.last_error
  );
end $$;

create or replace function public.worker_apply(_secret text, _p jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare
  c public.worker_config;
  r jsonb;
  op jsonb;
  _id uuid;
begin
  select * into c from public.worker_config where id = 1;
  if _secret is null or c.worker_secret is distinct from _secret then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  for r in select * from jsonb_array_elements(coalesce(_p -> 'rounds', '[]'::jsonb)) loop
    insert into public.table_rounds (id, outcome, player_score, banker_score, player_dice, banker_dice, started_at, settled_at)
    values (
      r ->> 'id', r ->> 'outcome', (r ->> 'player_score')::int, (r ->> 'banker_score')::int,
      array(select jsonb_array_elements_text(r -> 'player_dice')::int),
      array(select jsonb_array_elements_text(r -> 'banker_dice')::int),
      (r ->> 'started_at')::timestamptz, (r ->> 'settled_at')::timestamptz
    )
    on conflict (id) do update set
      outcome = excluded.outcome, player_score = excluded.player_score, banker_score = excluded.banker_score,
      player_dice = excluded.player_dice, banker_dice = excluded.banker_dice;
  end loop;

  for op in select * from jsonb_array_elements(coalesce(_p -> 'ops', '[]'::jsonb)) loop
    if op ->> 'op' = 'settle' then
      update public.signals set
        status = op ->> 'status',
        gale = (op ->> 'gale')::smallint,
        bet_until = case when op ->> 'status' = 'g1'
                         then now() + ((op ->> 'bet_ms')::int * interval '1 millisecond')
                         else bet_until end,
        settled_at = case when op ->> 'status' in ('pending', 'g1') then null else now() end
      where id = (op ->> 'id')::uuid and status in ('pending', 'g1');
      update public.signal_meta set last_round_id = op ->> 'round_id'
      where signal_id = (op ->> 'id')::uuid;
    elsif op ->> 'op' = 'drop' then
      delete from public.signals where id = (op ->> 'id')::uuid and status in ('pending', 'g1');
    elsif op ->> 'op' = 'new' then
      if not exists (select 1 from public.signal_meta where trigger_round_id = op ->> 'round_id')
         and not exists (select 1 from public.signals where robot = 'bacbo' and status in ('pending', 'g1')) then
        insert into public.signals (robot, side, bet_until)
        values ('bacbo', op ->> 'side', now() + ((op ->> 'bet_ms')::int * interval '1 millisecond'))
        returning id into _id;
        insert into public.signal_meta (signal_id, pattern, score, trigger_round_id, last_round_id)
        values (_id, op ->> 'pattern', (op ->> 'score')::numeric, op ->> 'round_id', op ->> 'round_id');
      end if;
    end if;
  end loop;

  update public.table_state set
    connected = c.enabled and c.api_key is not null and coalesce((_p ->> 'connected')::boolean, connected),
    player_pct = coalesce((_p -> 'percents' ->> 'player')::int, player_pct),
    banker_pct = coalesce((_p -> 'percents' ->> 'banker')::int, banker_pct),
    tie_pct = coalesce((_p -> 'percents' ->> 'tie')::int, tie_pct),
    updated_at = now()
  where robot = 'bacbo';

  update public.worker_config set
    lock_until = now(),
    last_ok_at = case when (_p ->> 'connected')::boolean then now() else last_ok_at end,
    last_error = _p ->> 'error'
  where id = 1;

  delete from public.table_rounds where settled_at < now() - interval '3 days';
end $$;