-- Organizer agreement ("Pogoji za organizatorje"): the space owner accepts a versioned text.
-- Additive only: two nullable columns and one RPC. Existing spaces start without acceptance and are asked in the app.

alter table public.spaces
  add column organizer_terms_version text check (char_length(organizer_terms_version) between 1 and 40),
  add column organizer_terms_accepted_at timestamptz;
-- Spaces are readable table-wide, so who accepted is kept only in the audit log, not on the row.

-- Only the owner accepts on behalf of the space; every acceptance is written to the audit log.
create function public.accept_organizer_terms(p_space uuid, p_version text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_before text;
begin
  if auth.uid() is null or not public.is_active_user() or not public.is_space_role(p_space, 'owner') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_version is null or char_length(btrim(p_version)) not between 1 and 40 then
    raise exception 'invalid_version' using errcode = 'P0001';
  end if;
  select organizer_terms_version into v_before from public.spaces where id = p_space;
  update public.spaces
     set organizer_terms_version = btrim(p_version),
         organizer_terms_accepted_at = now()
   where id = p_space;
  perform public.write_audit('organizer_terms_accepted', 'space', p_space::text, null,
    jsonb_build_object('version', v_before), jsonb_build_object('version', btrim(p_version)));
end $$;

revoke execute on function public.accept_organizer_terms(uuid, text) from public, anon;
grant execute on function public.accept_organizer_terms(uuid, text) to authenticated;
