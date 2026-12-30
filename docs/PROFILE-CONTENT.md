# Profile content guide

All public profile content is stored in `data/profile.json`. Edit this file using valid JSON (double quotes, no trailing commas). The page loads this file at runtime.

## Supported fields

| Field | Purpose |
|---|---|
| `name` | Public professional name |
| `shortTitle` | Browser title descriptor |
| `role` | Current public-facing role |
| `institution` | Institution / affiliation |
| `summary` | Short hero summary |
| `about` | Longer professional introduction |
| `cvUrl` | Public CV PDF URL; leave empty until verified |
| `researchAreas` | Array of `title` and `description` objects |
| `publications` | Array of `year` and `title` objects |
| `projects` | Array of `type`, `title` and `description` objects |
| `links` | Array of `label` and `url` objects |

## Publication record quality

For each publication, use a complete and verifiable citation where possible: authors, year, title, journal/book, volume/issue, pages and DOI/URL. Do not add accepted, submitted or proposed work as published output. Clearly label forthcoming or accepted work.

## Project status

Use precise status labels in the `type` field, such as `COMPLETED RESEARCH`, `ONGOING PROJECT`, `PROPOSED FRAMEWORK` or `OPEN GEOSPATIAL INITIATIVE`. Do not imply that a proposed concept is a completed deployment.

## Validation

After editing:
1. Validate JSON syntax.
2. Open the site locally and check every section.
3. Check all external links and CV URL.
4. Check the mobile layout and keyboard navigation.
5. Confirm that no private contact data or credentials have been added.
