-- Accept new 32×32 images alongside earlier 64×64 and 8×8 drawings.
begin;

create or replace function guestbook_private.valid_pixels(cells integer[])
returns boolean language sql immutable parallel safe set search_path = '' as $$
  select case
    when cells is null then false
    when cardinality(cells) = 0 then true
    when array_ndims(cells) <> 1 or array_lower(cells, 1) <> 1 then false
    when cardinality(cells) <= 64 then
      array_position(cells, null) is null and 0 <= all(cells) and 63 >= all(cells)
    when cardinality(cells) in (1025, 4097) then
      cells[1] = -1 and array_position(cells, null) is null
      and 0 <= all(cells[2:]) and 16777216 >= all(cells[2:])
    else false
  end;
$$;
revoke all on function guestbook_private.valid_pixels(integer[]) from public,anon,authenticated,service_role;

commit;
