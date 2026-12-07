-- M13: nothing goes public from a space until its owner has accepted the organizer agreement
-- (founder 2026-12-07: "Jesa nared ... 2."). Guards the tables, because publishing runs through several
-- definer RPCs and direct updates: events -> published, pass types -> active, courses -> published.
-- Only people are checked: system work without a signed-in user (seed, cron, service role) is not blocked.
-- The database requires *an* accepted version; asking again after a new version is done in the app.

create function public.guard_organizer_terms() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_going_public boolean;
begin
  if auth.uid() is null then
    return new;
  end if;
  if tg_table_name = 'pass_types' then
    v_going_public := new.active and (tg_op = 'INSERT' or not old.active);
  else
    v_going_public := new.status::text = 'published' and (tg_op = 'INSERT' or old.status::text <> 'published');
  end if;
  if v_going_public and (select organizer_terms_version from public.spaces where id = new.space_id) is null then
    raise exception 'organizer_terms_required' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger events_organizer_terms before insert or update of status on public.events
  for each row execute function public.guard_organizer_terms();
create trigger pass_types_organizer_terms before insert or update of active on public.pass_types
  for each row execute function public.guard_organizer_terms();
create trigger courses_organizer_terms before insert or update of status on public.courses
  for each row execute function public.guard_organizer_terms();

revoke execute on function public.guard_organizer_terms() from public, anon, authenticated;
