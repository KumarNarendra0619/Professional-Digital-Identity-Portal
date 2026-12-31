-- Column-level privilege hardening for the Professional Digital Identity Portal.
-- Apply AFTER 001_secure_profile_admin.sql in the intended Supabase project.
-- This migration is intentionally limited to table privileges; existing RLS policies
-- and SECURITY DEFINER publish/audit functions remain the authorization boundary.

begin;

-- Remove table-level privileges that would otherwise override column-level limits.
revoke all privileges on table public.admin_users from anon, authenticated;
revoke all privileges on table public.profile_versions from anon, authenticated;
revoke all privileges on table public.profile_audit_log from anon, authenticated;

-- Admin membership: authenticated users can read only the membership key;
-- RLS still limits rows to the caller's own user_id.
grant select (user_id) on public.admin_users to authenticated;

-- Public site needs only the published JSON document.
grant select (content, status) on public.profile_versions to anon;

-- Admin UI reads these columns for version lists, editing and publishing.
grant select (id, content, status, created_at, updated_at, published_at)
  on public.profile_versions to authenticated;

-- Admin UI creates drafts using content/status. The BEFORE trigger fills
-- created_by, updated_by and timestamps; clients cannot set metadata columns.
grant insert (content, status) on public.profile_versions to authenticated;

-- Admin UI may edit only the JSON payload. Status transitions remain available
-- only through the guarded publish_profile_version() SECURITY DEFINER function.
grant update (content) on public.profile_versions to authenticated;

-- Audit history is read-only to authenticated users; RLS restricts it to admins.
grant select (action, occurred_at, actor_id, version_id)
  on public.profile_audit_log to authenticated;

commit;

-- Manual verification after applying:
-- 1) anon: SELECT content FROM public.profile_versions WHERE status='published';
-- 2) authenticated admin: version list and draft insert/update should work.
-- 3) authenticated clients must not be able to update status or metadata columns.
-- 4) publish_profile_version(uuid) should still publish a draft and create audit events.
-- 5) run supabase/tests/rls_smoke_tests.sql when a non-admin test user is available.
