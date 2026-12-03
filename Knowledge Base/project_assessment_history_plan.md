# Assessment history and suggested grades: plan

Status: **planned 2026-11-27.** Phase 1 (the collector) is built. **Pilot (agreed verbally 2026-11-30): Outwood Grange only** (Computing lead + Grange teachers), until the DPIA is signed off for the trust. Nothing is collected until the collector web app's URL is set in `hub-history.js` (`COLLECTOR_URL`).

**Pilot → trust roll-out.** The schools taking part are `SCHOOLS` in `hub-history.js` and `CONFIG.schools` in the collector's `Code.gs`, both `['grange.outwood.com']` now. Teachers at other schools don't see the opt-in switch and their hub sends nothing; the collector would refuse them anyway. To roll out once the DPIA is signed off, set both to `['outwood.com']` (a domain covers every school under it; or add schools one at a time), push, paste the new `Code.gs` and deploy a new version. Nothing else changes: same Sheet, same rows, and Grange's pilot history stays.

- DPIA: https://claude.ai/artifact/TeQAskY24r5tmbMF412Cwu
- One-page summary for the DPO: https://claude.ai/artifact/UzkTztSsY6Ub4grVJQa9J9

## Goal

A trust-wide history of Computing scores, kept without student names or IDs, so that:

1. cohorts, schools and years can be compared, and
2. the hub can show each teacher a **suggested** report grade for each of their students. The teacher's professional judgement always wins; nothing is written to reports.

## Decisions

| Decision | Choice |
| --- | --- |
| Where scores come from | The teacher's hub, after grade sync. Students' pages never send scores to the collector |
| Students' bands (decided 2026-11-30) | After an assessment (Y9 Python L7), a student in the top half of **their own school** sees "top 10%", "top quarter" or "top half"; everyone else sees their strongest section, in the same card, so nobody stands out. No exact percentile. Only from a school cohort of **60+** sittings. The teacher can post the lesson with `&cohort=off` (hub ⚙ switch) |
| Where they go | An Apps Script **web app** bound to the trust Sheet, deployed by the data owner (Nick: the trust allows no shared accounts; the URL doesn't show who owns it). The hub POSTs anonymous snapshots to it. Decided 2026-11-30, replacing a Drive mailbox (outbox/inbox files shared with the data owner), which would have put the data owner's email address in the public repo |
| Student identity | None centrally. Names are matched to grades only in the teacher's browser |
| Who can send | A teacher at a school taking part, proved by their Google **ID token** for the hub's own sign-in client (checked with Google). The token's address sets the school. An ID token can't be used to act as the teacher; the access token is never sent |
| Google permission | None new. An opted-in teacher signs in once more, so Google adds an ID token (`openid`); everyone else's sign-in is unchanged |
| Opting in | Each teacher, in the hub's ⚙ menu (off by default) |
| Percentile → grade | National GCSE maths cumulative grade %s (JCQ, England, 16-year-olds), from the summer before the school year. Kept as a setting |
| Combining evidence | The unit's one assessment carries most weight; recent classwork adds to it (percentile-normalised, lower weight, work not done ≠ 0) |
| No assessment yet | Suggest from classwork alone, flagged **unreliable: classwork only** |
| Norm referencing | Boundaries set from the trust's percentiles, then fixed for the year, so next year is compared against them from day one |
| Assessment versions | Earlier versions converted to the current one by equating (equipercentile). Re-marking isn't possible: the questions change. Tune each test early, then freeze it from year to year |
| Failure | Silent. Nothing may interrupt an assessment or the hub |

## Data protection measures built into the code

From the DPIA (Step 6); each one has a test.

- **Allowed fields only:** school, courseId, courseName, year, academicYear, work (page path), kind, version, workId, date, score. The collector rejects anything else. The class **section** was dropped on 2026-11-30, after the first pilot send: teachers put their own names there ("Mr Houlton - W45, F5"), which is staff data the DPIA doesn't cover. The collector ignores it from an older hub.
- **Owned classes only:** a teacher's hub sends only classes they own, so a co-taught class is shared by its owner if they opt in, not by a colleague.
- **Date only:** the date the assignment was set, the same for the whole class. No times, so no row can be matched to a student by when it was saved.
- **No IDs:** submission and student IDs are dropped in the browser. Rows are shuffled before sending.
- **Who sent it:** the collector checks every request's ID token with Google (the hub's client, unexpired, a verified address at a school taking part), and keeps no teacher identity: the token is dropped, and the hourly limit counts under a one-way hash, for an hour.
- **School = the sender's own domain:** the collector rejects a snapshot whose `school` isn't the token's email domain, or that would replace another school's rows, so one school can't write as another.
- **Write only, limited:** the web app answers only accepted / rejected; 1 MB and 50 snapshots per request, 30 requests per teacher per hour; an `OFF` switch.
- **Small groups:** the collector sends every row, but distributions and dashboards show nothing for a group under 5.
- **Retention:** rows dated more than 6 years ago are deleted by a scheduled `purgeOld` trigger.

## How it works

### Sending (hub, `hub-history.js`)

After the sign-in grade sync, in the background (the work is wrapped in try/catch, with a 30 s limit per request):

1. If `COLLECTOR_URL` is empty, the teacher's school isn't in `SCHOOLS`, they haven't opted in, there's no usable ID token (unexpired, nonce matching), or the hub is in `?demo`: stop.
2. List the active classes the teacher owns (`teacherId=me`, then `ownerId` = their Google ID) and each class's hub-made assignments from the last 400 days, with each one's link (→ page path) and creation date.
3. One Drive search per class for the evidence files (`ogaCourse`), as `syncClass` does; group them by assignment, keeping each submission's best score, then drop the submission ID.
4. Build a **snapshot** per assignment: `base` (the fields the whole class shares) + `scores` (`[score, version]` pairs, shuffled) + a hash. `kind` = `assessment` when the page's `type:` is Assessment (from `activities.json`), else `classwork`. `version` = the file's `ogaLver` (set by assessment pages), else empty.
5. Leave out snapshots the collector already accepted or rejected with the same hash (its answers are kept in localStorage `oga_hist_sent_<sub>`). POST the rest, 25 at a time, as `text/plain` with no cookies: `{ v: 1, idToken, snapshots }`. Stop at the first refusal (off, hourly limit) and try again at the next sign-in.

Opting in: ticking the ⚙ switch sets localStorage `oga_hist_idtoken`, and the hub signs in once more. From then on `signInViaRedirect` asks for `token id_token` with `openid` and a nonce, and `oauth-callback.html` passes the `id_token` on. Without the flag (everyone else, or once `COLLECTOR_URL` is emptied) sign-in is exactly as before.

### Storing (collector, `_teacher/assessment-collector/Code.gs`)

- `doPost`: off switch → request shape and size → the ID token checked with Google's `tokeninfo`, then its claims (`aud` = the hub's client ID, issuer, expiry, verified address, school taking part) → hourly limit → under a lock, every snapshot validated on its own (allowed fields, the token's school), then its rows replace that assignment's rows in **Rows**, and **Distributions** is rebuilt. It answers `{ ok, acked, rejected }`; a refused sender only hears "not allowed".
- Distributions: for each work + version, `n` and the 101 percentile points (p0…p100) of its scores, only when `n ≥ 5`.
- `purgeOld()`, daily: deletes rows past 6 years.
- Every request rewrites the Rows tab: fine for the pilot. Before the trust roll-out, time a request with a year of rows, and move the distributions to a timer if it's slow.

### Assessment pages

Each assessment page calls `window.Classroom?.setLive?.({ ver: S.ver ?? '' }, ACTIVITY_TITLE)` just before `submitGrade`, so the version a student sat rides on their evidence file (`ogaLver`) in the same upload. That adds no network call and can't throw. Sittings saved before this have no version: the hub sends them with an empty version, and the collector leaves them out of the distributions until they're tagged by date (Phase 2).

## Phases

1. **Collector and sending (built 2026-11-27).** `Code.gs` + set-up notes, `hub-history.js`, the opt-in switch, `ver` on assessment pages, and their tests. Rebuilt 2026-11-30 as a web app with ID-token checks. Ships with an empty `COLLECTOR_URL`, so nothing is sent until the collector is deployed. Pilot at Outwood Grange only (`SCHOOLS`), then the trust.
2. **Versions and per-question marks.** Older sittings are tagged in the Sheet's **Versions** tab (built 2026-12-01: workId → version, applied when the summaries are built). Y9 L6, worked out from each class's sitting time and the deploy times (26 Nov, UTC): 9p/Cs3 v1 (before v2 went live at 12:29), 9p/Cs1 v2 (12:29–13:56), 9q/Cs2 v4 (14:01–15:06; v3 was live only 5 minutes, nobody sat it), 9r/Cs1 v5 (30 Nov 10:12–10:53, before v6). The rows hold each page's own score, not the hand re-marks entered in Classroom on 30 Nov. Y8 Unit 1 L6 (tagged 2026-12-01, from each class's post time and the deploys, UK time): v1 = the page as first deployed (9 Oct 12:23–15:41, 38 marks; 8s/Cs3), v2 (10 Oct 16:54 – 14 Oct 09:41, 51 marks; 8r/Cs2, 8p/Cs3, 8s/Cs2, 8s/Cs1), v3 (to 19 Oct 13:50, 51 marks; 8p/Cs1, 8q/Cs3, 8r/Cs3), v4 (53 marks; 8p/Cs2). A 49-mark state was live 9 Oct 15:41 – 10 Oct 16:54 and nobody sat it. **Scores from before 23 Oct 2026:** pages only saved their mark on the evidence file (`ogaScore`) from then (the grade proxy carried it before), so for assignments posted before 24 Oct the hub uses a submission's Classroom grade (assigned, else draft, as a % of maxPoints) when no file has a score (`classroomScores` in `hub-history.js`). Those rows can include hand-changed grades; the grades panel marks them with *. Per-question marks: `setLive` values are capped at 60 characters, so they need either a compact encoding or reading the `submitResults` file. Decide which before the Y9 test is frozen.
3. **Equating (built 2026-11-30).** For each assessment, convert each version to the current (highest) one by equipercentile equating (mid-percentile ranks; equivalent-groups design, trust-wide), but only when both versions have n ≥ 100 (`CONFIG.minEquate`), and flag the result "approximate". The collector writes the conversion tables to an **Equating** tab (`buildEquatings`) for Phase 4. Until then no version qualifies: each Y9 version so far was sat by one class. **Anchor questions** (20–30% of the marks unchanged in every version) are what separate "harder version" from "weaker class". Without them, a version sat by one class can't be equated reliably. Y9 is already at v5 with one class per version, so add anchors now.
4. **Grade suggestions in the hub (assessment part built 2026-12-01).** The collector builds a **Grades** tab (`buildGrades`): every sitting of a test, all versions, on one scale for the year group, cut at the national GCSE maths cumulative %s (`CONFIG.gradeCumulative`: JCQ Table 2, Mathematics, England, age 16, summer 2026: 9 4.5%, 8+ 12.6%, 7+ 22.3%, 6+ 34.4%, 5+ 53.8%, 4+ 71.8%, 3+ 84.1%, 2+ 92.3%, 1+ 98.1%), from 60+ sittings. Versions are put on one scale with **the unit's classwork as the anchor** (decided 2026-12-01, instead of pooling raw scores or waiting for v6): each class's average normal score on the classwork pages every class did says how strong it is; a version's place is moved by `anchorCorrelation` (0.6) × its classes' gap from the year group, and the rest of the gap between versions is put down to the test. Y9 classes are mixed ability, so most of the gap should be the test. The hub's ⚙ **Suggested grades for this class** asks `{ ask: 'grades', work, workId }` and shows each student's score, version and grade with the n and flags (n < 150, one class per version, no classwork to compare). Teacher only and never in the Live view (it goes on the board). Calculated on demand; nothing stored. **Overall grade (built 2026-12-02):** the panel's first option, **Overall grade**, combines a class's work by **curriculum strand** (decided 2026-12-02: strands, not per-test weights). Nick sets the strands and weights in `grade-weights.json` (one list per year group; Y8 starts at Programming 35, Data representation 35, People in technology 15, Media 15). Work goes in a strand by its hub topic folder or the Classroom topic it was posted under, and the teacher can change any piece in the panel (localStorage `oga_grade_strands`). Hub assessments are placed across the trust with the collector's `places` (one request for the class's tests); work marked by hand counts **only when its mark is in Classroom** (decided 2026-12-02) and is ranked within the class, the class placed by its trust-compared tests (capped at Medium confidence; Low when that's most of the weighting). Work in one strand shares its weight; a page set twice counts once (best mark). Missed or unmarked work is left out, never 0, and the rest carries its weight; under `minCoverage` (50%) of the weighting there's no overall grade. The weighted average is stretched back out assuming work agrees at `correlation` (0.5), then cut at the GCSE %s, so a student who does consistently well can get an overall grade above each strand's. Students are matched across work by Classroom user ID, names from their evidence files (no roster permission). **Still to do:** add recent classwork to the grade (weighted mean, 70/30?), classwork-only suggestions, and checking `anchorCorrelation` and `correlation` once per-student links exist.
5. **Leaders' dashboard.** Looker Studio on the Sheet: school and cohort level by default, nothing for groups under 5.

### Students' bands (built 2026-11-30)

1. On each write the collector also builds a **Bands** tab (`buildBands`): for each school + assessment, the cohort is every sitting at that school (all years) of the current version, plus older versions equated to it. With 60 or more, it stores the scores at the 90th, 75th and 50th percentile, once per version a student may have sat (an older version's cut-offs converted back to its own scale).
2. The L7 page (`<meta name="classroom-id-token">`) signs the student in with an ID token as well (`classroom.js`; one silent trip to Google if a saved sign-in has none; every other page signs in as before).
3. `Classroom.cohortBands(work, version)` POSTs `{ v: 1, ask: 'bands', idToken, work, version, courseId }`. The collector checks the token as for teachers, finds the school from the student's class (the school that sent scores for that class ID: every school's students share `@student.outwood.com`; decided 2026-12-03, after the first three L7 classes were all refused) and answers only `{ top10, top25, top50 }` or `null`. The student's score never leaves the browser.
4. **Estimates (2026-12-01):** until a version has 60 sittings at a school, the data owner can type estimated cut-offs into the Sheet's **Estimate** tab; they go out the same way, marked `provisional: true`, and real bands replace them by themselves. Kept in the Sheet, not the public code, so only that school's signed-in students can read them. Y9 L6's first estimate: all 104 sittings pooled, v1 and v2 lowered by their re-marks.
5. The page picks the message with `cohortMessage` (`Y9/Python/L7_Targeted_Practice/checkers.js`). Off switches: the script property `BANDS_OFF` = 1 (bands only), `&cohort=off` on the posted link (the hub's ⚙ switch "Show students their place in the school").

## Open questions

- [x] Students' email domain: `student.outwood.com` for every school, so the school comes from the class ID (2026-12-03)
- [ ] DPIA: add that a student's page sends its Classroom class ID to find their school (looked up, not stored)
- [ ] Freeze the Y9 test (v6) so the Grange cohort reaches 60 sittings of one version; until then L7 shows everyone their strongest section
- [ ] DPO: the DPIA now covers students seeing their band (R11, R12)

- [ ] Pilot: get the verbal agreement for the Outwood Grange pilot confirmed in an email (who agreed, the date, Grange only), and keep it with the DPIA
- [ ] DPO sign-off (DPIA Step 7), before the trust roll-out: lawful basis, privacy notice wording, 6-year retention, pseudonymised vs anonymous
- [ ] Trust IT: a Shared Drive for the Sheet, and web apps deployable with **Anyone** access. (No shared accounts allowed, so the collector runs as the data owner; handover steps in the collector README.)
- [ ] Weighting: 70% assessment / 30% classwork to start?
- [ ] Overall grade: confirm the Y8 strand weights in `grade-weights.json`, and the Classroom topic names People in technology and the media project will be posted under
- [x] Which summer's JCQ maths figures: the summer just gone (2026 now), entered each September in `CONFIG.gradeCumulative`
- [ ] DPO: teachers' hubs now read a test's grade cut-offs back (aggregate only; safeguard 3 changed). Students at a school taking part could ask for them too
