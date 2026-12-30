# Professional Digital Identity Portal

A responsive, profile-driven academic identity and geospatial portfolio website. The current MVP is a static site intended for GitHub Pages.

## MVP status

Implemented in the repository:
- Responsive academic profile with mobile navigation
- About, research themes, publications, projects and geospatial portfolio sections
- Profile-driven content loaded from `data/profile.json`
- Search/social metadata and Schema.org Person structured data
- CV link (hidden until a verified URL is configured)
- Professional external links and favicon
- Semantic landmarks, skip navigation and reduced-motion support
- GitHub Actions workflow for GitHub Pages deployment

## Run locally

No build step or package installation is required. From the repository root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Edit profile content

Edit `data/profile.json`. The supported fields are documented in [docs/PROFILE-CONTENT.md](docs/PROFILE-CONTENT.md).

Important:
- Add only verified publication records, awards, appointments and project statuses.
- Set `cvUrl` to a public, current CV PDF URL. The CV link remains hidden while this value is empty.
- Contact email is not currently exposed by the site. Avoid publishing private phone numbers or personal contact details in public JSON.
- Keep the profile factual; distinguish completed, ongoing and proposed projects.

## Deploy to GitHub Pages

1. Push changes to the `main` branch.
2. Open **Settings → Pages** in the repository.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. The workflow at `.github/workflows/pages.yml` deploys the repository root on pushes to `main`.

Expected URL: https://kumarnarendra0619.github.io/Professional-Digital-Identity-Portal/

A successful GitHub Actions run and the Pages settings are required before considering the site publicly deployed.

## Privacy and security boundary

This MVP is static. It does **not** provide:
- private admin authentication or a secure content-management dashboard
- protected contact storage or form submissions
- server-side Google Sheets synchronisation
- durable QR scan analytics
- GPS or approximate-location scan tracking

A static GitHub Pages site cannot securely hold API secrets or provide trusted server-side authorization. Any future scan-location feature must be explicit opt-in, HTTPS-only, purpose-limited, retention-controlled and backed by a privacy-reviewed service. Never silently collect precise location. Do not put API keys or private credentials in this repository.

See [docs/PRIVACY-AND-ROADMAP.md](docs/PRIVACY-AND-ROADMAP.md) before implementing those features.

## Project structure

```text
.
├── .github/workflows/pages.yml
├── assets/favicon.svg
├── data/profile.json
├── docs/
│   ├── PROFILE-CONTENT.md
│   └── PRIVACY-AND-ROADMAP.md
├── index.html
├── app.js
├── styles.css
└── README.md
```

## License

See [LICENSE](LICENSE).


## Secure admin roadmap

Phase 6 implementation: Supabase Auth + PostgreSQL + Row Level Security. Admin interface: /admin/. Apply the migration and follow [supabase/README.md](supabase/README.md) to configure the project and bootstrap the first administrator. See [docs/ADMIN-ARCHITECTURE.md](docs/ADMIN-ARCHITECTURE.md). The static GitHub Pages site does not provide authentication; authorization is enforced by Supabase RLS.
