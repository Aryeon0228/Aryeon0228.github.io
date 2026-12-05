-- No Auth account. Only the two RPCs can modify guestbook entries.
begin;
revoke insert(name,message,pixels), delete on public.guestbook_entries from authenticated;
revoke usage on sequence public.guestbook_entries_id_seq from authenticated;
revoke execute on function public.guestbook_owned_ids() from authenticated;
alter table public.guestbook_entries disable trigger guestbook_limit_posts;
alter table public.guestbook_entries alter column user_id drop not null, alter column user_id drop default;
create table guestbook_private.receipts (
  entry_id bigint primary key references public.guestbook_entries(id) on delete cascade,
  digest bytea not null
);
create table guestbook_private.ip_limits (
  tag bytea primary key, last_post timestamptz not null, day date not null, posts integer not null
);
create table guestbook_private.salts (day date primary key, secret bytea not null);
alter table guestbook_private.receipts enable row level security;
alter table guestbook_private.ip_limits enable row level security;
alter table guestbook_private.salts enable row level security;
revoke all on guestbook_private.receipts, guestbook_private.ip_limits, guestbook_private.salts from public, anon, authenticated;

create function public.guestbook_post(p_name text,p_message text,p_pixels integer[],p_token text)
returns table(id bigint,name text,message text,pixels integer[],created_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare
  ip text := current_setting('request.headers',true)::json->>'cf-connecting-ip';
  today date := (now() at time zone 'UTC')::date;
  fingerprint bytea;
  new_id bigint;
begin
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
  return query select e.id,e.name,e.message,e.pixels,e.created_at from public.guestbook_entries e where e.id=new_id;
end;
$$;
create function public.guestbook_remove(p_id bigint,p_token text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  delete from public.guestbook_entries e using guestbook_private.receipts r
    where e.id=p_id and r.entry_id=e.id and p_token ~ '^[0-9a-f]{64}$' and r.digest=extensions.digest(p_token,'sha256');
  return found;
end;
$$;
revoke all on function public.guestbook_post(text,text,integer[],text),public.guestbook_remove(bigint,text) from public,authenticated;
grant execute on function public.guestbook_post(text,text,integer[],text),public.guestbook_remove(bigint,text) to anon;
commit;
