# Secure Admin & Profile Management Architecture

**Status:** Architecture proposal; no authentication or database integration is active yet.  
**Hosting constraint:** The public portal may remain on GitHub Pages. GitHub Pages must never be treated as an authentication or data-write backend.

## 1. Recommended backend

Use **Supabase (Auth + PostgreSQL + Row Level Security)** for the first secure admin release.

Why this is the default recommendation:
- Managed email/password or passwordless authentication with session handling.
- PostgreSQL provides a structured, portable source of truth for profile content.
- Row Level Security (RLS) enforces permissions in the database, not merely in the UI.
- A public, read-only profile endpoint can coexist with the static GitHub Pages frontend.
- It avoids maintaining a custom authentication server.

Firebase Authentication + Firestore is a valid alternative, but it changes the data model, rules, client integration and operational workflow. Do not mix both providers in one MVP.

## 2. Target architecture

```text
Visitor browser
   |-- public profile read --> Supabase (published profile only)
   |
   |-- /admin/ --> Supabase Auth --> authenticated session
                                  |
                                  +--> PostgreSQL (RLS checked on every request)
                                  +--> audit history (admin only)

GitHub Pages: static frontend and public assets only
Supabase: identity, authorization, profile persistence and audit records
```

The existing `data/profile.json` remains the public-site fallback until the Supabase integration is implemented and tested. Do not remove it during the architecture phase.

## 3. Permission model

| Actor | Read published profile | Read draft | Edit/publish | Read audit log |
|---|---:|---:|---:|---:|
| Anonymous visitor | Yes | No | No | No |
| Authenticated non-admin | Yes | No | No | No |
| Approved admin | Yes | Yes | Yes | Yes |

Admin privileges must be granted manually by a trusted project owner through the Supabase dashboard or SQL editor. There must be no public sign-up-to-admin path, client-side role escalation, shared password, or hardcoded credential.

## 4. Initial database schema (Supabase SQL)

Run this only in the intended Supabase project's SQL editor after creating the project. Review the project and backup policy before applying it.

```sql
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.profile_documents (
  id uuid primary key default gen_random_uuid(),
  document_key text not null unique default 'primary',
  content jsonb not null,
  is_published boolean not null default false,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  constraint profile_documents_primary_key check (document_key = 'primary')
);

create table if not exists public.profile_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null check (action in ('insert', 'update', 'publish', 'unpublish')),
  document_key text not null,
  occurred_at timestamptz not null default now(),
  summary text not null default ''
);

alter table public.admin_users enable row level security;
alter table public.profile_documents enable row level security;
alter table public.profile_audit_log enable row level security;

create or replace function public.is_portal_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portal_admin() from public;
grant execute on function public.is_portal_admin() to authenticated;

create policy "admins can read their own admin membership"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

create policy "public can read published profile"
on public.profile_documents for select to anon, authenticated
using (is_published = true);

create policy "admins can read all profile versions"
on public.profile_documents for select to authenticated
using ((select public.is_portal_admin()));

create policy "admins can create profile document"
on public.profile_documents for insert to authenticated
with check ((select public.is_portal_admin()));

create policy "admins can update profile document"
on public.profile_documents for update to authenticated
using ((select public.is_portal_admin()))
with check ((select public.is_portal_admin()));

create policy "admins can read audit history"
on public.profile_audit_log for select to authenticated
using ((select public.is_portal_admin()));

create policy "admins can write audit history"
on public.profile_audit_log for insert to authenticated
with check ((select public.is_portal_admin()));

grant select on public.profile_documents to anon, authenticated;
grant insert, update on public.profile_documents to authenticated;
grant select on public.admin_users to authenticated;
grant select, insert on public.profile_audit_log to authenticated;
```

The schema above is a starting policy boundary, not a substitute for a security review. The integration phase must add server-side audit triggers (so clients cannot forge audit entries), validate the JSON document shape, test all RLS cases using anonymous, non-admin and admin accounts, and ensure the admin membership table cannot be modified by browser clients. Do not add an admin membership insert/update policy.

## 5. Secret and deployment rules

- The Supabase project URL and publishable/anon key may be present in the browser; they are not secrets. Their safety depends on correct RLS.
- Never place a Supabase service-role key, database password, GitHub token, or other privileged secret in HTML, JavaScript, `.env` files committed to Git, or GitHub Pages build artifacts.
- If privileged server-side work is later required, use a serverless function with secrets stored in its provider's secret manager.
- Require HTTPS, secure session handling, rate limiting where supported, and an account recovery process.
- Use MFA for the owner/admin account where supported.
- Disable open public sign-up if the admin area is invite-only.

## 6. Admin MVP scope (next implementation phase)

1. `/admin/` sign-in and sign-out using Supabase Auth.
2. Session-aware route guard (UI convenience only; database RLS remains the actual security boundary).
3. Profile editor for structured sections already represented in `data/profile.json`.
4. Draft save, preview, publish and unpublish actions.
5. Server-enforced RLS and immutable audit trail.
6. Public profile reads the published database document, with a controlled fallback to the current JSON during migration.
7. Automated tests for anonymous, signed-in non-admin and admin access.

No GPS scan tracking, Google Sheets sync, public registration, or privileged service-role actions are included in this admin MVP.

## 7. Acceptance criteria

- Anonymous visitors cannot read drafts or write profile data.
- Authenticated non-admin users cannot edit, publish or inspect audit history.
- Only manually approved admins can edit and publish.
- No privileged secret appears in the repository or browser network requests.
- The public site remains usable if the admin backend is unavailable.
- A failed publish does not silently overwrite the currently published profile.
- The owner can recover account access without sharing credentials.

## 8. Decision required before implementation

**Confirm Supabase or choose Firebase.** Supabase is the recommended default for this project. Once confirmed, implement the matching admin UI, environment configuration, database migration, RLS tests and deployment instructions. Until then, the public MVP remains unchanged and no fake login is added.
