# Supabase setup

Supabase infrastructure is external to GitHub Pages and must be provisioned in your own project.

## 1. Create the project

1. Create a Supabase project.
2. Run the SQL in supabase/migrations/001_secure_profile_admin.sql in the SQL Editor.
3. In Authentication → Providers, enable Email authentication.
4. Disable public sign-ups. Create/invite the owner account in Authentication → Users.
5. Copy that user's UUID and run this SQL after replacing the placeholder:

```sql
insert into public.admin_users (user_id)
values ('AUTH-USER-UUID-HERE');
```

Never add an admin membership INSERT policy. Bootstrap administrators only through trusted project-owner SQL.

## 2. Configure the frontend

In Project Settings → API, copy the Project URL and publishable key (or legacy anon key). Put those public values in supabase-config.js.

The URL and publishable/anon key are browser-visible by design. Never use a service_role key, database password or privileged secret in this file.

## 3. Publish the first profile

1. Sign in at /admin/.
2. Choose Load current JSON profile.
3. Validate the JSON and click Save draft.
4. Select the draft in Versions if needed.
5. Click Publish selected draft and confirm.

The public portal reads the published row from Supabase. If Supabase is not configured or no published row exists, it falls back to data/profile.json.

## 4. Security checks before production

- Anonymous access: only the published profile should be readable; no drafts or audit rows.
- Signed-in non-admin: must not read drafts, edit, publish or read audit rows.
- Approved admin: test draft save, version selection, publish, audit history and sign-out.
- Verify no service-role key appears in source, browser requests, build artifacts or Git history.
- Enable MFA for the admin account and maintain account recovery.
- Review Auth email/redirect URL allowlists for the deployed GitHub Pages URL.
- Keep Supabase backups enabled and restrict project-owner dashboard access.

GitHub Pages remains static hosting. It does not protect the /admin/ files from being viewed; security is enforced by Supabase Auth and PostgreSQL RLS.