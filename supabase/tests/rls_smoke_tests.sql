-- Manual security verification for Phase 6.
-- Run in Supabase SQL Editor as project owner after applying migration and
-- creating two Auth users: one admin (inserted in admin_users), one ordinary user.
-- Replace UUID placeholders. These tests are read-only except temporary
-- transaction-scoped role/JWT context and are rolled back at the end.

begin;

-- 1) Owner-level schema assertions.
do $$
begin
  if not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='profile_versions' and c.relrowsecurity
  ) then raise exception 'FAIL: profile_versions RLS is not enabled'; end if;

  if not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='admin_users' and c.relrowsecurity
  ) then raise exception 'FAIL: admin_users RLS is not enabled'; end if;

  if not exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='profile_audit_log' and c.relrowsecurity
  ) then raise exception 'FAIL: profile_audit_log RLS is not enabled'; end if;

  if has_table_privilege('anon','public.profile_audit_log','SELECT') then
    raise exception 'FAIL: anon has audit-log SELECT privilege';
  end if;
  if has_table_privilege('authenticated','public.profile_audit_log','INSERT') then
    raise exception 'FAIL: authenticated has audit-log INSERT privilege';
  end if;
  if has_table_privilege('authenticated','public.admin_users','INSERT') then
    raise exception 'FAIL: authenticated has admin membership INSERT privilege';
  end if;
end $$;

-- 2) Simulate an anonymous API role: only published content may be visible.
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$
declare draft_count integer; published_count integer; audit_count integer;
begin
  select count(*) into draft_count from public.profile_versions where status='draft';
  select count(*) into published_count from public.profile_versions where status='published';
  select count(*) into audit_count from public.profile_audit_log;
  if draft_count <> 0 then raise exception 'FAIL: anonymous user can read drafts'; end if;
  if audit_count <> 0 then raise exception 'FAIL: anonymous user can read audit'; end if;
  raise notice 'Anonymous visibility: drafts=%, published=%, audit=%',draft_count,published_count,audit_count;
end $$;
reset role;

-- 3) Simulate an authenticated non-admin user. Replace with a real Auth UUID.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"role":"authenticated","sub":"00000000-0000-0000-0000-000000000001"}',true);
do $$
declare draft_count integer; audit_count integer; membership_count integer;
begin
  select count(*) into draft_count from public.profile_versions where status='draft';
  select count(*) into audit_count from public.profile_audit_log;
  select count(*) into membership_count from public.admin_users;
  if draft_count <> 0 then raise exception 'FAIL: non-admin can read drafts'; end if;
  if audit_count <> 0 then raise exception 'FAIL: non-admin can read audit'; end if;
  if membership_count <> 0 then raise exception 'FAIL: non-admin can read another admin membership'; end if;
  raise notice 'Non-admin visibility: drafts=%, audit=%, admin-membership rows=%',draft_count,audit_count,membership_count;
end $$;
reset role;

rollback;

-- Important: this is a controlled smoke-test script, not a substitute for
-- exercising real sign-in, draft writes and publishing from the deployed UI.
