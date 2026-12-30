# Professional Digital Identity Portal

A responsive, profile-driven academic identity and geospatial portfolio website for Dr. Narendra Kumar. The public frontend is hosted on GitHub Pages; Supabase provides the optional database-backed profile publishing and administrator workflow.

## Release status

**Implementation baseline:** public website, profile data, GitHub Pages deployment workflow, Supabase admin interface and SQL migration are present in the repository.

**Production verification:** pending owner-side checks of the live website, Supabase project configuration, authentication, Row Level Security and publish workflow. A successful GitHub Pages deployment verifies hosting only; it does not certify Supabase security or end-to-end functionality.

## Implemented features

- Responsive public academic profile and geospatial portfolio
- Profile-driven research, publications, projects, awards, professional roles and qualifications
- Public CV PDF link and external profile links
- Search/social metadata and Schema.org Person structured data
- Accessible navigation, skip link and reduced-motion support
- QR code, profile-link copy and downloadable vCard features
- Supabase Auth sign-in interface at `/admin/`
- Versioned profile drafts, publish workflow and audit history
- PostgreSQL migration with RLS policies and an administrator-only publish function
- Public profile read from the published Supabase version, with local JSON fallback
- GitHub Actions deployment and repository validation workflows

## Run locally

No build step is required. From the repository root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Edit profile content

Edit `data/profile.json`. Supported fields and content-quality rules are documented in [docs/PROFILE-CONTENT.md](docs/PROFILE-CONTENT.md). Keep all awards, appointments, publications and project statuses factual. Distinguish accepted, published, ongoing and proposed work. Do not publish private contact details or credentials.

## Supabase setup and admin workflow

GitHub Pages is static hosting. It does not authenticate users or enforce authorization. Supabase Auth and PostgreSQL RLS are the security boundary for the admin workflow.

1. Create or select the Supabase project.
2. Apply [supabase/migrations/001_secure_profile_admin.sql](supabase/migrations/001_secure_profile_admin.sql) in the Supabase SQL Editor.
3. Enable email authentication and disable public sign-ups.
4. Create the owner account in Supabase Authentication.
5. Manually bootstrap the approved administrator using [supabase/README.md](supabase/README.md).
6. Configure the public project URL and publishable/anon key in `supabase-config.js`. Never put a service-role key or database password in frontend files.
7. Open `/admin/`, sign in, load `data/profile.json`, validate it, save a draft and publish it.
8. Complete [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

The Supabase URL and publishable/anon key are browser-visible by design. Correct RLS—not secrecy of the public key—must protect data. Do not consider the admin feature production-ready until anonymous, authenticated non-admin and approved-admin tests pass against the actual Supabase project.

## Deploy to GitHub Pages

1. Push changes to `main`.
2. In repository **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/pages.yml` deploys the site.
4. Check the GitHub Actions run and open the deployed site.

Expected URL: https://kumarnarendra0619.github.io/Professional-Digital-Identity-Portal/

A successful deployment confirms that GitHub Pages received the site artifact. It does not confirm Supabase configuration or application-level security.

## Privacy and security boundary

No visitor GPS/location tracking, QR scan analytics, protected contact storage, public registration or Google Sheets synchronisation is included in this release. Do not add such collection without explicit purpose, consent, minimisation, retention and access controls.

See [docs/PRIVACY-AND-ROADMAP.md](docs/PRIVACY-AND-ROADMAP.md) and [docs/ADMIN-ARCHITECTURE.md](docs/ADMIN-ARCHITECTURE.md).

## Project structure

```text
.
├── .github/workflows/
│   ├── pages.yml
│   └── validate.yml
├── admin/
├── assets/
├── data/profile.json
├── docs/
├── scripts/validate-profile.mjs
├── supabase/migrations/
├── supabase-config.js
├── index.html
├── app.js
├── styles.css
└── README.md
```

## License

See [LICENSE](LICENSE).
