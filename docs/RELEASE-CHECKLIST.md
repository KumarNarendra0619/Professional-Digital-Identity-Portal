# Release QA and production freeze checklist

Use this checklist before declaring the portal production-ready. Repository inspection and a successful GitHub Pages deployment do not replace live tests.

## A. Repository and static application

- [ ] GitHub Actions validation workflow passes.
- [ ] GitHub Pages deployment workflow passes.
- [ ] Public site loads over HTTPS.
- [ ] Hard refresh shows the current release.
- [ ] Desktop and mobile layouts are checked.
- [ ] Navigation, section anchors, QR code, copy-link and vCard actions work.
- [ ] CV PDF and external links open the intended destinations.
- [ ] Browser console has no uncaught errors.
- [ ] Profile data is factually reviewed and no private data is exposed.

## B. Supabase configuration

- [ ] Correct Supabase project URL and publishable/anon key are configured in `supabase-config.js`.
- [ ] SQL migration has been applied successfully in the intended project.
- [ ] Email provider is enabled.
- [ ] Public sign-ups are disabled.
- [ ] Owner account exists in Supabase Auth.
- [ ] Only the intended owner/admin UUID is present in `public.admin_users`.
- [ ] Auth site URL and redirect allowlist include the deployed portal/admin URL.
- [ ] MFA is enabled where supported and account recovery is understood.
- [ ] Backups and project-owner access are reviewed.

## C. Authorization tests — execute against the live Supabase project

| Actor | Expected result | Pass |
|---|---|---|
| Anonymous visitor | Can read the published profile only | [ ] |
| Anonymous visitor | Cannot read drafts or audit history | [ ] |
| Anonymous visitor | Cannot insert/update/delete profile versions | [ ] |
| Authenticated non-admin | Can read published profile only | [ ] |
| Authenticated non-admin | Cannot read drafts or audit history | [ ] |
| Authenticated non-admin | Cannot save or publish a draft | [ ] |
| Approved admin | Can sign in and read versions/audit history | [ ] |
| Approved admin | Can save and update a draft | [ ] |
| Approved admin | Can publish a selected draft | [ ] |
| Approved admin | Can sign out and lose the admin session | [ ] |

Do not test only by hiding buttons in the browser. Verify actual API/database responses under each actor's session.

## D. Publish and fallback tests

- [ ] Load the committed local JSON profile in the admin editor.
- [ ] Validate and save it as a draft.
- [ ] Confirm the public site still shows the old published profile before publish.
- [ ] Publish the selected draft.
- [ ] Confirm the public site displays the new published profile.
- [ ] Confirm the previous published version is archived.
- [ ] Confirm audit history records draft creation/update and publish.
- [ ] Confirm local JSON fallback works when Supabase is unavailable or no published row exists.
- [ ] Confirm a failed publish does not remove the previous published profile.

## E. Secret and privacy review

- [ ] No service-role key, database password or privileged token exists in tracked files.
- [ ] No privileged key is present in browser requests or GitHub Pages artifacts.
- [ ] Public profile content contains no private contact details or sensitive personal information.
- [ ] No GPS/location collection or QR scan tracking is active without a separately approved privacy design.

## Final release approval

Only approve the production freeze when sections A–E have been tested and the results recorded. If any live Supabase test cannot be performed, mark the admin release as **not verified**, not passed.

Release owner: ____________________

Verification date: ____________________

Commit SHA: ____________________

Decision: [ ] Approved  [ ] Hold
