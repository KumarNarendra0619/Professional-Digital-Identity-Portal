-- Professional Digital Identity Portal: Supabase Auth + PostgreSQL + RLS
-- Apply once in the intended Supabase project's SQL Editor.

create extension if not exists pgcrypto;
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.profile_versions (
  id uuid primary key default gen_random_uuid(),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create unique index if not exists one_published_profile_version on public.profile_versions ((status)) where status = 'published';
create table if not exists public.profile_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null check (action in ('draft_created','draft_updated','published','archived')),
  version_id uuid not null,
  occurred_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
alter table public.profile_versions enable row level security;
alter table public.profile_audit_log enable row level security;

create or replace function public.is_portal_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()));
$function$;
revoke all on function public.is_portal_admin() from public;
grant execute on function public.is_portal_admin() to authenticated;

-- Make policy creation repeatable after a partially completed migration.
drop policy if exists "admin can read own membership" on public.admin_users;
drop policy if exists "public can read published profile" on public.profile_versions;
drop policy if exists "admins can read all profile versions" on public.profile_versions;
drop policy if exists "admins can create drafts" on public.profile_versions;
drop policy if exists "admins can update drafts only" on public.profile_versions;
drop policy if exists "admins can read audit history" on public.profile_audit_log;

create policy "admin can read own membership" on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));
create policy "public can read published profile" on public.profile_versions for select to anon, authenticated
using (status = 'published');
create policy "admins can read all profile versions" on public.profile_versions for select to authenticated
using ((select public.is_portal_admin()));
create policy "admins can create drafts" on public.profile_versions for insert to authenticated
with check ((select public.is_portal_admin()) and status = 'draft' and created_by = (select auth.uid()));
create policy "admins can update drafts only" on public.profile_versions for update to authenticated
using ((select public.is_portal_admin()) and status = 'draft')
with check ((select public.is_portal_admin()) and status = 'draft');
create policy "admins can read audit history" on public.profile_audit_log for select to authenticated
using ((select public.is_portal_admin()));

grant select on public.admin_users to authenticated;
grant select on public.profile_versions to anon, authenticated;
grant insert, update on public.profile_versions to authenticated;
grant select on public.profile_audit_log to authenticated;

create or replace function public.set_profile_version_metadata()
returns trigger language plpgsql set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, auth.uid());
    new.created_at := now();
    new.published_at := case when new.status = 'published' then now() else null end;
  else
    if new.status = 'published' and old.status is distinct from 'published' then
      new.published_at := now();
    end if;
  end if;
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end;
$function$;
drop trigger if exists profile_version_metadata on public.profile_versions;
create trigger profile_version_metadata before insert or update on public.profile_versions
for each row execute function public.set_profile_version_metadata();

create or replace function public.write_profile_audit()
returns trigger language plpgsql security definer set search_path = ''
as $function$
declare event_name text; event_actor uuid;
begin
  event_actor := coalesce(auth.uid(), new.updated_by, new.created_by);
  if tg_op = 'INSERT' then event_name := 'draft_created';
  elsif old.status is distinct from new.status and new.status = 'published' then event_name := 'published';
  elsif old.status is distinct from new.status and new.status = 'archived' then event_name := 'archived';
  else event_name := 'draft_updated'; end if;
  insert into public.profile_audit_log(actor_id, action, version_id) values (event_actor, event_name, new.id);
  return new;
end;
$function$;
drop trigger if exists profile_version_audit on public.profile_versions;
create trigger profile_version_audit after insert or update on public.profile_versions
for each row execute function public.write_profile_audit();

create or replace function public.publish_profile_version(p_version_id uuid)
returns uuid language plpgsql security definer set search_path = ''
as $function$
declare target_id uuid;
begin
  if not public.is_portal_admin() then raise exception 'Administrator access required'; end if;
  select id into target_id from public.profile_versions where id = p_version_id and status = 'draft' for update;
  if target_id is null then raise exception 'Draft version not found'; end if;
  update public.profile_versions set status = 'archived' where status = 'published';
  update public.profile_versions set status = 'published', published_at = now() where id = target_id;
  return target_id;
end;
$function$;
revoke all on function public.publish_profile_version(uuid) from public;
grant execute on function public.publish_profile_version(uuid) to authenticated;

-- No admin_users write grants/policies. No client audit INSERT/UPDATE/DELETE grants.
-- First admin bootstrap (run manually in SQL Editor after creating the Auth user):
-- insert into public.admin_users(user_id) values ('AUTH-USER-UUID-HERE');
