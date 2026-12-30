# Secure Admin & Profile Management Architecture

**Status:** Supabase admin implementation committed; external project configuration and end-to-end verification are pending.  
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

## 4. Implemented database migration

The executable migration is [supabase/migrations/001_secure_profile_admin.sql](../supabase/migrations/001_secure_profile_admin.sql). It creates versioned profile documents, a single-published-version constraint, administrator membership, RLS policies, metadata/audit triggers and an atomic publish RPC. The browser receives no write permission for the audit log and no write permission for the administrator membership table. Apply the migration in the target Supabase project before using the admin interface. See [supabase/README.md](../supabase/README.md) for project setup and first-admin bootstrap.

The migration is a starting implementation, not a claim of a completed external security audit. Test anonymous, authenticated non-admin and approved-admin access against the actual Supabase project before production use.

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

## 8. Implementation status

Supabase Auth + PostgreSQL + RLS has been selected. The repository now includes an admin sign-in/editor interface, versioned draft/publish workflow, SQL migration, public-profile Supabase read with JSON fallback, and setup instructions. Live authentication and database behavior remain pending configuration and tests in the owner's Supabase project.
