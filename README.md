# Wasel GIE

Desktop app (Windows + Mac) for GIE outreach: verified sponsor and participant contacts for every project in Egypt and the UAE.

- Sign in with a GIE Google account (internal only).
- Data lives in one shared Google Sheet (one tab per project, columns A–J). Every change shows up for the whole team.
- Emails go out from each person's own Gmail, max 40 a day, a few seconds apart.
- Updates install automatically from GitHub Releases.

## Release a new version
1. Bump `version` in `package.json`.
2. Push a tag: `git tag v0.1.1 && git push origin v0.1.1`.
3. GitHub Actions builds the Windows installer and the Mac app and publishes them. Installed apps update themselves.
