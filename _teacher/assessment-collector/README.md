# Assessment history collector

An Apps Script bound to the trust's **Assessment History** Sheet, deployed as a **web app** by the **data owner** (a named person: the trust doesn't allow shared accounts). Opted-in teachers' hubs (`hub-history.js`) POST anonymous score snapshots to it; it checks them and writes the rows to the Sheet. Why and how: `Knowledge Base/project_assessment_history_plan.md`. Data protection: the DPIA linked there.

**Pilot: Outwood Grange only** (agreed verbally 2026-11-30), until the DPO signs off the DPIA for the trust. While `COLLECTOR_URL` in `hub-history.js` is empty, the hub sends nothing, doesn't show the opt-in switch and signs in as it always has.

```
Teacher's hub (browser)                                   Apps Script web app (runs as the data owner)
  names and IDs removed here                                1. Google checks the ID token
  POST { idToken, snapshots }  ───────────────────────▶    2. hub's client? Grange address? verified? unexpired?
                               ◀───────────────────────    3. fields, sizes, hourly limit → Rows tab of the Sheet
  keeps { accepted, rejected } in this browser
```

## Safeguards

The URL can be reached by anyone, so every request has to earn its way in. In `Code.gs`:

1. **Who's sending.** Every request carries the teacher's Google **ID token**. Google checks its signature (`tokeninfo`), and the script accepts it only if it was made for the hub's own sign-in client (`CONFIG.clientId`), hasn't expired, and is for a verified address at a school taking part. An ID token proves who someone is but can't be used to act as them: the hub never sends its access token.
2. **The school comes from the token**, never from what was sent, so nobody can send rows as another school, or replace another school's rows.
3. **Sending only writes.** The answer to a hub says only which snapshots were accepted or rejected. The only things anyone can read through the URL are items 8 and 8a.
4. **Strict checks:** allowed fields only (no names or IDs fit), 1 MB per request, 50 snapshots per request, 400 students per snapshot.
5. **An hourly limit:** 30 requests per teacher, plus a lock so two requests can't clash.
6. **No teacher identity kept.** The token is checked and dropped. The hourly count is kept under a one-way hash of the Google account number, for an hour. The log says only the school and how many were accepted.
7. **An off switch:** **Project Settings → Script properties**, add `OFF` = `1` (delete it to turn back on). Or **Deploy → Manage deployments → Archive**, which kills the URL.
8. **Students see only their own school's bands.** The Y9 L7 page sends `{ ask: 'bands', work, version, courseId }` with the student's own ID token (same checks as item 1). Every school's students are `@student.outwood.com` (`CONFIG.studentDomains`), so the school is looked up from their Classroom class ID in **Rows**: a class needs scores there first. The class ID is not stored, and a student account can't send scores or ask for grades. The answer is three cut-off scores (top 10%, quarter, half) from the **Bands** tab, or nothing when the school has fewer than 60 sittings (`CONFIG.minBandGroup`). The student's score is never sent. Off switch for this alone: script property `BANDS_OFF` = `1`.
8a. **Suggested grades: cut-offs only.** The hub's ⚙ **Suggested grades for this class** sends `{ ask: 'grades', work, workId }` with the teacher's ID token. The answer gives, for each version of that test, the score needed for grades 9 to 1, the counts behind them (all sittings, that version's, how many classes) and the version the **Versions** tab gives that assignment. It holds no scores, classes or schools. The hub puts names to grades in the teacher's browser. An ID token doesn't say who is a teacher, so a student at a school taking part could ask too and see the cut-offs; they would learn nothing about anyone else. Off switch for this alone: script property `GRADES_OFF` = `1`.
9. **The hub fails silently.** It sends in the background after the grade sync, with a 30 s limit, and ignores every error.

## Schools taking part

Two lists, which must match (a unit test checks): `SCHOOLS` in `hub-history.js` and `CONFIG.schools` in `Code.gs`. Each entry is an email domain and covers the schools under it.

- **Now (pilot):** `['grange.outwood.com']`. Teachers at other schools don't see the switch and their hub sends nothing; the script would refuse them anyway.
- **Trust roll-out (after the DPIA is signed off):** `['outwood.com']`, or add schools one at a time. Push the hub, paste the new `Code.gs` and deploy a new version (see Updating). The Sheet and Grange's pilot history stay as they are.

## Set up (once)

The **data owner** does every step with their own account.

1. Make a Google Sheet in a trust **Shared Drive**, named `Assessment History`. Because it lives in the Shared Drive, the trust owns the data, not the person.
2. In the Sheet: **Extensions → Apps Script**. Replace `Code.gs` with this folder's `Code.gs` and save.
3. Run `selfTest` once (pick it in the function list, **Run**) and allow what it asks (the Sheet, fetching from Google, cache). The log should end `{"ok":false,"error":"not allowed"}`: a made-up token was refused.
4. **Deploy → New deployment → Web app.** Execute as: **Me**. Who has access: **Anyone**. (If **Anyone** isn't offered, the trust has turned it off and only IT can change that.) Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`).
5. **Triggers → Add trigger:** `purgeOld`, time-driven, daily (deletes rows more than 6 years old).
6. Put the URL in `COLLECTOR_URL` in `hub-history.js` and push. The URL doesn't show who owns the script.
7. Share the Sheet: edit access for the data owner only; view access for up to 2 named deputies. Leaders get a Looker Studio report on the **Distributions** tab, not the Sheet.

## Tabs it writes

- **Rows**: one row per student per assignment.
- **Distributions**: n and 101 percentile points per work + version (5 or more).
- **Equating**: for each assessment and older version sat by 100+ students (and a current version sat by 100+), the current-version score for each score 0–100.
- **Bands**: the cut-offs students see in L7, per school + assessment + version, from 60+ sittings.
- **Grades**: for each assessment + version (sat 5+ times, the test 60+ times in all), the score needed for each suggested grade, 9 down to 1 (`cuts`; empty = can't be reached on that version). Every version is placed on one scale for the year group, then cut at the national GCSE maths %s (`CONFIG.gradeCumulative`, England, age 16; **update it each September** from JCQ Table 2). While each version was sat by one class, the unit's classwork (the same pages for every class) decides how much of the gap between versions comes from the classes: `shift` is how far that version's classes sat from the year group in classwork (in z), and `anchored` = false when a class has no classwork to compare. `anchors` lists the classwork pages compared (done by 2+ classes) with how many scores each, so the hub's panel can show teachers what went into the grades; after redeploying, run `rebuildSummaries()` once to fill it in. `places` is each mark's (0–100) place in the year group as a normal score, so a hub can combine a student's tests into an **overall grade** (asked for with `tests: [{ work, workId }, …]`, up to `CONFIG.maxGradeTests`; the answer adds the grade %s, which work marked in Classroom needs too). After redeploying, run `rebuildSummaries()` once so the Grades tab has it; until then the hub ranks those tests within each class.
- **Estimate** (you type this one): `school`, `work`, `version`, `top10`, `top25`, `top50`: a school's estimated cut-offs for a test, used until there are 60 sittings of that version (real bands then replace them by themselves; the Bands tab's `source` says which). Kept in the Sheet, not the public code, so only a signed-in student of that school can read them. Run `rebuildSummaries` after editing it.
- **Versions** (you type this one): `workId` and `version`, one row per class's assignment, for sittings saved before the assessment page recorded its version. Work each one out from when the class sat it and when each version went live (`gh run list` for the page's commits). After editing it, run `rebuildSummaries` from the editor. A version the page recorded always wins, and a hub resending its rows can't undo a tag.

## Checking it works

In the hub, sign in, open ⚙ and tick **Share anonymous scores with the trust**. The hub signs in to Google once more (to get the ID token; no new permission is asked for). After the grade sync, the browser console says `Score history: N assignments sent`, and rows appear in **Rows**. **Executions** in the Apps Script editor lists each request and its log.

## Updating

Paste the new `Code.gs` and save, then **Deploy → Manage deployments → ✎ (edit) → Version: New version → Deploy**. The URL stays the same. Saving alone doesn't change what the web app runs.

## Handing over (when the data owner leaves or changes)

The web app runs as the person who deployed it and stops when their account is closed, so do this **before** they leave:

1. The new data owner gets edit access to the Sheet (it stays in the Shared Drive).
2. They open **Extensions → Apps Script**, deploy a new web app as themselves (Set up step 4) and add the `purgeOld` trigger.
3. Put their URL in `COLLECTOR_URL` and push. The old owner archives their deployment and deletes their trigger.
4. Update the DPIA's sign-off table with the new data owner.

If the old account closes first, nothing is lost: the Sheet is in the Shared Drive, the hubs fail silently, and they resend whatever wasn't accepted once the new URL is in.

## Tests

`collector.test.js` loads `Code.gs` in Node and tests its pure functions (token claims, request checks, applying snapshots, distributions): `npx vitest run _teacher/assessment-collector`. Google's token check, the Sheet and the cache aren't tested there; check them by hand as above.
