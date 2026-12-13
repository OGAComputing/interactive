---
name: Think Town ghosts: relay plan
description: How Think Town's anonymous "ghosts" (other players on your board) would reach students' pages; the recommended route, what changes, data protection, build order and the decisions needed.
metadata:
  type: project
---

# Think Town ghosts: relay plan

Status: built 2026-12-07 as a trial run, skipping the step-0 test (Nick's call): Nick reports how the first real lesson goes. Game: Y7 Computational Thinking, Lesson 1 onwards (🎮 Think Town tab).

## What the ghosts are

While a class plays Think Town, each student sees the other players on their own board as faint "ghosts".
- **What a ghost shows:** a player's character and colour, with no name.
- **Movement:** ghosts walk round the board as their players move.
- **Wrong answers:** a ✗ count builds up on the squares where people got questions wrong. A wrong answer is never linked to a ghost.
- **Ghost feed:** a short line of news, e.g. "🐱 Decomposition badge", "🚀 Lap done: +70".
- **Ghost swap square:** comes back when ghosts are on.

The prototype is `_drafts/Y7_Computational_Thinking/think_town_prototype.html`; its ghosts are pretend.

The problem is getting each player's position to every other player's page. Students' pages can't read each other's files, and there is no server of our own.

## Recommended route: the teacher's Live view relays, through one shared Drive file

```
student page ──setLive──▶ their evidence file (appProperties, as now)
                                  │  read every 20 s (as now)
                                  ▼
                       teacher's hub, 📡 Live view open
                                  │  writes anonymous positions
                                  ▼
             "Think Town ghosts" file in the teacher's Drive,
             shared (view only) with the class's Classroom group
                                  │  read every 20 s
                                  ▼
                        every student's Think Town board
```

1. **Students send three small live fields** with `setLive`, the same way games already send their scores:
   - `tt`: square, laps, badge and streak, e.g. `12.1.1.3`;
   - `ttMe`: character and colour numbers, plus a random tag the page makes up for this lesson, e.g. `3.5.k7f`;
   - `ttX`: the squares of their last 5 wrong answers.

   Uploads stay as they are now: at most one every 20 s, as for Y8's Rush games. Each page now sends 6 of its 8 allowed live fields.
2. **The Live view gathers them.** It already reads every student's fields every 20 s. When it sees `tt` fields, it builds an anonymous snapshot:
   - one entry per player: square, character, colour and their tag;
   - the ✗ counts for each square, added up across the class;
   - the last few events (badge, lap, 5 in a row), each with only the character and colour.

   Students hidden with the eye button are left out.
3. **The Live view publishes the snapshot, with no teacher steps.** The first time a class's Live view shows Think Town players, the hub quietly creates one file for that class, called "Think Town ghosts · ⟨class⟩", in the teacher's Drive, and shares it. Every later lesson reuses the same file, so there is never more than one per class and nothing for the teacher to create, delete or tidy (Nick, 2026-12-07: the one-off permission is fine, but no other teacher steps). The snapshot names the assignment, so a page on a different assignment shows no ghosts. The snapshot goes in the file's appProperties, which only this app can see; the file itself is empty. The file is shared, view only and without notification emails, with the course's Classroom group (`courseGroupEmail`).
4. **Students' pages read it.** Every 20 s, only while the Think Town tab is open and the page is visible, each page:
   - finds the file with a Drive search for `appProperties has { key='ogaGhost' and value='<courseId>' }` (it remembers the file's ID, so it only searches once);
   - reads its appProperties;
   - leaves out the ghost with its own tag.

   This uses the "see file details" permission students already grant (`drive.metadata.readonly`), so their sign-in doesn't change.
5. **Closing the Live view empties the snapshot automatically.** The file stays, empty, ready for the next lesson. If the teacher just closes the tab, students' pages ignore a snapshot more than 2 minutes old, so the ghosts still fade away. Either way the game carries on without them.
6. **The teacher does nothing extra.** They open the Live view as they do now. The one new thing they see is the `drive.file` line on the Google sign-in screen, once. If Drive refuses anything, the Live view carries on silently without ghosts.

### Why this route

- **Nothing new outside the school's Google Workspace.** It uses the same OAuth client, the same kind of fields and the same search the hub already runs on students' files, just in the other direction. There is no new server, and no load on the score-history collector, which must never interrupt anything.
- **The shared file holds nothing personal.** It has no names, emails or IDs, only squares, characters, colours and random tags.
- **The teacher decides.** Ghosts appear only while the Live view is open, typically on the projector at the end of the lesson. A Ghosts on/off switch in the Live view stops it entirely.
- **Students' sign-in is unchanged.**

### Limits

- **Delay:** a ghost's position is 20–60 s old, about 30 s on average. The page doesn't jump the ghost: it walks it along the squares between its old and new positions. This suits ghosts, which are echoes rather than live opponents.
- **Only with the Live view open:** in a lesson without the Live view there are no ghosts, and the game works exactly as it does now.
- **Students can see the file:** it appears in their Drive under "Shared with me". It is empty, and it is cleared after the lesson.

## The other route: the score-history collector (not recommended)

Students' pages would send their position to the trust's Apps Script collector with an ID token every 10 s, and get the others back from its cache. This is how Y9 L7's cohort bands already work.
- **For:** close to real time, and it works without the Live view open.
- **Against:**
  - The data owner would need to redeploy the collector, for a new purpose under the score-history DPIA.
  - Every Think Town page would need students' ID tokens.
  - Apps Script runs at most about 30 requests at once, so several classes playing at the same time could exceed that.
  - It is the collector's job to fail silently; this would put a game in its path.

## Data protection: what changes

For whoever checks the hub's DPIA:

| | Now | With ghosts |
|---|---|---|
| Teacher's hub sign-in | Read Classroom, read Drive file details | **Adds `drive.file`**: create and change only files the hub itself makes. Every teacher sees one extra line the next time they sign in. |
| Student's evidence file | Score, task, game score (live fields) | Plus square, character/colour/random tag, and the squares of their last 5 wrong answers |
| New data store | none | One empty file per class in the teacher's Drive. Its hidden fields hold an anonymous snapshot, shared view-only with that class, and cleared when the Live view closes |
| Who can see what | Teacher: names and scores | Teacher: the same. Students: anonymous characters, squares, ✗ counts per square, and anonymous events |
| Leaves Google Workspace? | No | No |

**Risk of identifying someone.** There are 6 characters × 8 colours = 48 combinations, so in a class of 30 some players may be the only one with their combination. A friend who knows yours could follow your ghost.
- **What they could learn:** only your square, badge, laps and good news.
- **Wrong answers are never linked to a player:** they appear only as a total per square, added up across the class.
- **Opting out:** students hidden by the teacher (eye button) don't appear at all, and the teacher can switch ghosts off for the class.

## Build order

0. **Test it first (about 30 min with Nick, a test class and a test student account).** Check three things on the trust's real Google setup:
   - the hub can create the file and share it with the course group;
   - the trust's sharing rules allow sharing with a Classroom group;
   - a student's page can find and read the file with the permissions it already has.

   Stop here if any fails. The collector route is the fallback.
1. **`hub-live.js`:**
   - pure functions to pack and unpack the snapshot, with tests in `hub-live.test.js`. Each field of the file's hidden data holds at most 124 bytes and the file holds up to 30 such fields, so the players are split across 3–4 fields;
   - find the class's file or, the first time, create and share it, all automatically; write the snapshot each update and empty it on close; fail silently;
   - the Ghosts on/off switch;
   - add `drive.file` to the hub's sign-in in `index.html`;
   - teach `?demo` (`hub-demo.js`) to fake the new Drive requests.
2. **`classroom.js`:** `Classroom.watchGhosts(cb)`, which searches, polls every 20 s while the page is visible, and fails silently, like `watchCourseWork`. Add a test in `tests/classroom.spec.js`.
3. **Lesson 1 page:**
   - send the three fields;
   - draw the ghosts from the prototype, walking from square to square;
   - show the ✗ counts and the ghost feed;
   - put the Ghost swap square back when ghosts are on.

   Add checkers tests for the snapshot, and a spec test that feeds the page a made-up snapshot.
4. **Optional:** show each student's character on their Live view card (teacher only), so the teacher can match the projector to the class.

## Decisions (Nick, 2026-12-07)

1. The hub's sign-in may ask teachers for `drive.file`.
2. Ghosts appear only while the 📡 Live view is open.
3. Nick has reviewed the data protection change and approved it. No one else needs to see it before the build.
4. Step 0 runs on the morning of 2026-12-08, with `_teacher/ghost-relay-probe.html`.

## Built (2026-12-07, trial run)

- `hub-ghosts.js` (+ `hub-ghosts.test.js`): packs the snapshot and does the Drive work, loaded on its own by `index.html` so it can never stop the Live view. `hub-live.js` hands it each read (`deps.onFiles`), without hidden students; closing the Live view empties the file. The hub's sign-in now asks for `drive.file`. Never runs in `?demo`. After any failure it stays off for that class for 5 minutes, then tries again. A file whose share failed is remembered and only the share is retried, so there is never a second file.
- `classroom.js`: `Classroom.watchGhosts(cb)`.
- Y7 L1 page: sends `tt`, `ttMe`, `ttX` with the coins; draws ghosts (half see-through, walking square by square), "N wrong" counts per square, and a feed under the coins ("8 others playing", plus good news with the player's character only). Format functions `ttLiveFields` / `ttGhostsFrom` are in its `checkers.js`. The Ghost swap square is not built yet.
- Not built: the Ghosts on/off switch in the Live view (hiding a student with the eye button still takes them off everyone's board).

## Trial log

- **2026-12-08, 7k/Cs2 (first lesson): students saw no ghosts.** The hub side worked: "Think Town ghosts · 7k/Cs2" was made at 09:30, shared (reader) with the class's Classroom group, and written until 10:04. So the break was students' pages finding the file. Likeliest cause: a file shared with a group, without notification, is missing from members' Drive searches, and the pages found it only by search. Not proven yet.
- **Fix and diagnostics (2026-12-08):** the hub now writes the file's ID into the assignment's description (`👻 Think Town ghosts file: <id>`), and pages open it by ID, searching only if the line is missing. Each page reports how its last check went (`ttG` live field: `id.ok`, `none`, `id.e403`, `id.old`…), and the Live view's Leaderboard shows the counts plus the hub's own state ("👻 Ghost check"), on Think Town assignments only. The next lesson's ghost check says which step fails, if any.
- **2026-12-08, afternoon lesson (after the fix):** ghost check read "3 see the others · 26 not in the game yet (found from the assignment: 3 · by search: 0)"; hub "sent 2 players at 13:45:46; file ID is in the assignment ✓". Every page that reached the game found the file by the description's ID: the fix works. (The search route was never used, which fits the group-search explanation.)
- (Nick to report: once most of a class is in the game, does everyone show "see the others", and how far behind do the ghosts feel?)
- If students see no ghosts: the hub's browser console says "Think Town ghosts: off for this class for now" with the reason (a refused share is the likeliest).
