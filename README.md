# Professional Digital Identity Portal

A lightweight, responsive, profile-driven academic identity and geospatial portfolio website. Built as a static site for GitHub Pages.

## MVP features

- Responsive landing page and mobile navigation
- About, research areas, selected outputs, projects and geospatial portfolio
- Editable content in `data/profile.json`
- Search/social metadata and Person structured data
- CV link, external professional links and favicon
- Accessible skip link, semantic sections and reduced-motion support
- GitHub Actions workflow for Pages deployment

## Run locally

No build step or package installation is required. Serve the repository root with any static HTTP server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Update profile content

Edit `data/profile.json`. Keep publication metadata accurate and replace the sample/summary entries with verified bibliographic records. Set `cvUrl` to a public PDF or institutional CV URL. The current value is a temporary institutional link, not a CV PDF.

## Deploy

1. Push changes to `main`.
2. In GitHub, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. The workflow at `.github/workflows/pages.yml` deploys the static site on each push to `main`.

Expected project URL: https://kumarnarendra0619.github.io/Professional-Digital-Identity-Portal/

## Scope and limitations

This is a static MVP. It does not implement private admin authentication, protected contact storage, server-side Google Sheets synchronisation, durable QR scan analytics or GPS tracking. Browser geolocation must be explicit, opt-in and served from HTTPS; durable collection requires a privacy-reviewed backend. Do not publish personal phone numbers or private email addresses in the public profile JSON.

## Project structure

```text
.
├── .github/workflows/pages.yml
├── assets/favicon.svg
├── data/profile.json
├── index.html
├── app.js
├── styles.css
└── README.md
```

## License

See [LICENSE](LICENSE).
