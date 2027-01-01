# Wasel GIE — READ FIRST (handoff, Dec 12, 2026 ~23:30 Cairo)

## 0. Ahmed's rule for every change (his words, Dec 12)

- **Wasel Scheduler Version 4** (25 Dec 00:09 Cairo, rollback = Version 3): timers for the 15 soonest times; a run stops starting emails after 4.5 min and the rest go next run; a failed draft is retried 10 min later (3 tries), then kept in the user property 'failed'.> «تعليمات عدم تغير اي شي تاني ابدا او المساس بشيء واحنا بنغير التعديلات دي»

Change **only** what Ahmed asked for. Never remove, alter, restyle or "tidy" anything else (code, text, sheet data, versions, settings) while applying a change. When he says «قولي قبل ما تنفذ», explain the plan and change nothing until he says go. Talk to him in Egyptian Arabic; button and tab names stay in English as on screen.

## 1. Live state right now
- **Released: `0.1.55`** (Windows + Mac), Jan 1, 2027. 15 changes: the Options menu scrolls inside the window; real number of files; optional Competition website and Registration form links for judges and participants; no Company portfolio line in Legacy emails; second video for SeaPerch North Africa; an email edit stays in its own competition (`tplBy`); messages say who and where and open it; Gmail is read at a steady pace and what was read is kept encrypted; small WhatsApp window with Back to Wasel; "From our records"; program tables by Egypt, UAE and several countries. The bridge did not change (Version 10).
- **Released: `0.1.54`** (Windows + Mac), Dec 31, 2026. The top menu is Home, Legacy, Participants, Partners, Judges. The Egypt / UAE switch and the Dashboard show only inside a group. Success stories: 43, each source opened again. The bridge did not change (Version 10).
- **Released: `0.1.53`** (Windows + Mac), Dec 31, 2026. Settings, owner only: "Who uses Wasel" (who opened the app, when, which version and computer). Every success card opens its people. Bridge: Version 10 on the same deployment (`accessSeen`, and `load` keeps who opened the app). Rollback: Version 9.
- **Released: `0.1.52`** (Windows + Mac), Dec 31, 2026. Clearer program colours, current UAE Hackathon and SeaPerch West Asia logos, no "clubs", Pilot and Copilot are members, no Supervisor filter (the search finds them), English names before Arabic ones, a source opens on the name. The bridge did not change (Version 9).
- **Released: `0.1.51`** (Windows + Mac), Dec 31, 2026. Legacy comes packed and all at once at sign-in, so the first opening does not wait; dashboard sentences follow the filters, right new/returning counts, weak questions hidden. Bridge: Version 9 on the same deployment (`legacyAll`, packed `legacyLoad`, hidden tab "Quick copy"). Rollback: Version 8.
- **Released: `0.1.50`** (Windows + Mac), Dec 30, 2026. Four ready Legacy emails, clean Excel download, clearer dashboard with program logos, Legacy opens from an encrypted copy on the device, Import fixes. The bridge did not change.
- **Released: `0.1.49`** (Windows + Mac), Dec 30, 2026. Legacy dashboard: every number opens its people, teams or places; calmer success stories with checked sources; Egypt and the UAE apart; FinTech under the UAE; people with no email and no phone are out of the data.
- **Released:** `0.1.35` (Windows + Mac), Dec 12 ~00:35 UTC, from commit `693db34` on `main` (design pass: fonts ship with the app, toolbar/toggle fixes, "0" not "+0", Olomngy's own sign-in, reply preview fixes, 3olomngy portfolio v6). Installers are published to GitHub Releases of `ahmedemad-ui/Wasel-GIE-downloads` and `ahmedemad-ui/Wasel-GIE` (tag `v<version>`).
- **Nothing local-only is waiting:** `main` on GitHub = the released code. No unapproved app change is pending in git.
- **Data bridge (Apps Script, bound to the Wasel data sheet):** Version 5 on the same deployment (Dec 20, 2026: adds `setAi`, `files`, `file`; AI columns found by header name: الطلب، الرد المقترح، الملف المقترح، حالة الموافقة; reads PDFs only from Application > Wasel > PDF; Drive read access granted by running `authorizeDrive`). `backend/Code.gs` in this repo is the source.
- **Website:** home + privacy pages at https://ahmedemad-ui.github.io/Wasel-GIE/ (GitHub Pages from `main` → `/docs`). Don't edit `docs/` unless Ahmed asks.
- **Olomngy (علومنجي):** signs in with its own Google client (only `essam3olomngy@gmail.com`). The client file `src/oauth-olo.json` is **never** committed (public repo): release builds write it from the repo secret `OLO_OAUTH_JSON`, which Ahmed added himself.

## 2. Open notes (not done — only when Ahmed says)
1. **Secret in the public repo:** `src/oauth.json` (Wasel's Desktop Google sign-in client, id + secret) is committed and public. Plan offered, not approved: move it to a repo secret written at build time (like `OLO_OAUTH_JSON`), then Ahmed creates a new client secret in Google Cloud and disables the old one after the team has updated. Agents never create, read out or paste secrets.
2. Project card wording not changed: Ground Robotics card says "8th edition, 80 participants" and "IEEE RAS as technical partner" — check with Ahmed before touching.
3. The older pending lists (wasel-NEXT-VERSION-changes, addons 9 Dec, links override) live in Ahmed's old claude.ai project files; most items shipped in 0.1.34/0.1.35. Confirm with him before building any of them.

## 3. Rules that stay
- The repo is **public** (free Actions minutes). Never commit secrets, tokens or `src/oauth-olo.json`.
- Commit as `git -c user.name="Ahmed Emad" -c user.email="ahmed.emad@gie.xyz" commit`.
- **Bumping `version` in `package.json` and pushing to `main` builds and publishes Windows** (`release.yml`); installed apps update themselves. Only with Ahmed's explicit go («ارفع»). Batch fixes into one release.
- Mac: Actions → `release-mac.yml` → Run workflow (manual).
- Apps Script change = save + new version on the same deployment (Deploy → Manage deployments → Edit → New version).

## 4. Release → Drive → links (only after his go)
1. Bump version, push; run the Mac workflow; check the Windows `Setup.exe` and Mac `.dmg` are on the GitHub release.
2. Drive (account `ahmed.emad@gie.xyz`): Windows → folder **"Wasl-GIE/Windows"** (`10W2MbQpHK4WDEFpcuuMOC3PbCZBB7-bS`), Mac → **"Wasl-GIE/Macbook"** (`1zqwKyC9imq_1cUaSq1lSrxNdg344TPxN`). Upload with **Composio `GOOGLEDRIVE_UPLOAD_FROM_URL`** from the public GitHub release URLs (the Drive connector refuses files over ~7 MB), named `Wasel-GIE-Setup-<version>.exe` / `Wasel-GIE-mac-<version>.dmg`. Check sizes match, then trash the previous version's file in each folder (Composio). Touch nothing else; sharing comes from the folders, add no shares.
   - Now there: `Wasel-GIE-Setup-0.1.35.exe` (`115catr0FYj116bvP5KLGBHg6LtsQm9xn`), `Wasel-GIE-mac-0.1.35.dmg` (`1eqn3tA0uCOJcNheGf4hgv4xPha-X0tgw`).
   - Other apps (same account): MARSAD → "MARSAD - GIE" (`1dmmy5Avyn0S55pyOAJjt-wOYTTM8S9Hj`); Pulse → "GIE Pulse" (`1N0uc4VQQRer4eNLtzcCQghhy1i4SbRWv`).
3. Give Ahmed, short, in Egyptian Arabic: the Drive view links `https://drive.google.com/file/d/<id>/view` for Windows and Mac.


## 0.1.40 to 0.1.42 (Dec 20, 2026)
- Sign-in file `src/oauth.json` is no longer in git: the release workflows write it from the `WASEL_OAUTH_JSON` secret. The Gemini key comes from `WASEL_GEMINI_KEY` into `src/gemini.json` (also git-ignored). Key lives in Cloud project wasel-gie, restricted to the Gemini API.
- AI replies: Gemini classifies replies (fallback: keyword rules), writes the request, a suggested answer and a suggested PDF; nothing is sent until someone presses Send answer, or Orion writes موافق in حالة الموافقة (Wasel then sends from the inbox that got the reply and sets اتبعت). بيتبعت is a short-lived claim written only by Wasel.
- 0.1.41: 2.5 Flash is closed to new keys, so src/ai.js asks Google which Flash models the key can use (newest first) and keeps a fixed list only as a fallback. The release build runs one test reply through src/ai.js and prints only the model and tag.
- 0.1.42: models tried in order gemini-flash-lite-latest, gemini-flash-latest, then the newest numbered Flash models the key lists; a busy model (503) gets one retry, then the next model. Hand-run check: Actions > Gemini check (prints no key; set WASEL_AI_DEBUG=1 for the log).

## 0.1.43 (Dec 21, 2026, on branch `claude/wasel-0.1.43`, NOT released; Ahmed says this is the last Wasel change)
- 3olomngy follow-ups go through the same Scheduler as the other projects: follow-up 3 days, second 7 days later, thank-you at 30 days, skipped for anyone who replied. Drafts wait in the 3olomngy Gmail; Wasel opens the Scheduler's public link (`/macros/s/…`, same script) through Google's AccountChooser for `essam3olomngy@gmail.com`, so the job runs as that Gmail. Needs the Scheduler deployment's access set to "Anyone with Google account", and the 3olomngy Gmail to allow the script once.
- 3olomngy emails sent before 0.1.43 (from Dec 13) with no planned follow-up: Wasel offers once a day to schedule them (pop-up "Schedule the 3olomngy follow-ups"). The old in-app reminder ("3olomngy emails are due" + Send now) still covers anyone not planned in the Scheduler.
- The app reads the AI columns by header name (the bridge's load already hands them after column K in a fixed order, so this is only a guard; it also picks up the new reply-day column).
- New column `تاريخ الرد` (reply day, yyyy-mm-dd, plain text) after `حالة الموافقة`; written with each suggestion and filled for older suggestions once per session.
- `الملف المقترح` holds the file's Drive link (GIE projects; 3olomngy keeps file names). Sending accepts a link or a name; a link must point to a file inside Application > Wasel > PDF (the Apps Script refuses others). Empty cell = no attachment.
- A reply already answered by hand in Gmail (anything sent To/Cc that person after their latest real reply) gets no suggestion; a waiting suggestion for it is closed (approval `اتبعت`, reply and file cleared, note "Answered by hand in Gmail"), and an approved one isn't sent.
- Stray "," line after "Dear Name," removed from suggested answers (src/ai.js tidy).
- Not changed (listed only): Schedule (pick a time) is still off for 3olomngy; `مرفوض` only shows as Rejected; approved answers go out only while that person's Wasel is open.
- Backend (done Dec 21): data bridge deployed as Version 6 on the same deployment (AI_HEADERS + replyAt, reply day kept as text; tested on TEST ROW 194 of SeaPerch North Africa, written and cleared). Wasel Scheduler: same Version 3, access changed to "Anyone with Google account" (needed for the 3olomngy Gmail); the old /a/macros/gie.xyz/ link still works for GIE.
- Sheet (done Dec 21): header `تاريخ الرد` added in every tab with AI columns; 9 waiting suggestions in SeaPerch North Africa that Ahmed had already answered by hand in Gmail (Nour/Suez Canal Bank, Jacinthe/NBE, Maha, Laila, Joumana, Beshoy, Rana, Salma, Raghda) closed as the app would (approval اتبعت, reply and file cleared, note); reply day filled for the other 8; their partner-pack file names turned into Drive links.
- Still needs a person: the 3olomngy Gmail has to allow the Scheduler once (Google may show an unverified-app warning: Advanced > Go to Wasel Scheduler).


## Dec 26, 2026 — 0.1.44
- App: notes are added on the bridge (never overwritten); WhatsApp-only rows checked by phone; each email first holds its row (`claim`, 5 min) so two teammates never email the same person; "follow-up planned" written only after the Scheduler tab opens; the 3-minute check redraws only when data changed and keeps your scroll place; list shows 150 rows then "Show more"; a stuck "بيتبعت" frees after 15 min; replies matched by the whole address; the AI answer goes to the colleague who replied; attachment size checked as sent (about +33%), warning over 10 MB, refused over 25 MB; clearer dashboard labels (last 30 days, sponsor follow-ups, all-time replies, verified contacts counted by email).
- Bridge: Version 7 on the same deployment (Dec 26, 12:37 AM). The live project keeps the old minified Code.gs and adds a file Claim.gs (new setStatus_, claim_, and a doPost wrapper for action 'claim'); backend/Code.gs here has the same logic written in. Rollback: Version 6.

## Dec 30, 2026 — 0.1.45
- App: start screen (Legacy / Potential participants / Potential sponsors / Potential judges), Legacy with filters per program and a dashboard, Import in Legacy only (team sheets wait for Ahmed's approval), Settings > Who sees what (Ahmed only), judges tab in every project, the 3olomngy button after 5 clicks on the GIE logo.
- Legacy data is in its own private spreadsheet (owner only). Its id is in the bridge's script property LEGACY_ID, never in this public repo, and neither is any of the data.
- Bridge: backend/Code.gs is the whole code again (Claim.gs is not needed any more). Rollback: Version 7.
- Tests: `npm test` (the bridge), `test/server.js` runs the bridge locally for screen checks.

## Dec 30, 2026 — 0.1.46
- Legacy opens on two regions (Egypt, UAE and the Gulf). New Legacy dashboard: one colour per meaning, boys blue and girls pink, real maps of Egypt and the UAE (OpenStreetMap credit must stay), even rows, achievements by program with a public source each (`legacy-wins.js`).
- Older Underwater and Ground lists saved without a season are placed in the nearest one for the charts only (`legacy-seasons.js`, shown with ≈). Emails never name a guessed season.
- Three more programs have data: Arab FinTech Challenge, UAE AI & IoT, NASA Space Apps UAE (their tabs are in the private Legacy sheet).
- `norm.js`: British University in Dubai is no longer read as BUE; more spellings of the emirates are understood.
- No bridge change (Version 8). Rollback: v0.1.45.

## Dec 30, 2026 — 0.1.47
- Legacy list: phone and email columns, numbers next to each filter choice are the people left with the other filters on, "Potential partners", one explaining line under each card, the Dashboard button opens the dashboard of the section you are in.
- People whose university or school name was never written show "University / School (name not provided)" or "Name not provided" (`QL`, `orgL` in legacy.js). On screen and in Excel only: the sheet keeps "Not recorded", it is never counted as an institution and never goes in an email.
- Dashboard: the girls sentence appears only when at least 90% of the people are recorded as a boy or a girl.
- No bridge change (Version 8). Rollback: v0.1.46.

## Dec 30, 2026 — 0.1.48
- Same as 0.1.47 (its Windows file went out before the Mac one was built; do not use it) plus: the program cards in Legacy refresh their numbers when the Legacy sheet was changed by hand.
