-- Observatory guestbook. Run once in the selected Supabase project's SQL editor.
-- Public readers see only the note, never its anonymous account identifier.
begin;
create schema guestbook_private;
revoke all on schema guestbook_private from public, anon, authenticated;

create table public.guestbook_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 20 and name ~ '[^[:space:]]'),
  message text not null check (char_length(btrim(message)) between 1 and 160 and message ~ '[^[:space:]]'),
  pixels integer[] not null default '{}' check (
    cardinality(pixels) <= 64 and (cardinality(pixels) = 0 or array_ndims(pixels) = 1)
    and 0 <= all(pixels) and 63 >= all(pixels) and array_position(pixels, null) is null
  ),
  created_at timestamptz not null default now()
);
create index guestbook_entries_owner on public.guestbook_entries(user_id);
create table guestbook_private.post_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_post timestamptz not null,
  day date not null,
  count integer not null
);

alter table guestbook_private.post_limits enable row level security;
revoke all on guestbook_private.post_limits from public, anon, authenticated;
alter table public.guestbook_entries enable row level security;
revoke all on public.guestbook_entries from anon, authenticated;
grant select(id, name, message, pixels, created_at) on public.guestbook_entries to anon, authenticated;
grant insert(name, message, pixels) on public.guestbook_entries to authenticated;
grant delete on public.guestbook_entries to authenticated;
grant usage on sequence public.guestbook_entries_id_seq to authenticated;
create policy guestbook_read on public.guestbook_entries for select to anon, authenticated using (true);
create policy guestbook_write on public.guestbook_entries for insert to authenticated with check (user_id = (select auth.uid()));
create policy guestbook_delete_own on public.guestbook_entries for delete to authenticated using (user_id = (select auth.uid()));

-- Keep posting limits after a visitor deletes a note. Serialize concurrent writes.
create function guestbook_private.limit_posts() returns trigger language plpgsql security definer set search_path = '' as $$
declare previous guestbook_private.post_limits%rowtype;
begin
  if auth.uid() is null then raise exception 'guestbook_auth_required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(auth.uid()::text));
  select * into previous from guestbook_private.post_limits where user_id = auth.uid();
  if previous.last_post > now() - interval '60 seconds'
    or (previous.day = (now() at time zone 'UTC')::date and previous.count >= 8) then
    raise exception 'guestbook_rate_limit';
  end if;
  insert into guestbook_private.post_limits(user_id,last_post,day,count)
    values(auth.uid(),now(),(now() at time zone 'UTC')::date,1)
    on conflict (user_id) do update set
      last_post = now(), day = (now() at time zone 'UTC')::date,
      count = case when post_limits.day = (now() at time zone 'UTC')::date then post_limits.count + 1 else 1 end;
  return new;
end;
$$;
revoke all on function guestbook_private.limit_posts() from public, anon, authenticated;
create trigger guestbook_limit_posts before insert on public.guestbook_entries for each row execute function guestbook_private.limit_posts();

create function public.guestbook_owned_ids() returns setof bigint language sql stable security definer set search_path = '' as $$
  select id from public.guestbook_entries where user_id = auth.uid();
$$;
revoke all on function public.guestbook_owned_ids() from public, anon;
grant execute on function public.guestbook_owned_ids() to authenticated;
commit;
