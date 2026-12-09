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
    'last_error', c.last_error,
    'has_site', c.worker_url is not null,
    'stalled', c.enabled and c.api_key is not null
               and (c.worker_url is null or c.lock_until < now() - interval '60 seconds')
  );
end $$;

create or replace function public.admin_api_save(_key text, _url text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_admin();
  if _key is null or char_length(trim(_key)) < 8 or char_length(_key) > 300 then
    raise exception 'Chave inválida.';
  end if;
  if _url is not null and _url !~ '^https?://[^/]+$' then raise exception 'Endereço do site inválido.'; end if;
  update public.worker_config
     set api_key = trim(_key), enabled = true, worker_url = coalesce(_url, worker_url),
         last_error = null, lock_until = now()
   where id = 1;
  perform public.kick_worker();
end $$;

create or replace function public.admin_api_reconnect(_url text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_admin();
  if _url is not null and _url !~ '^https?://[^/]+$' then raise exception 'Endereço do site inválido.'; end if;
  if (select api_key from public.worker_config where id = 1) is null then
    raise exception 'Nenhuma chave cadastrada.';
  end if;
  update public.worker_config
     set enabled = true, worker_url = coalesce(_url, worker_url), last_error = null, lock_until = now()
   where id = 1;
  perform public.kick_worker();
end $$;

revoke execute on function public.admin_api_status() from public, anon;
revoke execute on function public.admin_api_save(text, text) from public, anon;
revoke execute on function public.admin_api_reconnect(text) from public, anon;
grant execute on function public.admin_api_status() to authenticated;
grant execute on function public.admin_api_save(text, text) to authenticated;
grant execute on function public.admin_api_reconnect(text) to authenticated;