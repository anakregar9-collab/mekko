-- M12: only the space owner accepts the organizer agreement; acceptance is stored and audited.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

create temp table ids (name text primary key, id text);
grant select, insert on ids to authenticated, anon;
create function pg_temp.mk_user(p_handle text) returns uuid language plpgsql as $$
declare v uuid;
begin
  insert into auth.users (id, email, aud, role, raw_user_meta_data)
  values (gen_random_uuid(), p_handle || '@example.test', 'authenticated', 'authenticated', '{}'::jsonb)
  returning id into v;
  update public.profiles set handle = p_handle, onboarded_at = now() where id = v;
  return v;
end $$;
create function pg_temp.act_as(p_name text) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', (select id from ids where name = p_name), 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.act_anon() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"anon"}', true);
  select set_config('role', 'anon', true);
$$;
create function pg_temp.act_root() returns void language sql as $$
  select set_config('request.jwt.claims', '', true);
  select set_config('role', 'postgres', true);
$$;
create function pg_temp.id(p_name text) returns uuid language sql as $$ select id::uuid from ids where name = p_name $$;
insert into ids values ('own', pg_temp.mk_user('ot_own')::text), ('adm', pg_temp.mk_user('ot_adm')::text),
  ('out', pg_temp.mk_user('ot_out')::text);

select pg_temp.act_as('own');
insert into ids values ('space', public.create_space('studio', 'Pogoji studio', 'pogoji-studio-pgtap')::text);
select pg_temp.act_root();
insert into public.space_members (space_id, profile_id, role, status, invited_by)
values (pg_temp.id('space'), pg_temp.id('adm'), 'admin', 'active', pg_temp.id('own'));

select pg_temp.act_as('own');
select is((select organizer_terms_version from public.spaces where id = pg_temp.id('space')), null,
  'a new space starts without an accepted organizer agreement');

-- M13 gate: nothing goes public before acceptance.
with e as (insert into public.events (space_id, created_by, slug, title)
  values (pg_temp.id('space'), auth.uid(), 'pogoji-dogodek-pgtap', 'Pogoji dogodek') returning id)
insert into ids select 'event', id::text from e;
insert into public.event_occurrences (event_id, starts_at, ends_at)
  values (pg_temp.id('event'), now() + interval '3 days', now() + interval '3 days 2 hours');
select throws_ok($$ select public.publish_event(pg_temp.id('event')) $$, 'P0001', 'organizer_terms_required',
  'an event cannot be published before the agreement is accepted');
select lives_ok($$ insert into public.courses (space_id, slug, title, created_by)
  values (pg_temp.id('space'), 'pogoji-tecaj-pgtap', 'Pogoji tečaj', auth.uid()) $$,
  'a draft course can still be prepared');
select public.add_lesson((select id from public.courses where slug = 'pogoji-tecaj-pgtap'), 'Uvod', 'dQw4w9WgXcQ', null, true);
select throws_ok($$ update public.courses set status = 'published' where slug = 'pogoji-tecaj-pgtap' $$,
  'P0001', 'organizer_terms_required', 'a course cannot be published before the agreement is accepted');
select pg_temp.act_root();
select lives_ok($$ update public.spaces set legal_form = 'private' where id = pg_temp.id('space') $$,
  'setup: legal status (so only the agreement is missing for passes)');
select pg_temp.act_as('own');
select throws_ok($$ insert into public.pass_types (space_id, name, visits, price_cents, validity_days, payment_instructions, created_by)
  values (pg_temp.id('space'), '5 obiskov', 5, 5000, 60, 'IBAN SI56 TEST', auth.uid()) $$,
  'P0001', 'organizer_terms_required', 'a pass cannot go on sale before the agreement is accepted');

select pg_temp.act_as('adm');
select throws_ok($$ select public.accept_organizer_terms(pg_temp.id('space'), 'v1') $$, '42501', null,
  'a space admin cannot accept for the owner');
select pg_temp.act_as('out');
select throws_ok($$ select public.accept_organizer_terms(pg_temp.id('space'), 'v1') $$, '42501', null,
  'an outsider cannot accept');
select pg_temp.act_anon();
select throws_ok($$ select public.accept_organizer_terms(pg_temp.id('space'), 'v1') $$, '42501', null,
  'a guest cannot call the function');

select pg_temp.act_as('own');
select throws_ok($$ select public.accept_organizer_terms(pg_temp.id('space'), '  ') $$, 'P0001', null,
  'an empty version is refused');
select lives_ok($$ select public.accept_organizer_terms(pg_temp.id('space'), '2026-12-07-osnutek') $$,
  'the owner accepts');
select is((select organizer_terms_version from public.spaces where id = pg_temp.id('space')), '2026-12-07-osnutek',
  'the accepted version is stored and visible to the team');
select lives_ok($$ select public.publish_event(pg_temp.id('event')) $$, 'after acceptance the event can be published');
select lives_ok($$ update public.courses set status = 'published' where slug = 'pogoji-tecaj-pgtap' $$,
  'after acceptance the course can be published');
select lives_ok($$ insert into public.pass_types (space_id, name, visits, price_cents, validity_days, payment_instructions, created_by)
  values (pg_temp.id('space'), '5 obiskov', 5, 5000, 60, 'IBAN SI56 TEST', auth.uid()) $$,
  'after acceptance a pass can go on sale');
select throws_ok($$ update public.spaces set organizer_terms_version = 'ponaredek' where id = pg_temp.id('space') $$,
  '42501', null, 'the version cannot be written directly, only through the function');

select pg_temp.act_root();
select is((select count(*)::int from public.admin_audit_log
  where action = 'organizer_terms_accepted' and target_id = pg_temp.id('space')::text
    and actor_id = pg_temp.id('own')), 1, 'the acceptance is in the audit log with the owner as actor');

select * from finish();
rollback;
