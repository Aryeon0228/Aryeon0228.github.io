-- Private evidence is independent of public deletion. No IP backfill.
begin;
create extension if not exists pg_cron;
do $$ begin
  perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'guestbook_retention_v1');
end $$;
create table guestbook_private.evidence (
  entry_id bigint primary key,
  expires_at timestamptz not null,
  ciphertext bytea not null
);
alter table guestbook_private.evidence enable row level security;
revoke all on guestbook_private.evidence from public,anon,authenticated,service_role;
create index guestbook_evidence_expiry on guestbook_private.evidence(expires_at);
-- Close the preceding API before accepting submissions with the new notice.
revoke all on function public.guestbook_post(text,text,integer[],text) from public,anon,authenticated,service_role;
create function public.guestbook_post(p_name text,p_message text,p_pixels integer[],p_token text,
  p_notice text,p_collect boolean,p_transfer boolean,p_age boolean)
returns table(id bigint,name text,message text,pixels integer[],created_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare
  ip text := current_setting('request.headers',true)::json->>'cf-connecting-ip';
  today date := (now() at time zone 'UTC')::date;
  fingerprint bytea;
  new_id bigint;
begin
  if p_notice is distinct from '2026-12-06' or p_collect is not true
     or p_transfer is not true or p_age is not true then
    raise exception 'guestbook_consent_required';
  end if;
  if ip is null or ip !~ '^[0-9a-fA-F:.]+$' or p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    raise exception 'guestbook_invalid_request';
  end if;
  if p_name is null or p_message is null or length(p_name)>20 or length(p_message)>160 or
    p_name !~ '[^[:space:]]' or p_message !~ '[^[:space:]]' or cardinality(p_pixels)>64 then
    raise exception 'guestbook_invalid_entry';
  end if;
  ip := host(ip::inet);
  -- Rotate the salt at midnight UTC. Keep the previous day only for the 60s boundary.
  delete from guestbook_private.ip_limits where day<today and last_post<=now()-interval '60 seconds';
  delete from guestbook_private.salts where day<today and now()>=(today::timestamp at time zone 'UTC')+interval '60 seconds';
  insert into guestbook_private.salts values(today,extensions.gen_random_bytes(32)) on conflict do nothing;
  select extensions.hmac(convert_to(ip,'UTF8'),s.secret,'sha256') into strict fingerprint
    from guestbook_private.salts s where s.day=today;
  perform pg_advisory_xact_lock(hashtext(ip));
  if exists (select 1 from guestbook_private.salts s join guestbook_private.ip_limits l
    on l.tag=extensions.hmac(convert_to(ip,'UTF8'),s.secret,'sha256')
    where l.last_post>now()-interval '60 seconds' or (l.day=today and l.posts>=8)) then
    raise exception 'guestbook_rate_limit';
  end if;
  insert into guestbook_private.ip_limits as l values(fingerprint,now(),today,1)
    on conflict(tag) do update set last_post=now(),posts=l.posts+1;
  insert into public.guestbook_entries as e(name,message,pixels) values(p_name,p_message,p_pixels) returning e.id into new_id;
  insert into guestbook_private.receipts values(new_id,extensions.digest(p_token,'sha256'));
  insert into guestbook_private.evidence(entry_id,expires_at,ciphertext)
    select e.id,e.created_at + interval '2160 hours',
      extensions.pgp_sym_encrypt(jsonb_build_object(
        'id',e.id,'ip',ip,'created_at',e.created_at,'name',e.name,'message',e.message,
        'pixels',e.pixels,'notice',p_notice,'collection',p_collect,'transfer',p_transfer,
        'age_confirmed',p_age
      )::text,(select decrypted_secret from vault.decrypted_secrets v where v.name='guestbook_retention_v1'),
      'cipher-algo=aes256,compress-algo=0')
    from public.guestbook_entries e where e.id=new_id;
  return query select e.id,e.name,e.message,e.pixels,e.created_at from public.guestbook_entries e where e.id=new_id;
end;
$$;

revoke all on function public.guestbook_post(text,text,integer[],text,text,boolean,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function public.guestbook_post(text,text,integer[],text,text,boolean,boolean,boolean) to anon;

create function guestbook_private.purge_expired() returns void language plpgsql
security invoker set search_path='' as $$
begin
  delete from guestbook_private.evidence where expires_at<=now();
  delete from guestbook_private.ip_limits where day<(now() at time zone 'UTC')::date and last_post<=now()-interval '60 seconds';
  delete from guestbook_private.salts where day<((now()-interval '60 seconds') at time zone 'UTC')::date;
end;
$$;
revoke all on function guestbook_private.purge_expired() from public,anon,authenticated,service_role;
select cron.schedule('guestbook-private-expiry-v1','* * * * *','select guestbook_private.purge_expired()');
commit;
