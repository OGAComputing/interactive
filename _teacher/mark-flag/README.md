# "I think this deserves a mark" (mark flag web app)

An Apps Script bound to the trust's **Mark flags** Sheet (in a **trust shared drive**), deployed as a web app by the **data owner** (a named person). On the Y11 J277 revision pages, a student who thinks a written answer deserves a mark can flag it (like a cricket review: an upheld flag is kept, and each student can lose 2 per area of a lesson, with 6 flags per area in all); this script asks Gemini on Vertex AI, in the trust's Google Cloud project, to compare the answer with the mark scheme. A "yes" gives the mark at once. Plan, data protection and costs: `Knowledge Base/project_mark_flag_plan.md`.

**Status: built, OFF.** Two switches, both off: `FLAG_URL` in `Y11/J277_Revision/flag-config.js` is empty (no button, nothing sent), and the script property `FLAG_ON` isn't set (the script refuses everything).

```
Student's page (browser)                               Apps Script web app (runs as the data owner)
  POST { idToken, lesson, part, box,   ──────────▶    1. Google checks the ID token (student or Grange staff)
         answer, have }                               2. flags left? (keyed hash of the account, Counts tab)
                                                      3. same words judged before? (Judged tab) → that verdict
                                                      4. else Gemini (Vertex AI, UK region), daily cap
  adds the mark on "yes"               ◀──────────    5. reply checked, stored → { verdict, credit, issue, missing, quote }
```

## Safeguards

1. **Who's asking:** the student's Google ID token, checked with Google: made for the hub's sign-in client, unexpired, a verified `@student.outwood.com` address (or Grange staff, for testing). It proves who is asking but can't be used to act as them.
2. **The mark scheme comes from the published site** (`mark-schemes.json`), never from the page, so a changed page can't get wrong answers stored as "yes" for everyone.
3. **Open lists** ("e.g." in the scheme): `mark-schemes.json` marks such a space `open: { category, fit }`; the examiner is told the points are examples and may give `other` ("any other valid …") there, and nowhere else. On such a space the page also sends an answer its rules don't recognise by itself (`auto: true`): it uses no flag, is refused on a closed space, and is capped at `CONFIG.autoPerArea` (4) per student per area (the `auto` column of Counts).
4. **Only written answers** (`short`, `explain`). Programming and SQL are marked by running them on tests, never here: `mark-schemes.json` holds no other kinds.
5. **No identity stored.** Answers are stored without any link to the student. Flags used and lost are counted per lesson area under a keyed one-way hash of the Google account number (`HMAC_KEY`), deleted after 60 days. Email addresses and phone numbers in answers are removed before anything is sent or stored.
6. **The AI's reply is checked:** it must name mark points that answer space can still earn, and quote words really in the answer, or it counts as "no". The answer is sent as text to be marked, never as instructions.
7. **Cost limits:** 2 lost flags and 6 in all per student per area, the same words judged once only, a daily cap of AI calls (`CONFIG.dailyCap`, 1,000: about 65p a day at Flash-Lite prices), and a budget alert on the Cloud project.
8. **Off switches:** delete the `FLAG_ON` property (the script stops), empty `FLAG_URL` (the button goes), or archive the deployment.
9. **The page fails silently:** a flag that can't be checked says so and isn't used up.

## Switching it on

Needs first: DPIA sign-off, the trust's Google Cloud project (with billing), and the model chosen (plan, Phase 2).

1. **Cloud project** (trust IT / the project owner): enable the **Vertex AI API**; give the data owner the **Vertex AI User** role; set a **budget alert**. Note the project number and ID. Check the model (`CONFIG.model`) is offered in `CONFIG.location` (`europe-west2`, London); if not, pick the nearest UK/EU region it is offered in.
2. **The Sheet:** in the trust shared drive, create a Google Sheet called **Mark flags**. **Extensions → Apps Script**. Paste `Code.gs`; in **Project Settings** tick *Show appsscript.json* and paste `appsscript.json`.
3. **Link the Cloud project:** **Project Settings → Google Cloud Platform (GCP) Project → Change project**, enter the project number.
4. **Script properties** (**Project Settings → Script properties**):
   - `HMAC_KEY`: a long random string (e.g. from a password manager). Never share or change it (changing it resets everyone's flag counts).
   - `GCP_PROJECT`: the project ID.
5. **Run `setup()`** from the editor once (makes the tabs and the nightly `purge`), and accept the permissions.
6. **Run `testGemini()`**: the log should show a verdict on a made-up answer. If it fails, check the role, the region and the `thinking` setting against the Vertex docs for the model.
7. **Deploy → New deployment → Web app**: Execute as *me*, Who has access *Anyone*. Copy the URL.
8. **Script property `FLAG_ON` = `1`.**
9. **In the repo:** put the URL in `FLAG_URL` (`Y11/J277_Revision/flag-config.js`), run the tests, push. The J277 pages already ask for the ID token at sign-in (`<meta name="classroom-id-token" content="flag">`).

## Reviewing (Nick)

The **Judged** tab: one row per answer judged, newest at the bottom. Filter to an empty **nick** column. Type `yes` or `no` in **nick**: it wins over the AI's verdict from then on (marks already given are never taken back). Answers you agree should score: add the wording to that part's accept rules in the lesson's `checkers.js` and the answer to `checkers.test.js`, then run `node Y11/J277_Revision/mark-schemes.mjs`.

Review after lessons, as time allows: nothing waits for it. Delete any row whose words could identify someone. **Safeguarding:** if an answer raises a concern (a disclosure, a threat, self-harm), report it to the DSL straight away under the school's procedures. The Sheet can't say who wrote it, but the words are on the student's own Classroom work evidence for that lesson, which the DSL can search.

**Calls** shows AI calls per day (cost: plan, Costs).

## Costs (Nick)

The **Costs** tab has a row for every request: lesson, spec area, tab, part, question type, open or closed list, flag or automatic check, where the verdict came from (`ai`, or `store` when the same words were judged before: free) and the tokens and pence it cost. No names, no answers. The **Cost report** tab totals it by month, spec area, lesson and tab, question type, trigger, source, spec topic and the dearest parts; it is rebuilt every night (after `setup`), or run `buildCostReport` from the editor. The prices are in `CONFIG.prices`: check them against Google's Vertex AI price list when switching on or changing the model; the Cloud project's billing report is the true figure. `CONFIG.dailyBudgetPence` (200p) stops AI calls for the day once spent, as `dailyCap` does for the number of calls.

## Updating

Paste the new `Code.gs`, then **Deploy → Manage deployments → Edit → New version** (the URL stays the same). After changing a lesson's written questions, run `node Y11/J277_Revision/mark-schemes.mjs` (a test fails if you forget); the script picks up the new schemes within an hour.
