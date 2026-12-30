# Privacy boundary and product roadmap

## Current implementation

The portal has a public static frontend hosted on GitHub Pages and a Supabase-backed administrator interface in `/admin/`. The repository includes a PostgreSQL migration with Row Level Security, versioned profile drafts, an administrator-only publish function and audit history.

**Important:** repository code is not proof of a configured or secure live backend. The owner must configure Supabase, bootstrap the administrator and complete the anonymous/non-admin/admin tests in [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) before treating the admin workflow as production-ready.

## Current privacy boundary

- Public profile content is intentionally visible to all visitors.
- The Supabase project URL and publishable/anon key are public browser configuration, not privileged secrets.
- Never put a service-role key, database password, GitHub token or other privileged credential in frontend code or a public repository.
- GitHub Pages does not provide trusted server-side authorization. Supabase PostgreSQL RLS is the authorization boundary for database operations.
- Public visitors must only be able to read the published profile; drafts and audit history must remain inaccessible to them.
- Public registration is not part of the admin workflow. Admin membership is granted manually by a trusted project owner.

## Deferred features

| Feature | Status | Required safeguards |
|---|---|---|
| Protected contact storage or contact forms | Deferred | Trusted backend, access controls, retention and abuse prevention |
| Google Sheets synchronisation | Deferred | Server-side function and scoped credentials |
| QR scan analytics | Deferred | Purpose notice, data minimisation, retention and access controls |
| Approximate/GPS scan location | Deferred | Explicit opt-in, HTTPS, coarse precision by default, deletion and retention controls |
| 3D scan globe | Deferred | Privacy-reviewed, aggregated/anonymised dataset |

## Geolocation rules for any future implementation

- Never request location on page load or ordinary page visit.
- Explain the purpose before requesting browser permission.
- Make participation optional and provide a clear decline path.
- A QR scan must not imply consent to location collection.
- Prefer coarse aggregation; do not retain raw coordinates unless essential and explicitly consented.
- Define retention, deletion, access control and a contact route before collecting data.
- Never expose visitor-level scan histories or locations publicly.

## Delivery roadmap

1. **Public profile baseline:** responsive profile, verified content, CV link and GitHub Pages.
2. **Content quality:** complete publication metadata, verified awards, roles, projects and external links.
3. **Admin release verification:** configure Supabase, test all RLS actor classes, verify draft/publish/audit flows and document recovery.
4. **Operational hardening:** MFA, account recovery, backup review, Auth redirect allowlist and periodic access review.
5. **Optional integrations:** only after a separate security and privacy review.

Do not describe a deferred feature as implemented until code, deployment and end-to-end tests demonstrate it.
