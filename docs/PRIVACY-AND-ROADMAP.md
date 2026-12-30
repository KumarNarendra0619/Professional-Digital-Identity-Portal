# Privacy boundary and product roadmap

## Current static MVP

The site is a public, static profile. Its browser code and JSON content are visible to every visitor. There is no private admin area, user account, protected database, form backend or server-side secret storage.

## Features deferred beyond MVP

| Feature | Why it is deferred | Required architecture |
|---|---|---|
| Private admin/editor | Static hosting cannot provide trusted authentication | Auth provider + server-side authorization + database |
| Google Sheets sync | Browser-side credentials would expose secrets | Serverless function with scoped credentials |
| QR scan analytics | Static pages cannot securely persist events | Consent-aware event endpoint + retention policy |
| Approximate/GPS scan location | Location is personal data and browser permission is not blanket consent | Explicit opt-in, HTTPS, purpose notice, minimal precision, backend controls |
| 3D scan globe | Depends on a legitimate, privacy-reviewed event dataset | Aggregated/anonymised event store and map visualisation |

## Geolocation rules for any future implementation

- No location request on page load or ordinary page visit.
- Explain the purpose before asking for browser permission.
- Make participation optional and provide a clear decline path.
- Separate QR scan counting from location sharing; a scan must not imply location consent.
- Prefer coarse aggregation; do not retain raw coordinates unless essential and explicitly consented.
- Define retention, deletion, access control and a contact route before collection.
- Do not expose scan histories or visitor-level locations publicly.

## Delivery roadmap

1. **MVP:** public profile, responsive design, verified content, CV link and GitHub Pages.
2. **Content quality:** verified publications, awards, projects, CV and external profile links.
3. **Private editor:** authentication, role-based access and database-backed profile editing.
4. **Integrations:** server-side Sheets sync and controlled QR analytics.
5. **Optional geospatial layer:** opt-in approximate/GPS collection and aggregated 3D visualisation only after privacy review.

Do not describe deferred items as implemented until code, deployment and end-to-end tests demonstrate them.


## Secure admin architecture (Phase 6)

The proposed secure admin design is documented in [ADMIN-ARCHITECTURE.md](ADMIN-ARCHITECTURE.md). Supabase Auth + PostgreSQL + RLS is the recommended backend, pending explicit provider confirmation. No login UI, credentials, or database integration is active yet. GitHub Pages remains the static public frontend only.


## Phase 6 implementation

The repository now includes a Supabase-backed admin interface at /admin/, an RLS migration, versioned drafts, atomic publishing and an audit log. It is not operational until a Supabase project is configured, the migration is applied, and the first administrator is manually bootstrapped. The public profile falls back to data/profile.json until a published database version is available.
