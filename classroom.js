/**
 * classroom.js — Shared Google Classroom integration for all activity pages.
 *
 * Usage in any activity HTML file (all are 2 levels deep: Y<n>/Topic/file.html):
 *   <script src="../../classroom.js"></script>
 *
 * When the page URL contains ?courseId=X this script:
 *   1. Injects a sticky login banner at the top of the page
 *   2. Loads the Google Sign-In library and initialises the OAuth token client
 *   3. After sign-in, automatically looks up the courseWorkId by scanning the
 *      course's published assignments for one whose link URL matches this page
 *   4. Detects whether the signed-in user is a teacher of this course and, if so,
 *      shows a "Teacher mode" panel with a pre-built assignment link to copy
 *   5. Exposes window.Classroom.verifyAuth() — call at the start of Check Answer
 *      handlers to block unauthenticated students when in a Classroom context
 *   6. Exposes window.Classroom.submitGrade(percent, activityName) — saves the
 *      score on the student's work evidence file (appProperties.ogaScore). The
 *      teacher's Activities Hub reads it and writes the draft grade (syncGrades
 *      in index.html), so there is no per-teacher setup.
 *   7. Exposes window.Classroom.setLive(fields, activityName) — small live
 *      fields (task reached, a game's best score) for the hub's Live view.
 *   8. Exposes window.Classroom.attachFile(file, name, onProgress) — uploads a
 *      file the student picked (a Photoshop .psd) to their Drive and attaches it
 *      to the submission beside the work evidence, replacing it on re-upload.
 *
 * If no courseId URL param is present, nothing is injected and all API calls
 * are no-ops, so activities work identically for students not using Classroom.
 */
// Derive data-year and data-topic from the URL path if not already set.
// Path segments: …/Y11/Legislation/file.html or …/Y11/Legislation/L1_Name/file.html
// Folder names with GCSE spec prefixes (e.g. "1.3 Networks", "1.2.4 & 2.2.1 OOP") are
// normalised: strip leading section number, capitalise each word, replace spaces with _.
(function () {
  const parts = location.pathname.split('/');
  const yIdx  = parts.findIndex(p => /^Y\d+$/.test(p));
  if (yIdx >= 0) {
    const body = document.body;
    if (!body.dataset.year)  body.dataset.year  = parts[yIdx].replace('Y', '');
    if (!body.dataset.topic) {
      const raw = decodeURIComponent(parts[yIdx + 1] || '');
      body.dataset.topic = raw
        .replace(/^[\d.&\s]+/, '')          // strip "1.3 ", "1.2.4 & 2.2.1 ", etc.
        .replace(/\b\w/g, c => c.toUpperCase()) // capitalise each word
        .replace(/\s+/g, '_');              // spaces → underscores
    }
  }
})();

(function () {
  'use strict';

  const CLIENT_ID = '379663437881-iukh6qnkq8jmqtqko3qog0n6ohuhemmq.apps.googleusercontent.com';
  // classroom.coursework.me — read/turn-in student's own submissions.
  // classroom.courses.readonly — list courses to detect teacher vs student role.
  // openid + email — name the student on the work evidence.
  // drive.file — create and update evidence files the app itself creates.
  // drive.metadata.readonly — find the saved results file again on another device.
  const SCOPE = 'https://www.googleapis.com/auth/classroom.coursework.me https://www.googleapis.com/auth/classroom.courses.readonly openid email https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.metadata.readonly';

  // The trust's score history collector (the same URL as COLLECTOR_URL in hub-history.js; a
  // unit test keeps them equal). Students' pages only ever ask it for their school's bands.
  const COLLECTOR_URL = 'https://script.google.com/macros/s/AKfycbzmwOFzwjtszfstWXw4AxArk3-o-ndsdH7vmzH51YpoPCIhAMveKhvCuob573JmXH28/exec';

  // A page that shows a student their place in their school (Classroom.cohortBands: the Y9
  // L7 lesson) has <meta name="classroom-id-token" content="cohort">. Only there does sign-in
  // also ask Google for an ID token, which proves to the collector who the student is (and so
  // their school) but can't be used to act as them. Every other page signs in as before.
  const wantsIdToken = () => !!document.querySelector('meta[name="classroom-id-token"]');
  const ID_NONCE_KEY = 'oga_id_nonce';
  let idToken = '';

  // An ID token's claims (read only for its expiry and nonce; the collector checks it with Google).
  function jwtClaims(token) {
    const part = String(token || '').split('.')[1];
    if (!part) return null;
    try {
      const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(b64 + '='.repeat((4 - b64.length % 4) % 4)));
    } catch (_) { return null; }
  }
  const idTokenUsable = t => { const c = jwtClaims(t); return !!c && Number(c.exp) * 1000 > Date.now() + 60000; };

  const urlParams   = new URLSearchParams(window.location.search);
  // let (not const) so the fallback course scan can correct a stale courseId from a re-used post
  let courseId      = urlParams.get('courseId');
  const isClassroomContext = !!courseId;

  function isAssessment() {
    const iterator = document.createNodeIterator(document.head, NodeFilter.SHOW_COMMENT);
    let node;
    while (node = iterator.nextNode()) {
      if (/type:\s*Assessment/i.test(node.nodeValue)) return true;
    }
    return false;
  }

  // tokenClient removed — sign-in uses a full-page redirect (no popup)
  let accessToken  = null;
  let courseWorkId   = null; // resolved after sign-in
  let submissionId   = null; // resolved after sign-in

  let userInfo             = null; // { email, name } fetched from Google userinfo after sign-in
  let isTeacherMode        = false; // true once detectTeacher confirms the signed-in user is a teacher
  // Drive takes far more than this; it keeps whole-document uploads (and Doc revisions)
  // down. It used to be a minute, to spare the old Apps Script grade proxy's quotas.
  const CLASSROOM_SYNC_INTERVAL_MS = 20 * 1000;
  const AUTH_HEARTBEAT_INTERVAL_MS = 60 * 1000;
  // Drop the token this long before it runs out, so a save never goes out with
  // a token that dies in flight. Keep it tiny: while a token is still valid
  // Google hands the *same* token back on every sign-in (with less time left
  // each go), so renewing early can never work — any margin longer than one
  // round trip to Google makes the student sign in over and over until the old
  // token finally expires. An exact timer (authExpiryTimer) drops the token on
  // time; the heartbeat no longer has to catch it.
  const AUTH_RENEWAL_MARGIN_MS     = 10 * 1000;

  let _lastGradePercent = null;
  // Live fields (setLive) ride on the evidence file as appProperties ogaL<key>, for the
  // hub's Live view. Drive allows 30 properties per app per file, 124 bytes per key + value.
  const LIVE_MAX_FIELDS = 8;
  const LIVE_KEY_RE = /^[a-z][a-zA-Z0-9]{0,15}$/;
  const liveProps = {};
  let liveDirty = false;   // changed since the last upload
  let liveTimer = null;
  let _lastActivityName = null;

  let pendingClassroomSyncTimer = null;
  let pendingClassroomSyncPayload = null;
  let hasFlushedClassroomSync = false;
  let lastClassroomSync = Promise.resolve();   // the upload in flight (attachFile waits for it)
  let lastClassroomSyncAt = 0;
  let authExpiresAt = 0;
  let authHealthy = false;
  let authPaused = false;
  let authHeartbeatTimer = null;
  let authExpiryTimer = null;
  let grantedScopeList = [];

  // ── Sign-in log ───────────────────────────────────────────────────────────────
  // Students can't open dev tools, so every sign-in step is written to
  // localStorage (it survives the redirects to Google and back, and is shared
  // with oauth-callback.html, which writes to the same key). The "Sign-in log"
  // button in the banner shows it so a teacher can read or copy it.
  // Never log access tokens.
  const AUTH_LOG_KEY = 'oga_auth_log';
  const AUTH_LOG_MAX = 80;

  function shortScope(s) {
    return s.replace('https://www.googleapis.com/auth/', '');
  }

  function authLog(message) {
    try {
      const log = JSON.parse(localStorage.getItem(AUTH_LOG_KEY) || '[]');
      log.push({ t: Date.now(), p: location.pathname.split('/').slice(-2).join('/'), m: String(message) });
      localStorage.setItem(AUTH_LOG_KEY, JSON.stringify(log.slice(-AUTH_LOG_MAX)));
    } catch (_) {}
  }

  // Reveals the "Sign-in log" button. It stays hidden while everything works,
  // so students only see it when there is something worth reporting.
  function markAuthProblem() {
    try { document.body.classList.add('cr-auth-problem'); } catch (_) {}
  }

  // Logs a failed Google API response: status, which API, and the start of
  // Google's error body (e.g. "appNotAuthorizedToFile", "rateLimitExceeded").
  // `quiet` is for lookups whose failure is expected and handled (e.g. a re-used
  // post's old course): logged, but not shown to the student as a problem.
  function noteHttpFailure(res, label, quiet) {
    if (!quiet) markAuthProblem();
    let where = label || '';
    try { if (!where) { const u = new URL(res.url); where = u.host.split('.')[0] + u.pathname; } } catch (_) {}
    let clone = null;
    try { clone = res.clone(); } catch (_) {}
    if (!clone) { authLog(`HTTP ${res.status} from ${where}`); return; }
    clone.text().then(body => {
      let detail = String(body || '').replace(/\s+/g, ' ').trim();
      try {
        const j = JSON.parse(body);
        const e = j.error || {};
        detail = [e.status, e.errors?.[0]?.reason, e.message || j.error_description || (typeof j.error === 'string' ? j.error : '')]
          .filter(Boolean).join(' — ');
      } catch (_) {}
      authLog(`HTTP ${res.status} from ${where}${detail ? ': ' + detail.slice(0, 220) : ''}`);
    }).catch(() => authLog(`HTTP ${res.status} from ${where}`));
  }

  // ── Login banner ─────────────────────────────────────────────────────────────

  function injectBanner() {
    const style = document.createElement('style');
    style.textContent = `
      #classroom-banner {
        position: sticky; top: 0; z-index: 9999;
        background: #111827; color: #d1d5db;
        padding: 10px 20px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        font-family: 'Segoe UI', system-ui, sans-serif; font-size: 0.85rem;
        border-bottom: 2px solid #374151;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      }
      #classroom-banner-msg { display: flex; align-items: center; gap: 10px; min-width: 0; }
      #classroom-dot {
        width: 9px; height: 9px; border-radius: 50%;
        background: #ef4444; flex-shrink: 0;
        transition: background 0.3s, box-shadow 0.3s;
      }
      #classroom-dot.online  { background: #10b981; box-shadow: 0 0 8px #10b981; }
      #classroom-dot.teacher { background: #f59e0b; box-shadow: 0 0 8px #f59e0b; }
      #classroom-banner-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      #classroom-signin-btn {
        background: #fff; color: #111827; border: none;
        padding: 6px 14px; border-radius: 4px;
        font-weight: 700; font-size: 0.82rem; cursor: pointer;
        white-space: nowrap;
        animation: classroom-pulse-btn 1.5s infinite;
      }
      #classroom-signin-btn:hover { background: #f3f4f6; }
      #classroom-signin-btn.hidden { display: none; }
      @keyframes classroom-pulse-btn {
        0%,100% { box-shadow: 0 0 0 0 rgba(245,158,11,0); }
        50%      { box-shadow: 0 0 0 5px rgba(245,158,11,0.45); }
      }
      #classroom-copy-btn {
        background: #f59e0b; color: #111827; border: none;
        padding: 6px 14px; border-radius: 4px;
        font-weight: 700; font-size: 0.82rem; cursor: pointer;
        white-space: nowrap; display: none;
      }
      #classroom-copy-btn:hover { background: #d97706; }
      #classroom-copy-btn.visible { display: inline-block; }
      #classroom-log-btn {
        background: transparent; color: #9ca3af; border: 1px solid #4b5563;
        padding: 5px 10px; border-radius: 4px;
        font-size: 0.75rem; cursor: pointer; white-space: nowrap;
      }
      #classroom-log-btn:hover { color: #e5e7eb; border-color: #9ca3af; }
      /* Only offered once something has gone wrong (see markAuthProblem). */
      #classroom-log-btn, #cr-auth-log-link { display: none; }
      body.cr-auth-problem #classroom-log-btn { display: inline-block; }
      body.cr-auth-problem #cr-auth-log-link { display: inline; }

      /* Sign-in log viewer — above the assessment blocking modal */
      #cr-log-backdrop {
        display: none; position: fixed; inset: 0; z-index: 100000;
        background: rgba(0,0,0,0.75); align-items: center; justify-content: center;
      }
      #cr-log-backdrop.open { display: flex; }
      #cr-log-box {
        background: #1e293b; border: 1px solid #475569; border-radius: 12px;
        padding: 20px 24px; width: min(860px, calc(100% - 32px)); max-height: calc(100vh - 48px);
        display: flex; flex-direction: column; gap: 12px;
        font-family: 'Segoe UI', system-ui, sans-serif; color: #e2e8f0;
        box-shadow: 0 12px 40px rgba(0,0,0,0.5);
      }
      #cr-log-box h2 { font-size: 1.05rem; margin: 0; }
      #cr-log-box p  { font-size: 0.8rem; color: #94a3b8; margin: 0; line-height: 1.5; }
      #cr-log-text {
        flex: 1; min-height: 200px; overflow: auto; margin: 0;
        background: #0f172a; border: 1px solid #334155; border-radius: 6px;
        padding: 10px 12px; font: 0.74rem/1.5 'Cascadia Code', Consolas, monospace;
        white-space: pre-wrap; word-break: break-word; color: #cbd5e1;
      }
      #cr-log-actions { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }
      #cr-log-actions button {
        padding: 7px 16px; border: none; border-radius: 6px;
        font-size: 0.82rem; font-weight: 700; cursor: pointer;
        background: #374151; color: #d1d5db;
      }
      #cr-log-actions button.primary { background: #3b82f6; color: #fff; }
      #classroom-toast {
        position: fixed; bottom: 24px; right: 24px; z-index: 99999;
        background: #10b981; color: #fff;
        padding: 12px 20px; border-radius: 8px;
        font-family: 'Segoe UI', system-ui, sans-serif;
        font-size: 0.9rem; font-weight: 600;
        box-shadow: 0 4px 16px rgba(0,0,0,0.35);
        transform: translateY(80px); opacity: 0;
        transition: transform 0.3s ease, opacity 0.3s ease;
        pointer-events: none;
      }
      #classroom-toast.show { transform: translateY(0); opacity: 1; }

      #cr-modal {
        background: #1e293b; border: 1px solid #475569; border-radius: 12px;
        padding: 28px 32px; max-width: 480px; width: calc(100% - 48px);
        font-family: 'Segoe UI', system-ui, sans-serif;
        box-shadow: 0 12px 40px rgba(0,0,0,0.5);
      }
      #cr-modal h2 { font-size: 1.1rem; color: #f1f5f9; margin-bottom: 8px; }
      #cr-modal p  { font-size: 0.82rem; color: #94a3b8; line-height: 1.6; margin-bottom: 16px; }
      #cr-modal a  { color: #60a5fa; }
      #cr-modal-actions { display: flex; gap: 8px; justify-content: flex-end; }
      #cr-modal-actions button {
        padding: 7px 18px; border: none; border-radius: 6px;
        font-size: 0.82rem; font-weight: 700; cursor: pointer;
      }
      #cr-modal-save   { background: #3b82f6; color: #fff; }
      #cr-modal-save:hover { background: #2563eb; }
      #cr-modal-skip   { background: #374151; color: #d1d5db; }
      #cr-modal-skip:hover { background: #4b5563; }
      /* Sign-in reminder modal & flashing banner */
      #cr-reminder-modal-backdrop {
        display: none; position: fixed; inset: 0; z-index: 99998;
        background: rgba(0,0,0,0.7); align-items: center; justify-content: center;
      }
      #cr-reminder-modal-backdrop.open { display: flex; }
      @keyframes classroom-flash-red {
        0%, 100% { background: #111827; }
        50%      { background: #991b1b; }
      }
      #classroom-banner.flashing {
        animation: classroom-flash-red 1s infinite;
      }

      /* Assessment blocking modal */
      #cr-auth-blocking-modal-backdrop {
        display: none; position: fixed; inset: 0; z-index: 10000;
        background: rgba(0,0,0,0.9); align-items: center; justify-content: center;
        backdrop-filter: blur(4px);
      }
      #cr-auth-blocking-modal-backdrop.open { display: flex; }
    `;
    document.head.appendChild(style);

    const banner = document.createElement('div');
    banner.id = 'classroom-banner';
    banner.innerHTML = `
      <div id="classroom-banner-msg">
        <span id="classroom-dot"></span>
        <span id="classroom-text">⚠️ This activity is linked to Google Classroom — sign in to record your results. <strong style="color:#fbbf24;">On the next screen, make sure all permission boxes are ticked.</strong></span>
      </div>
      <div id="classroom-banner-actions">
        <button id="classroom-copy-btn" onclick="window._classroomCopyLink()">Copy assignment link</button>
        <button id="classroom-log-btn" onclick="window._classroomShowLog()" title="Show what happened during Google sign-in">Sign-in log</button>
        <button id="classroom-signin-btn" onclick="window._classroomSignIn()">Sign in with Google</button>
      </div>
    `;
    if (document.body.firstChild) {
      document.body.insertBefore(banner, document.body.firstChild);
    } else {
      document.body.appendChild(banner);
    }

    // Publish the banner's rendered height as a CSS var so an activity's own
    // sticky headers (e.g. a PRIMM progress strip) can offset below it with
    // `top: var(--cr-banner-h, 0px)` instead of overlapping it once scrolled —
    // both would otherwise sit at top:0 and fight for the same space. The
    // height changes (text reflow on narrow screens, sign-in state, flashing
    // reminder), so keep it live with a ResizeObserver rather than a one-off read.
    const syncBannerHeight = () => {
      document.documentElement.style.setProperty('--cr-banner-h', banner.offsetHeight + 'px');
    };
    syncBannerHeight();
    if (window.ResizeObserver) {
      new ResizeObserver(syncBannerHeight).observe(banner);
    } else {
      window.addEventListener('resize', syncBannerHeight);
    }

    const toast = document.createElement('div');
    toast.id = 'classroom-toast';
    document.body.appendChild(toast);

    // Reminder modal (hidden until 10 mins pass without sign-in)
    const reminderModal = document.createElement('div');
    reminderModal.id = 'cr-reminder-modal-backdrop';
    reminderModal.innerHTML = `
      <div id="cr-modal">
        <h2>👋 Don't forget to sign in</h2>
        <p>
          This activity is linked to Google Classroom, but you haven't signed in yet.
          Your progress and scores won't be saved until you sign in.
        </p>
        <div id="cr-modal-actions">
          <button id="cr-modal-skip" onclick="window._classroomReminderModalClose()">Dismiss</button>
          <button id="cr-modal-save" onclick="window._classroomSignIn()">Sign in now</button>
        </div>
      </div>
    `;
    document.body.appendChild(reminderModal);

    // Auth required modal — non-dismissible blocking modal for assessments
    const authModal = document.createElement('div');
    authModal.id = 'cr-auth-blocking-modal-backdrop';
    authModal.innerHTML = `
      <div id="cr-modal" style="text-align:center;">
        <div style="font-size:3rem; margin-bottom:20px;">📝</div>
        <h2>Assessment Login Required</h2>
        <p>
          This is a formal assessment linked to Google Classroom.
          You must sign in with your school Google account to begin.
        </p>
        <button id="cr-modal-save" style="width:100%; padding:12px; font-size:1rem;" onclick="window._classroomSignIn()">Sign in with Google</button>
        <button id="cr-auth-log-link" onclick="window._classroomShowLog()" style="margin-top:12px; background:none; border:none; color:#94a3b8; text-decoration:underline; cursor:pointer; font-size:0.8rem;">View sign-in log</button>
      </div>
    `;
    document.body.appendChild(authModal);

    const logModal = document.createElement('div');
    logModal.id = 'cr-log-backdrop';
    logModal.innerHTML = `
      <div id="cr-log-box" role="dialog" aria-modal="true" aria-labelledby="cr-log-title">
        <h2 id="cr-log-title">Google sign-in log</h2>
        <p>Every sign-in step on this computer, oldest first. If sign-in isn't working, press <strong>Copy log</strong> and send it to your teacher.</p>
        <pre id="cr-log-text"></pre>
        <div id="cr-log-actions">
          <button onclick="window._classroomClearLog()">Clear log</button>
          <button id="cr-log-copy" onclick="window._classroomCopyLog()">Copy log</button>
          <button class="primary" onclick="window._classroomCloseLog()">Close</button>
        </div>
      </div>
    `;
    logModal.addEventListener('click', e => { if (e.target === logModal) window._classroomCloseLog(); });
    document.body.appendChild(logModal);
  }

  function buildAuthLogText() {
    let log = [];
    try { log = JSON.parse(localStorage.getItem(AUTH_LOG_KEY) || '[]'); } catch (_) {}
    const mins = ms => Math.round(ms / 60000) + ' min';
    const lines = [
      'Now:        ' + new Date().toLocaleString('en-GB'),
      'Page:       ' + location.pathname,
      'Browser:    ' + navigator.userAgent,
      'Signed in:  ' + (accessToken
        ? `yes${userInfo?.email ? ' as ' + userInfo.email : ''}${authExpiresAt ? ', token expires in ' + mins(authExpiresAt - Date.now()) : ''}`
        : 'no') + (authPaused ? ' (paused)' : ''),
      'Role:       ' + (accessToken ? (isTeacherMode ? 'teacher' : 'student') : 'unknown'),
      'Scopes:     ' + (grantedScopeList.length ? grantedScopeList.map(shortScope).join(', ') : '—'),
      'Assignment: ' + (courseWorkId ? 'found' : 'not found') + ', submission: ' + (submissionId ? 'found' : 'not found'),
      '',
      '── Log ──'
    ];
    if (!log.length) lines.push('(empty)');
    for (const e of log) {
      const d = new Date(e.t);
      const stamp = d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }) + ' ' +
        d.toLocaleTimeString('en-GB', { hour12: false });
      lines.push(`${stamp}  [${e.p}]  ${e.m}`);
    }
    return lines.join('\n');
  }

  window._classroomShowLog = function () {
    const el = document.getElementById('cr-log-backdrop');
    const pre = document.getElementById('cr-log-text');
    if (!el || !pre) return;
    pre.textContent = buildAuthLogText();
    el.classList.add('open');
    pre.scrollTop = pre.scrollHeight;
  };

  window._classroomCloseLog = function () {
    const el = document.getElementById('cr-log-backdrop');
    if (el) el.classList.remove('open');
  };

  window._classroomClearLog = function () {
    try { localStorage.removeItem(AUTH_LOG_KEY); } catch (_) {}
    window._classroomShowLog();
  };

  window._classroomCopyLog = function () {
    const text = buildAuthLogText();
    const btn = document.getElementById('cr-log-copy');
    const done = ok => { if (btn) { btn.textContent = ok ? 'Copied!' : 'Select the text and copy it'; setTimeout(() => btn.textContent = 'Copy log', 2000); } };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    } else {
      done(false);
    }
  };

  function setBannerStudent() {
    const dot  = document.getElementById('classroom-dot');
    const text = document.getElementById('classroom-text');
    const btn  = document.getElementById('classroom-signin-btn');
    if (dot)  {
      dot.classList.remove('teacher');
      dot.classList.add('online');
      dot.style.cssText = '';
    }
    if (text) text.textContent = '✅ Connected to Google Classroom — your results and work evidence are saved automatically.';
    if (btn)  btn.classList.add('hidden');
  }

  function setBannerAuthRequired(message) {
    markAuthProblem();
    const dot  = document.getElementById('classroom-dot');
    const text = document.getElementById('classroom-text');
    const btn  = document.getElementById('classroom-signin-btn');
    const copyBtn = document.getElementById('classroom-copy-btn');
    if (dot) {
      dot.classList.remove('online', 'teacher');
      dot.style.cssText = 'background:#ef4444;box-shadow:0 0 8px #ef4444';
    }
    if (text) text.textContent = message || 'Google sign-in is required before this assessment can continue.';
    if (btn) btn.classList.remove('hidden');
    if (copyBtn) copyBtn.classList.remove('visible');
  }

  function setBannerTeacher() {
    const dot      = document.getElementById('classroom-dot');
    const text     = document.getElementById('classroom-text');
    const btn      = document.getElementById('classroom-signin-btn');
    const copyBtn  = document.getElementById('classroom-copy-btn');
    if (dot)  { dot.classList.add('teacher'); }
    if (btn)  btn.classList.add('hidden');
    if (text) text.textContent = '🎓 Teacher mode — students\' scores reach Classroom when you open the Activities Hub.';
    if (copyBtn) copyBtn.classList.add('visible');
    // Pages can open teacher-only content (e.g. locked lesson parts on BTEC pages).
    document.dispatchEvent(new CustomEvent('classroom:teacher'));
  }

  function showClassroomToast(msg) {
    const toast = document.getElementById('classroom-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.background = msg.startsWith('⚠️') ? '#b45309' : '#10b981';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  // For direct Google API calls (Drive, Classroom, userinfo) only a 401 means
  // the token itself is dead (expired, revoked, signed out). A 403 is about one
  // file or request — no access to a cached file ID, rate limit, Drive full —
  // and signing in again does not fix it, so it must not drop the sign-in.
  function isTokenRejected(status) {
    return status === 401;
  }

  function clearPendingSyncTimers() {
    if (pendingClassroomSyncTimer) {
      clearTimeout(pendingClassroomSyncTimer);
      pendingClassroomSyncTimer = null;
    }
    if (pendingResultsTimer) {
      clearTimeout(pendingResultsTimer);
      pendingResultsTimer = null;
    }
  }

  function stopAuthWatchdog() {
    if (authHeartbeatTimer) {
      clearInterval(authHeartbeatTimer);
      authHeartbeatTimer = null;
    }
  }

  function openAssessmentAuthModal(reason) {
    const modal = document.getElementById('cr-auth-blocking-modal-backdrop');
    if (!modal) return;
    const title = modal.querySelector('h2');
    const body = modal.querySelector('p');
    if (title) title.textContent = authPaused ? 'Assessment Paused' : 'Assessment Login Required';
    if (body) {
      body.textContent = reason ||
        'Google sign-in is required before this assessment can continue. Please sign in again with your school Google account.';
    }
    modal.classList.add('open');
  }

  function handleAuthLost(reason) {
    if (authPaused && !accessToken) return;
    authLog('Sign-in dropped: ' + (reason || 'no reason given'));
    const lostToken = accessToken;
    authPaused = true;
    authHealthy = false;
    accessToken = null;
    authExpiresAt = 0;
    userInfo = null;
    clearPendingSyncTimers();
    stopAuthWatchdog();
    clearAuthExpiryTimer();
    // Only forget the stored token if it is the one that failed: another tab
    // may already have signed in again and saved a fresh one.
    try {
      const stored = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
      if (!stored || stored.access_token === lostToken) localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (_) {}
    if (isAssessment()) {
      setBannerAuthRequired(reason || 'Google sign-in has expired. Assessment paused until you sign in again.');
      openAssessmentAuthModal(reason);
      showClassroomToast('Google sign-in needed - assessment paused.');
    } else {
      // Outside assessments nothing is paused; the student just needs to sign in
      // again for their next save to reach Classroom.
      setBannerAuthRequired('Your Google sign-in has expired — click Sign in to keep saving your work to Classroom.');
      showClassroomToast('Google sign-in expired — click Sign in to keep saving.');
    }
  }

  function tokenNeedsRenewalSoon() {
    return !!authExpiresAt && authExpiresAt <= Date.now() + AUTH_RENEWAL_MARGIN_MS;
  }

  function clearAuthExpiryTimer() {
    if (authExpiryTimer) {
      clearTimeout(authExpiryTimer);
      authExpiryTimer = null;
    }
  }

  // Drop the token when it runs out (less the margin). Signing in again only
  // gets a new token from Google once the old one has expired.
  function scheduleAuthExpiry() {
    clearAuthExpiryTimer();
    if (!authExpiresAt || isTeacherMode) return;
    const delay = Math.max(0, authExpiresAt - Date.now() - AUTH_RENEWAL_MARGIN_MS);
    authExpiryTimer = setTimeout(() => {
      authExpiryTimer = null;
      if (!accessToken || isTeacherMode) return;
      authLog('Token has run out');
      handleAuthLost(isAssessment()
        ? 'Your Google sign-in has run out. Assessment paused until you sign in again.'
        : 'Your Google sign-in has run out.');
    }, delay);
  }

  async function checkAuthHealth(reason) {
    if (!accessToken || isTeacherMode) return !!accessToken;
    if (tokenNeedsRenewalSoon()) {
      authLog(`Token has ${Math.max(0, Math.round((authExpiresAt - Date.now()) / 1000))}s left — renewing`);
      handleAuthLost('Google sign-in needs renewing before the assessment can continue.');
      return false;
    }
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store'
      });
      if (res.ok) {
        authHealthy = true;
        return true;
      }
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) {
        handleAuthLost(reason || 'Google has signed you out. Assessment paused until you sign in again.');
        return false;
      }
      console.warn('Classroom: auth heartbeat returned non-auth error', res.status);
      return authHealthy;
    } catch (e) {
      console.warn('Classroom: auth heartbeat could not reach Google', e);
      authLog('Sign-in check could not reach Google (network?)');
      return authHealthy;
    }
  }

  function startAuthWatchdog() {
    stopAuthWatchdog();
    if (!isAssessment() || isTeacherMode || !accessToken) return;
    authHeartbeatTimer = setInterval(() => {
      checkAuthHealth('Google sign-in could not be verified. Assessment paused until you sign in again.');
    }, AUTH_HEARTBEAT_INTERVAL_MS);
  }

  window._classroomReminderModalClose = function () {
    const el = document.getElementById('cr-reminder-modal-backdrop');
    if (el) el.classList.remove('open');
    const banner = document.getElementById('classroom-banner');
    if (banner) banner.classList.remove('flashing');
  };

  window._classroomCopyLink = function () {
    const link = `${location.origin}${location.pathname}?courseId=${courseId}`;
    navigator.clipboard.writeText(link).then(() => {
      const btn = document.getElementById('classroom-copy-btn');
      if (btn) { btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy assignment link', 2000); }
    });
  };

  // ── courseWorkId lookup ───────────────────────────────────────────────────────

  async function lookupCourseWorkId(token, cId) {
    const pageBase = decodeURIComponent(window.location.origin + window.location.pathname);
    const pagePath = decodeURIComponent(window.location.pathname);
    // Activities that moved folder list their old path(s) in
    // <meta name="classroom-former-path" content="Y9/Databases/File.html">, so
    // assignments posted with the old link still match after the redirect.
    const formerPaths = [...document.querySelectorAll('meta[name="classroom-former-path"]')]
      .map(m => '/' + m.content.replace(/^\/+/, ''));
    try {
      for (const state of ['PUBLISHED', 'DRAFT']) {
        let pageToken = '';
        do {
          const url =
            `https://classroom.googleapis.com/v1/courses/${cId}/courseWork` +
            `?courseWorkStates=${state}&pageSize=100` +
            (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '');
          const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
          if (!res.ok) { noteHttpFailure(res, 'courseWork list', true); break; }
          const data = await res.json();
          pageToken = data.nextPageToken || '';
          if (!data.courseWork) break;
          for (const cw of data.courseWork) {
            if (!cw.materials) continue;
            for (const m of cw.materials) {
              if (m.link && m.link.url) {
                const linkBase = decodeURIComponent(m.link.url.split('?')[0]);
                if (linkBase === pageBase || linkBase.endsWith(pagePath)) return cw.id;
                if (formerPaths.some(p => linkBase.endsWith(p))) return cw.id;
              }
            }
          }
        } while (pageToken);
      }
    } catch (e) {
      console.warn('Classroom: courseWork lookup failed', e);
    }
    return null;
  }

  // ── Fallback course scan ──────────────────────────────────────────────────────
  // Called when lookupCourseWorkId finds nothing in the URL's courseId.
  // This happens when a teacher uses "Re-use post" in Classroom: the copied post
  // retains the original classroom's courseId in the link. We scan all courses the
  // signed-in user can see and find one with an assignment matching this page's URL.

  async function findCorrectCourse(token) {
    const pagePath = decodeURIComponent(window.location.pathname);
    console.log('Classroom: assignment not found in URL courseId — scanning all accessible courses (re-used post?)');
    try {
      let pageToken = '';
      do {
        const url = 'https://classroom.googleapis.com/v1/courses?pageSize=50' +
          (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '');
        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) { noteHttpFailure(res, 'courses list', true); break; }
        const data = await res.json();
        pageToken = data.nextPageToken || '';
        for (const course of (data.courses || [])) {
          if (course.id === courseId) continue; // already checked
          const cwId = await lookupCourseWorkId(token, course.id);
          if (cwId) {
            console.log(`Classroom: matched assignment in course "${course.name}" (${course.id}) — updating courseId`);
            return { courseId: course.id, courseWorkId: cwId };
          }
        }
      } while (pageToken);
    } catch (e) {
      console.warn('Classroom: fallback course scan failed', e);
    }
    console.warn('Classroom: no matching assignment found in any accessible course — expected URL containing:', pagePath);
    return { courseId: null, courseWorkId: null };
  }

  // ── Submission ID lookup ─────────────────────────────────────────────────────
  // Uses the student's own token (classroom.coursework.me) to find their submission
  // for the resolved courseWorkId. It goes on the evidence file so the hub can
  // write the grade to the right submission.

  async function lookupSubmissionId(token, cwId) {
    if (!cwId) return null;
    try {
      const res = await fetch(
        `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${cwId}/studentSubmissions?userId=me`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        noteHttpFailure(res, 'submission lookup');
        console.warn('Classroom: submission lookup failed', res.status);
        return null;
      }
      const data = await res.json();
      return data.studentSubmissions?.[0]?.id || null;
    } catch (e) {
      console.warn('Classroom: submission lookup error', e);
      return null;
    }
  }

  // ── Teacher detection ─────────────────────────────────────────────────────────
  // courses.list?teacherId=me returns only courses the user teaches, which works
  // with the classroom.coursework.me scope and needs no additional permissions.

  async function detectTeacher(token) {
    try {
      const res  = await fetch(
        'https://classroom.googleapis.com/v1/courses?teacherId=me&pageSize=50',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) { noteHttpFailure(res, 'teacher check', true); return false; }
      const data = await res.json();
      return (data.courses || []).some(c => c.id === courseId);
    } catch (_) {
      return false;
    }
  }

  // ── Work evidence ─────────────────────────────────────────────────────────────
  // When a student completes a task, capture all visible answers and upload a
  // clean HTML evidence report to their Google Drive, then attach it to their
  // Classroom submission.  Subsequent completions PATCH the same Drive file so
  // there is always exactly one attachment — no duplicates accumulate.

  async function fetchUserInfo(token) {
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo',
        { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        noteHttpFailure(res);
        if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
        return null;
      }
      const d = await res.json();
      return { email: d.email || '', name: d.name || d.given_name || '' };
    } catch (_) { return null; }
  }

  // ── DOM scraper ───────────────────────────────────────────────────────────────
  // Walks the live page and collects { label, value, type, feedback } for every
  // answered question.  Handles the three main activity patterns:
  //   • .q-card  (PRIMM, template-based activities)
  //   • .qcard / .card  (older spot-the-error / multiple-choice layouts)
  //   • .code-checker  (code paste areas)

  function scrapeWorkAnswers() {
    const results        = [];
    const seenInputs     = new Set();
    const seenRadioNames = new Set();

    // Exclude the Classroom banner and modal overlays from scraping.
    const SKIP_SELECTOR = '#classroom-banner';

    function isHidden(el) {
      // Skip elements inside modals / banners, or with display:none
      if (el.closest(SKIP_SELECTOR)) return true;
      return false;
    }

    // Find the most descriptive label for a form element by walking up to a
    // known container, then looking for a heading/label element inside it.
    function findLabel(el) {
      // 1. Data attribute directly on element (best for code editors)
      if (el.dataset.title) return el.dataset.title.trim();

      // 2. Container search
      const container = el.closest('.q-card,.qcard,.card,.code-checker,.q-block,fieldset');
      if (container) {
        // Look for common label classes; .checker-header for code-editor.js
        const lbl = container.querySelector('.q-label,.qtitle,.q-text,.q-num,h3,.ch-label,.checker-header,legend');
        if (lbl) {
          if (lbl.classList.contains('checker-header')) {
            // Title is in the last span element
            const titleSpan = lbl.querySelector('span:last-child');
            if (titleSpan) return titleSpan.innerText.trim();
          }
          let t = (lbl.innerText || lbl.textContent || '').trim();
          // Strip leading question number e.g. "1 What is…" → "What is…"
          t = t.replace(/^\s*\d+[\s.)]*/, '').trim();
          if (t) return t;
        }
      }

      // 3. Label element with 'for' attribute
      if (el.id) {
        const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (lbl) return (lbl.innerText || lbl.textContent || '').trim();
      }

      // 4. Placeholder/Name fallback (but ignore generic code comments)
      const ph = el.placeholder || el.getAttribute('name');
      if (ph && !ph.includes('Write your Python code') && !ph.includes('paste your code')) {
        return ph.trim();
      }

      // 5. Generic fallback
      return el.classList.contains('checker-textarea') || !!el.closest('.code-checker')
        ? 'Code submission'
        : 'Response';
    }

    // Find pass/fail feedback element near a form element.
    function findFeedback(el) {
      const container = el.closest('.q-card,.qcard,.card,.code-checker,.q-block,.checker-footer');
      if (!container) return null;
      // Explicit feedback elements
      const fb = container.querySelector(
        '.mcq-fb.pass,.mcq-fb.fail,.feedback.pass,.feedback.fail,.q-fb.pass,.q-fb.fail,.q-fb.partial'
      );
      if (fb) {
        return {
          passed : fb.classList.contains('pass'),
          text   : (fb.innerText || fb.textContent || '').trim()
        };
      }
      // Container-level class (correct/wrong card border changes)
      if (container.classList.contains('correct') ||
          container.classList.contains('answered-correct')) return { passed: true,  text: '' };
      if (container.classList.contains('incorrect') ||
          container.classList.contains('answered-wrong') ||
          container.classList.contains('wrong')) return { passed: false, text: '' };
      return null;
    }

    // 1. Text inputs and textareas that have content
    document.querySelectorAll('input[type="text"],textarea').forEach(el => {
      if (seenInputs.has(el) || isHidden(el)) return;
      if (!el.value.trim()) return;
      seenInputs.add(el);
      const isCode = !!el.closest('.code-checker') ||
                     el.classList.contains('checker-textarea');
      results.push({
        label    : findLabel(el) || (isCode ? 'Code submission' : 'Response'),
        value    : el.value,
        type     : isCode ? 'code' : 'text',
        feedback : findFeedback(el)
      });
    });

    // 2. Radio buttons — one entry per named group (the selected option)
    document.querySelectorAll('input[type="radio"]:checked').forEach(el => {
      if (seenRadioNames.has(el.name) || isHidden(el)) return;
      seenRadioNames.add(el.name);
      const optEl = el.closest('label,.radio-opt,.mc-option');
      let value = optEl
        ? (optEl.innerText || optEl.textContent || '').trim()
        : el.value;
      // Strip stray radio-button characters that appear in innerText
      value = value.replace(/^[\s●○◉◎·•]+/, '').trim();
      results.push({
        label    : findLabel(el) || el.name,
        value,
        type     : 'choice',
        feedback : findFeedback(el)
      });
    });

    // 3. Select elements — chosen option (e.g. correction dropdowns in T/F activities)
    document.querySelectorAll('select').forEach(el => {
      if (seenInputs.has(el) || isHidden(el)) return;
      if (!el.value) return;
      seenInputs.add(el);
      const optEl = el.options[el.selectedIndex];
      const value = optEl ? (optEl.text || el.value).trim() : el.value;
      results.push({
        label    : findLabel(el) || 'Selection',
        value,
        type     : 'choice',
        feedback : findFeedback(el)
      });
    });

    return results;
  }

  // ── HTML report builder ───────────────────────────────────────────────────────
  function buildEvidenceHtml(activityTitle, score) {
    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    const now = new Date().toLocaleString('en-GB', {
      dateStyle: 'full', timeStyle: 'short'
    });
    const studentLabel = userInfo
      ? esc(userInfo.name || '') + (userInfo.email ? ' &lt;' + esc(userInfo.email) + '&gt;' : '')
      : 'Student';
    const scoreHtml = score !== null && score !== undefined
      ? `<p><strong>Score:</strong> ${Number(score)}%</p>`
      : '';

    const answers = scrapeWorkAnswers();
    const sectionsHtml = answers.length === 0
      ? '<p class="ev-empty">No answers recorded yet — the student has not completed any tasks.</p>'
      : answers.map((a, i) => {
          const typeLabel = { text: 'Written answer', code: 'Code', choice: 'Multiple choice' }[a.type] || 'Response';
          const answerHtml = a.value.trim()
            ? (a.type === 'code'
                ? `<pre class="ev-answer code">${esc(a.value)}</pre>`
                : `<div class="ev-answer">${esc(a.value)}</div>`)
            : `<div class="ev-answer empty">(no answer entered)</div>`;
          const fbHtml = a.feedback
            ? `<div class="ev-feedback ${a.feedback.passed ? 'pass' : 'fail'}">${esc(a.feedback.text || (a.feedback.passed ? '✅ Correct' : '❌ Incorrect'))}</div>`
            : '';
          return `
    <div class="ev-section">
      <div class="ev-label">Question ${i + 1} - ${typeLabel}</div>
      <div class="ev-question">${esc(a.label)}</div>
      <div class="ev-response-head">Response</div>
      ${answerHtml}${fbHtml}
    </div>`;
        }).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(activityTitle)} — Work Evidence</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Arial,'Segoe UI',system-ui,sans-serif;background:#fff;color:#111827;padding:24px;line-height:1.5}
  .ev-wrap{max-width:820px;margin:0 auto;background:#fff}
  .ev-head{border-bottom:2px solid #111827;padding-bottom:16px;margin-bottom:20px}
  .ev-title{font-size:1.5rem;font-weight:700;margin-bottom:6px;color:#111827}
  .ev-subtitle{font-size:1rem;color:#374151;margin-bottom:12px}
  .ev-meta{font-size:.9rem;color:#374151}
  .ev-meta p{margin:3px 0}
  .ev-body{padding:0}
  .ev-section{margin-bottom:24px;padding-bottom:18px;border-bottom:1px solid #d1d5db}
  .ev-section:last-child{border-bottom:none;margin-bottom:0;padding-bottom:0}
  .ev-label{font-size:.85rem;font-weight:700;color:#374151;margin-bottom:6px}
  .ev-question{font-size:1rem;font-weight:700;color:#111827;margin-bottom:10px}
  .ev-response-head{font-size:.85rem;font-weight:700;color:#374151;margin-bottom:4px}
  .ev-answer{background:#fff;border:1px solid #9ca3af;border-radius:4px;padding:12px;font-size:.95rem;color:#111827;white-space:pre-wrap;word-break:break-word;line-height:1.5}
  .ev-answer.code{font-family:'Cascadia Code','Consolas','Courier New',monospace;font-size:.85rem;background:#f9fafb;color:#111827;overflow-x:auto}
  .ev-answer.empty{color:#6b7280;font-style:italic}
  .ev-feedback{margin-top:8px;font-size:.9rem;font-weight:700;color:#111827}
  .ev-feedback.pass,.ev-feedback.fail{background:#fff;color:#111827;border:none;padding:0}
  .ev-empty{color:#6b7280;font-style:italic;font-size:.95rem}
  .ev-footer{font-size:.8rem;color:#4b5563;padding-top:14px;border-top:1px solid #d1d5db;margin-top:20px}
  @media print{
    body{background:#fff;padding:0}
    .ev-wrap{max-width:100%}
    .ev-section{break-inside:avoid}
  }
</style>
</head>
<body>
<div class="ev-wrap">
  <div class="ev-head">
    <div class="ev-title">Work Evidence</div>
    <div class="ev-subtitle">${esc(activityTitle)}</div>
    <div class="ev-meta">
      <p><strong>Student:</strong> ${studentLabel}</p>
      <p><strong>Updated:</strong> ${esc(now)}</p>
      ${scoreHtml}
      <p><strong>Activity path:</strong> ${esc(window.location.pathname)}</p>
    </div>
  </div>
  <div class="ev-body">${sectionsHtml}
  </div>
  <div class="ev-footer">OGA Computing Interactive - Work Evidence - ${esc(now)}</div>
</div>
</body>
</html>`;
  }

  // ── Drive API helpers ─────────────────────────────────────────────────────────

  // appProperties.ogaScore is how the grade reaches Classroom: the teacher's
  // hub sign-in (same OAuth client) reads it with drive.metadata.readonly and writes
  // draftGrade itself. Only this OAuth client can see or change appProperties.
  async function driveCreateFile(filename, html, appProperties) {
    const boundary = 'ev' + Date.now().toString(36);
    const meta     = JSON.stringify({ name: filename, mimeType: 'application/vnd.google-apps.document', appProperties });
    const body     =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n` +
      `--${boundary}--`;
    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',
      {
        method  : 'POST',
        headers : {
          Authorization  : `Bearer ${accessToken}`,
          'Content-Type' : `multipart/related; boundary=${boundary}`
        },
        body
      }
    );
    if (!res.ok) {
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
      const err = Object.assign(new Error(`Drive create ${res.status}: ${await res.text().catch(() => '')}`), { status: res.status });
      throw err;
    }
    return (await res.json()).id;
  }

  async function driveUpdateFile(fileId, filename, html, appProperties) {
    const boundary = 'ev' + Date.now().toString(36);
    const meta     = JSON.stringify({ name: filename, mimeType: 'application/vnd.google-apps.document', appProperties });
    const body     =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n${html}\r\n` +
      `--${boundary}--`;
    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=multipart`,
      {
        method  : 'PATCH',
        headers : {
          Authorization  : `Bearer ${accessToken}`,
          'Content-Type' : `multipart/related; boundary=${boundary}`
        },
        body
      }
    );
    if (!res.ok) {
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
      const err = Object.assign(new Error(`Drive update ${res.status}`), { status: res.status });
      throw err;
    }
    return fileId;
  }

  async function classroomAddAttachment(fileId) {
    if (!courseId || !courseWorkId || !submissionId) return;
    const res = await fetch(
      `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${courseWorkId}` +
      `/studentSubmissions/${submissionId}:modifyAttachments`,
      {
        method  : 'POST',
        headers : {
          Authorization  : `Bearer ${accessToken}`,
          'Content-Type' : 'application/json'
        },
        body : JSON.stringify({ addAttachments: [{ driveFile: { id: fileId } }] })
      }
    );
    if (!res.ok) {
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
      const err = Object.assign(new Error(`modifyAttachments ${res.status}: ${await res.text().catch(() => '')}`), { status: res.status });
      throw err;
    }
  }

  // ── Upload orchestrator ───────────────────────────────────────────────────────

  // This is also how the score reaches Classroom (see appProperties below), so a
  // failure here means the teacher won't get the grade: tell the student.
  function scoreNotSaved(what, err) {
    console.error('Classroom: ' + what, err || '');
    markAuthProblem();
    authLog('Score not saved: ' + what + (err ? ' — ' + String(err.message || err).replace(/\s+/g, ' ').slice(0, 200) : ''));
    showClassroomToast('⚠️ Score not saved — tell your teacher (Sign-in log has details).');
  }

  async function doUploadWorkEvidence(activityName, score) {
    if (!accessToken || !isClassroomContext || isTeacherMode) return;
    if (!courseWorkId || !submissionId) {
      scoreNotSaved('assignment or submission not found', null);
      return;
    }

    const storageKey = `oga_ev_${courseId}_${courseWorkId}`;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch (_) {}

    const safeName = (activityName || 'Activity').replace(/[^a-z0-9 \-]/gi, '_').trim();
    const filename  = `${safeName} — Work Evidence`;

    let html;
    try { html = buildEvidenceHtml(activityName, score); } catch (e) {
      console.error('Classroom: evidence HTML build failed', e); return;
    }

    // Upload: update existing Google Doc, or create a new one.
    // Legacy entries without isGoogleDoc are HTML files that cannot be converted
    // in-place — skip them so a proper Google Doc is created instead.
    let fileId = (saved?.fileId && saved?.isGoogleDoc) ? saved.fileId : null;
    let newFile = false;
    // ogaSync + the IDs let the hub find every changed file with one Drive search.
    // score is null for a live-only update before any grade this visit: leaving ogaScore
    // out keeps the one already on the file (Drive merges appProperties on update).
    const appProperties = {
      ...(score === null || score === undefined ? {} : { ogaScore: String(Math.round(Math.min(100, Math.max(0, Number(score) || 0)))) }),
      ogaSync: '1', ogaCourse: courseId, ogaWork: courseWorkId, ogaSub: submissionId
    };
    for (const [k, v] of Object.entries(liveProps)) appProperties['ogaL' + k] = v;
    liveDirty = false;
    try {
      if (fileId) {
        try {
          await driveUpdateFile(fileId, filename, html, appProperties);
        } catch (e) {
          // 404: file was deleted. 403: this sign-in can't open the cached file
          // (e.g. it was made under another account). Either way, make a new one.
          if (e.status === 404 || e.status === 403) { fileId = null; }
          else throw e;
        }
      }
      if (!fileId) {
        fileId = await driveCreateFile(filename, html, appProperties);
        newFile = true;
      }
    } catch (e) {
      scoreNotSaved('Drive evidence upload failed', e);
      return;
    }

    // Add to submission once (the attachment link stays valid as the file is updated in place).
    const alreadyAttached = saved?.attachmentAdded && saved?.isGoogleDoc && !newFile;
    if (!alreadyAttached) {
      try {
        await classroomAddAttachment(fileId);
        try { localStorage.setItem(storageKey, JSON.stringify({ fileId, attachmentAdded: true, isGoogleDoc: true })); } catch (_) {}
        showClassroomToast('Score saved for your teacher ✅');
      } catch (e) {
        // Unattached, the teacher can't see the file, so the score can't reach them.
        // attachmentAdded: false makes the next save try again. A submission that is
        // already turned in can't take attachments until it is unsubmitted.
        try { localStorage.setItem(storageKey, JSON.stringify({ fileId, attachmentAdded: false, isGoogleDoc: true })); } catch (_) {}
        scoreNotSaved('could not attach work evidence to the submission', e);
      }
    } else {
      try { localStorage.setItem(storageKey, JSON.stringify({ fileId, attachmentAdded: true, isGoogleDoc: true })); } catch (_) {}
      showClassroomToast('Score saved for your teacher ✅');
      console.log(`Classroom: evidence updated for "${activityName}" (fileId: ${fileId})`);
    }
  }

  function isCompletionGrade(gradePercent) {
    return Number(gradePercent) >= 100;
  }

  // Grade and evidence uploads share one scheduler so Google receives the
  // latest score and DOM snapshot together. The first update and completion
  // update flush immediately; all intermediate updates are capped at one per CLASSROOM_SYNC_INTERVAL_MS.
  // liveOnly (from setLive) never replaces a queued grade and never jumps the
  // upload limit, so a game played at 100% doesn't upload after every run.
  function scheduleClassroomSync(activityName, gradePercent, liveOnly = false) {
    if (!accessToken) return;

    if (!(liveOnly && pendingClassroomSyncPayload)) {
      pendingClassroomSyncPayload = { activityName, gradePercent };
    }

    const firstSync = !hasFlushedClassroomSync;
    const completed = !liveOnly && isCompletionGrade(gradePercent);
    const now = Date.now();
    const elapsed = now - lastClassroomSyncAt;

    if (firstSync || completed || elapsed >= CLASSROOM_SYNC_INTERVAL_MS) {
      flushPendingClassroomSync();
      return;
    }

    if (pendingClassroomSyncTimer) return;

    pendingClassroomSyncTimer = setTimeout(() => {
      flushPendingClassroomSync();
    }, CLASSROOM_SYNC_INTERVAL_MS - elapsed);
  }

  function flushPendingClassroomSync() {
    if (pendingClassroomSyncTimer) {
      clearTimeout(pendingClassroomSyncTimer);
      pendingClassroomSyncTimer = null;
    }

    const payload = pendingClassroomSyncPayload;
    pendingClassroomSyncPayload = null;
    if (!payload) return;

    hasFlushedClassroomSync = true;
    lastClassroomSyncAt = Date.now();
    lastClassroomSync = doClassroomSync(payload.activityName, payload.gradePercent);
  }

  async function doClassroomSync(activityName, gradePercent) {
    await doUploadWorkEvidence(activityName, gradePercent);
  }

  // ── A student's own file (attachFile) ─────────────────────────────────────
  // A resumable upload, since a PSD is usually far over the 5 MB a multipart upload takes:
  // one request opens the session (with the metadata), one PUT sends the bytes (XHR, for progress).
  async function driveResumableUpload(file, fileId, meta, onProgress) {
    const url = fileId
      ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=resumable&fields=id`
      : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id';
    const type = meta.mimeType || 'application/octet-stream';
    const res = await fetch(url, {
      method : fileId ? 'PATCH' : 'POST',
      headers: {
        Authorization            : `Bearer ${accessToken}`,
        'Content-Type'           : 'application/json; charset=UTF-8',
        'X-Upload-Content-Type'  : type,
        'X-Upload-Content-Length': String(file.size)
      },
      body: JSON.stringify(fileId ? { name: meta.name, appProperties: meta.appProperties } : meta)
    });
    if (!res.ok) {
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Sign in again to upload your file.');
      throw Object.assign(new Error(`Drive upload start ${res.status}: ${await res.text().catch(() => '')}`), { status: res.status });
    }
    const session = res.headers.get('Location');
    if (!session) throw new Error('Drive upload: no session URL');
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', session);
      xhr.setRequestHeader('Content-Type', type);
      xhr.upload.onprogress = e => { if (e.lengthComputable) try { onProgress?.(e.loaded / e.total); } catch (_) {} };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText).id || fileId); } catch (_) { resolve(fileId); }
        } else reject(Object.assign(new Error(`Drive upload ${xhr.status}`), { status: xhr.status }));
      };
      xhr.onerror = () => reject(Object.assign(new Error('Drive upload: network error'), { status: 0 }));
      xhr.send(file);
    });
  }

  async function doAttachFile(file, name, onProgress, extraProps) {
    if (!isClassroomContext) return { ok: false, reason: 'no-classroom' };
    for (let i = 0; i < 60 && !(accessToken && submissionId) && !isTeacherMode; i++) await new Promise(r => setTimeout(r, 500));
    if (isTeacherMode) return { ok: false, reason: 'teacher' };
    if (!accessToken) return { ok: false, reason: 'signed-out' };
    if (!courseWorkId || !submissionId) return { ok: false, reason: 'no-submission' };

    // The work evidence goes on first: the hub's score history reads the submission's first file.
    flushPendingClassroomSync();
    await lastClassroomSync.catch(() => {});

    const safeName = (name || file.name || 'File').replace(/[^a-z0-9 .\-_]/gi, '_').trim();
    const storageKey = `oga_file_${courseId}_${courseWorkId}_${safeName}`;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch (_) {}
    const appProperties = { ogaFile: '1', ogaCourse: courseId, ogaWork: courseWorkId, ogaSub: submissionId };
    for (const [k, v] of Object.entries(extraProps || {})) {
      if (/^[a-zA-Z][a-zA-Z0-9]{0,30}$/.test(k) && v != null) appProperties[k] = String(v).slice(0, 100);
    }
    const meta = { name: safeName, mimeType: file.type || 'application/octet-stream', appProperties };

    let fileId = saved?.fileId || null, newFile = false;
    try {
      if (fileId) {
        try { await driveResumableUpload(file, fileId, meta, onProgress); }
        catch (e) { if (e.status === 404 || e.status === 403) fileId = null; else throw e; }
      }
      if (!fileId) { fileId = await driveResumableUpload(file, null, meta, onProgress); newFile = true; }
    } catch (e) {
      console.error('Classroom: file upload failed', e);
      authLog('File not uploaded — ' + String(e.message || e).replace(/\s+/g, ' ').slice(0, 200));
      return { ok: false, reason: 'upload', status: e.status || 0 };
    }

    if (newFile || !saved?.attached) {
      try {
        await classroomAddAttachment(fileId);
      } catch (e) {
        try { localStorage.setItem(storageKey, JSON.stringify({ fileId, attached: false })); } catch (_) {}
        authLog('File not attached — ' + String(e.message || e).replace(/\s+/g, ' ').slice(0, 200));
        // A turned-in submission takes no attachments until it is unsubmitted.
        const turnedIn = e.status === 400 && /FAILED_PRECONDITION|turned in|state/i.test(e.message || '');
        return { ok: false, reason: turnedIn ? 'turned-in' : 'attach', status: e.status || 0, fileId };
      }
    }
    try { localStorage.setItem(storageKey, JSON.stringify({ fileId, attached: true })); } catch (_) {}
    return { ok: true, fileId, replaced: !newFile };
  }

  // ── Per-activity results JSON ──────────────────────────────────────────────
  // Saves a small machine-readable JSON file to Drive alongside the evidence
  // HTML.  Lets a follow-up activity read which questions a student got wrong
  // even when localStorage has been cleared or the student is on a new device.
  // Works for any signed-in student.

  let pendingResultsTimer   = null;
  let pendingResultsPayload = null;

  function safeActivityName(name) {
    return (name || 'Activity').replace(/[^a-z0-9 \-]/gi, '_').trim();
  }

  async function driveSearchJsonByName(filename) {
    if (!accessToken) return null;
    try {
      const q = `name='${filename.replace(/'/g, "\\'")}' and mimeType='application/json' and trashed=false`;
      const res = await fetch(
        'https://www.googleapis.com/drive/v3/files?' + new URLSearchParams({
          q, fields: 'files(id,name)', pageSize: 5
        }),
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!res.ok) {
        noteHttpFailure(res);
        if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
        return null;
      }
      const data = await res.json();
      return (data.files && data.files[0]) ? data.files[0].id : null;
    } catch (_) { return null; }
  }

  async function driveCreateJsonFile(filename, jsonStr) {
    const boundary = 'res' + Date.now().toString(36);
    const meta = JSON.stringify({ name: filename, mimeType: 'application/json' });
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${jsonStr}\r\n` +
      `--${boundary}--`;
    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body
      }
    );
    if (!res.ok) {
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
      const err = Object.assign(new Error(`Drive results create ${res.status}: ${await res.text().catch(() => '')}`), { status: res.status });
      throw err;
    }
    return (await res.json()).id;
  }

  async function driveUpdateJsonFile(fileId, jsonStr) {
    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=media`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: jsonStr
      }
    );
    if (!res.ok) {
      noteHttpFailure(res);
      if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
      const e = Object.assign(new Error(`Drive results update ${res.status}`), { status: res.status });
      throw e;
    }
  }

  async function doUploadResults(activityName, resultsObj) {
    if (!accessToken) return;
    const safeName   = safeActivityName(activityName);
    const filename   = `${safeName} — Results`;
    const storageKey = `oga_res_${safeName}`;
    const jsonStr    = JSON.stringify({
      activityName, savedAt: Date.now(), results: resultsObj
    });

    let fileId = null;
    try { fileId = localStorage.getItem(storageKey); } catch (_) {}

    try {
      if (fileId) {
        try {
          await driveUpdateJsonFile(fileId, jsonStr);
          return;
        } catch (e) {
          if (e.status !== 404 && e.status !== 403) throw e;
          fileId = null;
        }
      }
      // Cached fileId missing or 404 — try Drive search before creating a duplicate
      fileId = await driveSearchJsonByName(filename);
      if (fileId) {
        try {
          await driveUpdateJsonFile(fileId, jsonStr);
          try { localStorage.setItem(storageKey, fileId); } catch (_) {}
          return;
        } catch (e) {
          if (e.status !== 404 && e.status !== 403) throw e;
          fileId = null;
        }
      }
      fileId = await driveCreateJsonFile(filename, jsonStr);
      try { localStorage.setItem(storageKey, fileId); } catch (_) {}
    } catch (e) {
      console.warn('Classroom: results upload failed', e);
    }
  }

  function scheduleResultsUpload(activityName, resultsObj) {
    pendingResultsPayload = { activityName, resultsObj };
    if (pendingResultsTimer) clearTimeout(pendingResultsTimer);
    pendingResultsTimer = setTimeout(() => {
      pendingResultsTimer = null;
      const p = pendingResultsPayload;
      pendingResultsPayload = null;
      if (p) doUploadResults(p.activityName, p.resultsObj);
    }, 2000);
  }

  async function fetchResultsFromDrive(activityName) {
    if (!accessToken) return null;
    const safeName   = safeActivityName(activityName);
    const filename   = `${safeName} — Results`;
    const storageKey = `oga_res_${safeName}`;

    let fileId = null;
    try { fileId = localStorage.getItem(storageKey); } catch (_) {}
    if (!fileId) {
      fileId = await driveSearchJsonByName(filename);
      if (!fileId) return null;
      try { localStorage.setItem(storageKey, fileId); } catch (_) {}
    }
    try {
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!res.ok) {
        noteHttpFailure(res);
        if (isTokenRejected(res.status)) handleAuthLost('Google sign-in has expired. Assessment paused until you sign in again.');
        // Cached file is gone or unreadable with this sign-in: forget it so the
        // next lookup searches Drive afresh.
        if (res.status === 403 || res.status === 404) {
          try { localStorage.removeItem(storageKey); } catch (_) {}
        }
        return null;
      }
      const data = await res.json();
      // Return the inner results object (legacy fallback if the file was a bare results object)
      return (data && data.results !== undefined) ? data.results : data;
    } catch (_) { return null; }
  }

  // ── OAuth ─────────────────────────────────────────────────────────────────────

  // ── Token response handler ────────────────────────────────────────────────────
  // Shared between the redirect-return path (sessionStorage) and any future
  // popup fallback. Extracted so the bootstrap and re-prompt paths both use it.

  async function handleTokenResponse(tokenResponse, opts) {
    if (tokenResponse.error !== undefined) {
      console.error('Classroom OAuth error:', tokenResponse);
      authLog('OAuth error: ' + tokenResponse.error);
      return;
    }

    // Verify all required scopes were actually granted.
    // Users can uncheck permissions on the consent screen, so we must confirm
    // the returned scope list contains everything we asked for.
    // Google may report `email` under its long name, so accept either.
    const grantedScopes = (tokenResponse.scope || '').split(' ')
      .map(s => s === 'https://www.googleapis.com/auth/userinfo.email' ? 'email' : s);
    grantedScopeList = grantedScopes.filter(Boolean);
    const missingScopes = SCOPE.split(' ').filter(s => s && !grantedScopes.includes(s));
    if (missingScopes.length > 0) {
      console.warn('Classroom: missing scopes after sign-in:', missingScopes);
      authLog('Permissions missing from Google\'s reply: ' + missingScopes.map(shortScope).join(', '));
      try { localStorage.removeItem(AUTH_STORAGE_KEY); } catch (_) {}
      let retried = false;
      try { retried = !!sessionStorage.getItem(CONSENT_RETRY_KEY); } catch (_) {}
      if (!retried) {
        // Re-prompt with the consent screen once so the user can tick all checkboxes.
        try { sessionStorage.setItem(CONSENT_RETRY_KEY, '1'); } catch (_) {}
        setBannerAuthRequired('⚠️ Some permissions were not granted — taking you back to tick every box…');
        showClassroomToast('⚠️ Please tick every permission box.');
        setTimeout(() => signInViaRedirect({ prompt: 'consent', auto: true }), 1500);
      } else {
        // Already re-prompted once in this tab: stop here rather than loop. If the
        // school's Google admin blocks a scope, Google will never grant it.
        setBannerAuthRequired('⚠️ Google did not give this page every permission it needs. Click Sign in and tick every box — if it keeps happening, tell your teacher.');
        window.ErrorReporter?.report('Classroom sign-in', new Error('Permissions not granted: ' + missingScopes.join(' ')));
      }
      return;
    }
    try { sessionStorage.removeItem(CONSENT_RETRY_KEY); } catch (_) {}

    accessToken = tokenResponse.access_token;
    authExpiresAt = tokenResponse.expires_at || 0;
    authHealthy = true;
    authPaused = false;
    scheduleAuthExpiry();
    userInfo    = await fetchUserInfo(accessToken);
    if (!accessToken) {
      // A token saved earlier was rejected as the page opened (expired early or
      // revoked, e.g. by the school's 14-day sign-out). Nothing has been done on
      // the page yet, so try one silent sign-in before asking the student.
      let silentFailed = false;
      try { silentFailed = !!sessionStorage.getItem('oga_silent_failed'); } catch (_) {}
      if (opts && opts.fromStorage && !silentFailed) {
        authLog('Saved sign-in was rejected — trying silent sign-in');
        signInViaRedirect({ prompt: 'none', auto: true });
      }
      return;
    }
    authLog(`Signed in${userInfo?.email ? ' as ' + userInfo.email : ''} — token valid for ${authExpiresAt ? Math.round((authExpiresAt - Date.now()) / 60000) + ' min' : 'unknown time'}`);

    const blockingModal = document.getElementById('cr-auth-blocking-modal-backdrop');
    if (blockingModal) blockingModal.classList.remove('open');

    // Detect teacher role first.
    // Re-evaluated below if findCorrectCourse corrects courseId (re-used post scenario).
    let isTeacher = await detectTeacher(accessToken);
    isTeacherMode = isTeacher;

    courseWorkId = await lookupCourseWorkId(accessToken, courseId);
    if (!courseWorkId) {
      // Assignment not found in the URL's courseId — likely a "Re-use post" link
      // from a different classroom. Scan all accessible courses for a match.
      const found = await findCorrectCourse(accessToken);
      if (found.courseId) {
        courseId    = found.courseId;    // update module-level so submitGrade etc. use correct course
        courseWorkId = found.courseWorkId;
        // Re-check teacher role against the corrected course — the initial check used the wrong courseId.
        isTeacher = await detectTeacher(accessToken);
        isTeacherMode = isTeacher;
      }
    }
    submissionId = await lookupSubmissionId(accessToken, courseWorkId);
    authLog(`Role: ${isTeacher ? 'teacher' : 'student'}; assignment ${courseWorkId ? 'found' : 'NOT found'}; submission ${submissionId ? 'found' : 'NOT found'}`);

    if (isTeacher) {
      stopAuthWatchdog();
      setBannerTeacher();
    } else {
      setBannerStudent();
      await checkAuthHealth('Google sign-in could not be verified. Assessment paused until you sign in again.');
      startAuthWatchdog();
    }
  }

  // ── Redirect-based sign-in ────────────────────────────────────────────────────
  // Constructs a standard OAuth 2.0 implicit-grant URL and navigates the whole
  // page to Google. No popup is opened, so school popup-blockers cannot interfere.
  // After sign-in Google redirects to oauth-callback.html, which stores the token
  // in sessionStorage and bounces the user back to the originating activity page.

  // Loop guard: at most this many automatic (not clicked) trips to Google per
  // tab in the window below. Past that, stop and leave the student on the page
  // with the sign-in button and the log, instead of flickering forever.
  const AUTO_REDIRECT_LIMIT     = 3;
  const AUTO_REDIRECT_WINDOW_MS = 2 * 60 * 1000;

  function autoRedirectAllowed() {
    let times = [];
    try { times = JSON.parse(sessionStorage.getItem('oga_auto_redirects') || '[]'); } catch (_) {}
    const now = Date.now();
    times = times.filter(t => now - t < AUTO_REDIRECT_WINDOW_MS);
    if (times.length >= AUTO_REDIRECT_LIMIT) return false;
    times.push(now);
    try { sessionStorage.setItem('oga_auto_redirects', JSON.stringify(times)); } catch (_) {}
    return true;
  }

  function signInViaRedirect(opts) {
    const prompt = (opts && opts.prompt) || 'select_account';
    const auto = !!(opts && opts.auto);
    if (auto && !autoRedirectAllowed()) {
      authLog(`LOOP GUARD: stopped automatic sign-in (prompt=${prompt}) — ${AUTO_REDIRECT_LIMIT} already in the last ${AUTO_REDIRECT_WINDOW_MS / 60000} min`);
      setBannerAuthRequired('⚠️ Automatic sign-in kept failing. Click Sign in — if that doesn\'t work, open the Sign-in log and show it to your teacher.');
      window.ErrorReporter?.report('Classroom sign-in', new Error('Automatic sign-in loop stopped'));
      return;
    }
    authLog(`→ Going to Google (prompt=${prompt}, ${auto ? 'automatic' : 'clicked'})`);
    const withId = wantsIdToken();
    const params = new URLSearchParams({
      client_id    : CLIENT_ID,
      redirect_uri : window.location.origin + '/interactive/oauth-callback.html',
      response_type: withId ? 'token id_token' : 'token',
      scope        : SCOPE,
      prompt,
    });
    if (withId) {
      // Google requires a nonce with an ID token; it comes back inside the token.
      const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
      params.set('nonce', nonce);
      try { sessionStorage.setItem(ID_NONCE_KEY, nonce); } catch (_) {}
    }
    // A random `state` that oauth-callback.html checks, so it only accepts a token from a
    // sign-in this tab started (not one in a link someone else made).
    const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    params.set('state', state);
    try {
      sessionStorage.setItem('oga_oauth_state', state);
      sessionStorage.setItem('oga_return_url', window.location.href);
      // Tells oauth-callback.html whether an error is an expected silent-auth
      // miss or a real failure the student should see.
      sessionStorage.setItem('oga_auth_mode', prompt === 'none' ? 'silent' : 'interactive');
    } catch (_) {}
    window.location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + params;
  }

  // Called on page load to pick up a token left by oauth-callback.html after
  // returning from Google's sign-in page.
  const AUTH_STORAGE_KEY = 'oga_auth';
  const CONSENT_RETRY_KEY = 'oga_consent_retried';

  // Friendly text for errors Google returns after an interactive sign-in.
  function describeAuthError(error) {
    switch (error) {
      case 'access_denied':
        return 'Sign-in was cancelled, or a permission was refused. Click Sign in and tick every box.';
      case 'admin_policy_enforced':
      case 'org_internal':
        return 'Your school\'s Google settings blocked sign-in for this page. Please tell your teacher.';
      case 'interaction_required':
      case 'login_required':
      case 'consent_required':
        return 'Google needs you to sign in again. Click Sign in and choose your school account.';
      default:
        return 'Google sign-in failed (' + error + '). Click Sign in to try again — if it keeps happening, tell your teacher.';
    }
  }

  // An interactive sign-in that came back with an error: show it instead of
  // silently returning the student to an unchanged page.
  function checkInteractiveAuthError() {
    let json = null;
    try {
      json = sessionStorage.getItem('oga_auth_error');
      sessionStorage.removeItem('oga_auth_error');
    } catch (_) {}
    if (!json) return;
    let data = {};
    try { data = JSON.parse(json) || {}; } catch (_) {}
    if (!data.error) return;
    console.warn('Classroom: sign-in error from Google:', data.error, data.description || '');
    authLog('Showing Google error to student: ' + data.error);
    setBannerAuthRequired('⚠️ ' + describeAuthError(data.error));
    window.ErrorReporter?.report('Classroom sign-in',
      new Error('Google returned ' + data.error + (data.description ? ': ' + data.description : '')));
  }

  function checkPendingOAuthToken() {
    let json = null;
    try { json = sessionStorage.getItem('oga_oauth_token'); } catch (_) {}
    if (!json) return false;
    try { sessionStorage.removeItem('oga_oauth_token'); } catch (_) {}
    let data;
    try { data = JSON.parse(json); } catch (_) { return false; }
    if (!data.access_token) return false;
    // expires_at is this computer's clock + Google's expires_in, so clock skew
    // can't make it look expired. A token that is nearly out is Google's old
    // token handed back (it only issues a new one once the old one expires):
    // wait for it to run out, then sign in silently to get a fresh one.
    if (data.expires_at && data.expires_at < Date.now() + AUTH_RENEWAL_MARGIN_MS) {
      const left = Math.max(0, data.expires_at - Date.now());
      authLog(`Google gave back the old token (${Math.round(left / 1000)}s left) — waiting for it to run out, then signing in again`);
      setBannerAuthRequired('Renewing your Google sign-in…');
      setTimeout(() => signInViaRedirect({ prompt: 'none', auto: true }), left + 3000);
      return true;
    }
    authLog('Picked up new token from Google');
    // An ID token is kept only if it carries the nonce this tab sent.
    let nonce = null;
    try { nonce = sessionStorage.getItem(ID_NONCE_KEY); } catch (_) {}
    idToken = data.id_token && nonce && jwtClaims(data.id_token)?.nonce === nonce ? data.id_token : '';
    if (data.id_token) authLog(idToken ? 'Picked up an ID token too' : 'ID token dropped (nonce did not match)');
    // Persist for cross-activity reuse within the ~1-hour token lifetime.
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
        access_token : data.access_token,
        scope        : data.scope || '',
        expires_at   : data.expires_at,
        ...(idToken ? { id_token: idToken } : {})
      }));
    } catch (_) {}
    handleTokenResponse({ access_token: data.access_token, scope: data.scope || '', expires_at: data.expires_at || 0 });
    return true;
  }

  // Restore a previously saved token (e.g. page refresh or a different activity).
  // Calls handleTokenResponse if a non-expired token is found.
  function checkStoredToken() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null'); } catch (_) {}
    if (!data || !data.access_token) return false;
    if (data.expires_at && data.expires_at < Date.now() + AUTH_RENEWAL_MARGIN_MS) {
      try { localStorage.removeItem(AUTH_STORAGE_KEY); } catch (_) {}
      authLog('Saved token has expired — removed');
      return false;
    }
    if (idTokenUsable(data.id_token)) idToken = data.id_token;
    // This page wants an ID token and the saved sign-in has none: one silent trip to Google
    // per tab to get it (no new permission). If that fails, the saved token is used as before.
    if (wantsIdToken() && !idToken) {
      let tried = false;
      // A silent sign-in that already failed in this tab would only fail again.
      try { tried = !!sessionStorage.getItem('oga_id_tried') || !!sessionStorage.getItem('oga_silent_failed'); } catch (_) {}
      if (!tried) {
        try { sessionStorage.setItem('oga_id_tried', '1'); } catch (_) {}
        authLog('Saved token has no ID token — signing in silently to get one');
        return false;
      }
      try { sessionStorage.removeItem('oga_silent_failed'); } catch (_) {}
    }
    authLog(`Using saved token (${Math.round(((data.expires_at || 0) - Date.now()) / 60000)} min left)`);
    handleTokenResponse({ access_token: data.access_token, scope: data.scope || '', expires_at: data.expires_at || 0 }, { fromStorage: true });
    return true;
  }

  window._classroomSignIn = function () {
    // After a missing-permission retry, show the consent screen again so the
    // student can tick the boxes they skipped.
    let consentNeeded = false;
    try { consentNeeded = !!sessionStorage.getItem(CONSENT_RETRY_KEY); } catch (_) {}
    signInViaRedirect(consentNeeded ? { prompt: 'select_account consent' } : undefined);
  };

  // ── Public API ────────────────────────────────────────────────────────────────

  window.Classroom = {
    get isClassroomContext() { return isClassroomContext; },

    /**
     * Upload a file the student picked (e.g. their Photoshop .psd) to their Drive and attach it
     * to this assignment's submission, after the work evidence. Uploading again under the same
     * name replaces the earlier copy in place, so there is only ever one. Waits up to 30 s for
     * sign-in. Never throws: resolves { ok: true, fileId, replaced } or { ok: false, reason },
     * reason one of 'no-classroom', 'teacher', 'signed-out', 'no-submission', 'upload',
     * 'attach', 'turned-in'.
     *
     * @param {File|Blob} file
     * @param {string} name          The Drive file name, e.g. 'L1_Cover_Mood1.psd'
     * @param {(share: number) => void} [onProgress]  0–1 while the bytes upload
     * @param {object} [props]       Small extra appProperties for the hub (e.g. { ogaPsdDoc: id })
     */
    async attachFile(file, name, onProgress, props) {
      try { return await doAttachFile(file, name, onProgress, props); }
      catch (e) { console.error('Classroom: attachFile', e); return { ok: false, reason: 'upload' }; }
    },
    get isAuthenticated()    { return !!accessToken; },
    get isTeacher()          { return isTeacherMode; },

    verifyAuth() {
      if (isClassroomContext && !accessToken) {
        if (isAssessment()) openAssessmentAuthModal('Google sign-in is required before this assessment can continue.');
        else alert("This assignment is linked to Google Classroom.\nPlease click 'Sign in with Google' at the top of the page to record your results.");
        return false;
      }
      if (isClassroomContext && !isTeacherMode && (authPaused || tokenNeedsRenewalSoon() || !authHealthy)) {
        handleAuthLost('Google sign-in needs renewing before the assessment can continue.');
        return false;
      }
      return true;
    },

    /**
     * Queue a draft grade and work-evidence snapshot for Classroom.
     * The first update and a 100% update are sent immediately; intermediate
     * updates are coalesced and sent at most once every 20 seconds.
     *
     * @param {number} gradePercent  0–100
     * @param {string} activityName  Logged to console for debugging
     */
    async submitGrade(gradePercent, activityName) {
      _lastGradePercent = gradePercent;
      _lastActivityName = activityName;
      if (window.ActivityUI?.setScore) window.ActivityUI.setScore(gradePercent);
      if (!accessToken) return;
      if (isAssessment() && !(await checkAuthHealth('Google sign-in could not be verified while saving. Assessment paused until you sign in again.'))) return;
      scheduleClassroomSync(activityName, gradePercent);
    },

    /**
     * Set small live fields for the teacher's Live view on the hub. They are saved
     * on the work evidence file with the next upload (at most once every 20 s), and
     * never change the grade. Call setLive before submitGrade to send both together.
     *
     * Known fields: task ('3/5', furthest task reached), board (a number for the
     * leaderboard) and boardLabel (which board, e.g. 'Hex Rush' or 'Breach Defence X7'
     * for a class challenge code: the hub ranks each label separately) and
     * boardUnit ('ms' for a time in milliseconds: lowest wins, shown as m:ss.s).
     *
     * @param {object} fields        { key: string|number }, keys /^[a-z][a-zA-Z0-9]{0,15}$/
     * @param {string} activityName  Same name passed to submitGrade
     */
    setLive(fields, activityName) {
      let changed = false;
      for (const [k, raw] of Object.entries(fields || {})) {
        if (!LIVE_KEY_RE.test(k) || raw === null || raw === undefined) continue;
        if (!(k in liveProps) && Object.keys(liveProps).length >= LIVE_MAX_FIELDS) continue;
        const v = String(raw).replace(/[\x00-\x1f]/g, ' ').slice(0, 60);
        if (liveProps[k] !== v) { liveProps[k] = v; changed = true; }
      }
      if (changed) liveDirty = true;
      const name = activityName || _lastActivityName;
      if (!liveDirty || !accessToken || !name) return;
      // Wait a moment: a submitGrade straight after takes the fields with it, instead of
      // a live-only upload going first and pushing the grade back a minute. A timer already
      // waiting is kept, so a game calling this on every answer can't keep pushing it back.
      if (liveTimer) return;
      liveTimer = setTimeout(() => {
        liveTimer = null;
        if (liveDirty) scheduleClassroomSync(name, _lastGradePercent, true);
      }, 1000);
    },

    /**
     * The scores a student needs to be in the top 10%, quarter and half of everyone at their
     * school who has sat an assessment: { top10, top25, top50 }, plus provisional: true while
     * they are only the data owner's estimate (too few sittings yet). null when there are none,
     * the teacher posted the page with &cohort=off, the student has no ID token, or anything
     * failed. The page compares the student's own score in the browser; the score is never sent.
     * The class ID is sent: students' addresses don't say which school they're at.
     * Needs <meta name="classroom-id-token" content="cohort"> on the page.
     * @param {string} work     The assessment's page path, e.g. 'Y9/Python/L6_Assessment/1_Python_Assessment.html'.
     * @param {string|number} version  The version the student sat.
     */
    async cohortBands(work, version) {
      try {
        if (!COLLECTOR_URL || !isClassroomContext || urlParams.get('cohort') === 'off') return null;
        if (version == null || !/^\d{1,3}$/.test(String(version))) return null;
        for (let i = 0; i < 60 && !accessToken; i++) await new Promise(r => setTimeout(r, 500));
        if (!idTokenUsable(idToken)) return null;
        const key = 'oga_bands|' + work + '|' + version;
        try { const hit = JSON.parse(sessionStorage.getItem(key) || 'null'); if (hit) return hit; } catch (_) {}
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 15000);
        let out = null;
        try {
          const res = await fetch(COLLECTOR_URL, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ v: 1, ask: 'bands', idToken, work, version: String(version), courseId }),
            redirect: 'follow', credentials: 'omit', signal: ctrl.signal,
          });
          const d = res.ok ? await res.json() : null;
          const b = d && d.ok && d.bands;
          if (b && [b.top10, b.top25, b.top50].every(Number.isFinite)) {
            out = { top10: b.top10, top25: b.top25, top50: b.top50, ...(b.provisional === true ? { provisional: true } : {}) };
          }
        } finally {
          clearTimeout(timer);
        }
        if (out) try { sessionStorage.setItem(key, JSON.stringify(out)); } catch (_) {}
        return out;
      } catch (e) {
        console.info('Classroom: no cohort bands', e);
        return null;
      }
    },

    /**
     * "I think this deserves a mark" (Y11 J277 revision pages, exam-room.js): sends one written
     * answer to the flag web app (_teacher/mark-flag/) with the student's ID token, which proves
     * who is asking (for the limit of flags) but can't be used to act as them. Resolves the web
     * app's JSON answer, or { ok: false, error } ('signed-out', 'no-token', 'failed'). Never throws.
     * Needs <meta name="classroom-id-token" content="flag"> on the page.
     * @param {string} url   The web app's URL (FLAG_URL in Y11/J277_Revision/flag-config.js).
     * @param {object} body  { page, part, box, answer, ... }: never a name, a score or a mark scheme.
     */
    async askMarkFlag(url, body) {
      try {
        if (!url || !isClassroomContext) return { ok: false, error: 'signed-out' };
        for (let i = 0; i < 20 && !accessToken; i++) await new Promise(r => setTimeout(r, 500));
        if (!accessToken) return { ok: false, error: 'signed-out' };
        if (!idTokenUsable(idToken)) return { ok: false, error: 'no-token' };
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 30000);
        try {
          const res = await fetch(url, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ v: 1, ...body, idToken }),
            redirect: 'follow', credentials: 'omit', signal: ctrl.signal,
          });
          const d = res.ok ? await res.json() : null;
          return d && typeof d === 'object' ? d : { ok: false, error: 'failed' };
        } finally {
          clearTimeout(timer);
        }
      } catch (e) {
        console.info('Classroom: flag not sent', e);
        return { ok: false, error: 'failed' };
      }
    },

    /**
     * Read this page's assignment now and every `ms` (default 30 s) while the page is open, and
     * hand it to cb({ description }). Teachers change the description from the hub (Station
     * Zero's docking time, Y9 Python L7). Does nothing without a Classroom link or sign-in, and
     * never throws: a failed read is skipped until the next one. Returns a stop function.
     * @param {(courseWork: {description?: string}) => void} cb
     * @param {number} [ms]
     */
    watchCourseWork(cb, ms = 30000) {
      let stopped = false, timer = 0, busy = false;
      if (!isClassroomContext) return () => {};
      const tick = async () => {
        if (stopped || busy) return;
        busy = true;
        clearTimeout(timer);
        try {
          if (accessToken && courseWorkId && !document.hidden) {
            const res = await fetch(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${courseWorkId}?fields=description`,
              { headers: { Authorization: `Bearer ${accessToken}` } });
            if (res.ok && !stopped) cb(await res.json());
          }
        } catch (e) {
          console.info('Classroom: could not read the assignment', e);
        }
        busy = false;
        if (!stopped) timer = setTimeout(tick, courseWorkId ? ms : 2000);   // quicker until sign-in has found the assignment
      };
      tick();
      const onShow = () => { if (!document.hidden) tick(); };
      document.addEventListener('visibilitychange', onShow);
      return () => { stopped = true; clearTimeout(timer); document.removeEventListener('visibilitychange', onShow); };
    },

    /**
     * Think Town's ghosts: read the class's ghost file (made and written by the teacher's Live
     * view, hub-ghosts.js) now and every `ms` (default 20 s) while the page is visible, and hand
     * its appProperties to cb(props). cb(null) means no ghosts: no file, the teacher's Live view is
     * on another assignment or closed, or the snapshot is over 2 minutes old. Uses the Drive
     * permissions students already grant. Never throws. Returns a stop function.
     *
     * The file is found from the ID the hub puts in the assignment's description (a file shared
     * with a group can be missing from its members' searches), else by a Drive search.
     * cb's second argument says how this check went, for the Live view's ghost check:
     * 'none' (no file found), or how the file was found ('id' or 'search') and what it held:
     * '.ok', '.empty' (Live view closed), '.other' (another assignment), '.old' (over 2 minutes),
     * or '.e<HTTP status>' when it could not be read, e.g. 'id.e403'.
     * @param {(props: object|null, why: string) => void} cb
     * @param {number} [ms]
     */
    watchGhosts(cb, ms = 20000) {
      let stopped = false, timer = 0, busy = false, fileId = '', how = '';
      if (!isClassroomContext) return () => {};
      const DRIVE = 'https://www.googleapis.com/drive/v3/files';
      // Same pattern as hub-ghosts.js's GHOST_LINE_RE: change both together.
      const GHOST_LINE_RE = /👻 Think Town ghosts file: ([\w-]{10,})/;
      const get = async url => {
        const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
        return { status: res.status, body: res.ok ? await res.json() : null };
      };
      const tick = async () => {
        if (stopped || busy) return;
        busy = true;
        clearTimeout(timer);
        try {
          if (accessToken && courseId && courseWorkId && !document.hidden) {
            if (!fileId) {
              const cw = await get(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${courseWorkId}?fields=description`);
              fileId = GHOST_LINE_RE.exec(cw.body?.description || '')?.[1] || '';
              how = 'id';
            }
            if (!fileId) {
              const q = `appProperties has { key='ogaGhost' and value='${String(courseId).replace(/['\\]/g, '')}' } and trashed = false`;
              const found = await get(`${DRIVE}?fields=files(id)&pageSize=1&q=${encodeURIComponent(q)}`);
              fileId = found.body?.files?.[0]?.id || '';
              how = 'search';
            }
            let p = null, why = 'none';
            if (fileId) {
              const file = await get(`${DRIVE}/${fileId}?fields=appProperties`);
              if (!file.body) {
                why = `${how}.e${file.status}`;
                if (file.status === 403 || file.status === 404) fileId = '';   // look again next time
              } else {
                p = file.body.appProperties || null;
                why = `${how}.${!p?.ogaGT ? 'empty' : p.ogaGW !== courseWorkId ? 'other' : Math.abs(Date.now() - Number(p.ogaGT)) >= 120000 ? 'old' : 'ok'}`;
              }
            }
            if (!stopped) cb(why.endsWith('.ok') ? p : null, why);
          }
        } catch (e) {
          console.info('Classroom: could not read the ghosts', e);
        }
        busy = false;
        if (!stopped) timer = setTimeout(tick, courseWorkId ? ms : 2000);   // quicker until sign-in has found the assignment
      };
      tick();
      const onShow = () => { if (!document.hidden) tick(); };
      document.addEventListener('visibilitychange', onShow);
      return () => { stopped = true; clearTimeout(timer); document.removeEventListener('visibilitychange', onShow); };
    },

    /**
     * Save a small per-activity results JSON to the student's Drive so a
     * follow-up activity can read which questions were missed even when
     * localStorage is unavailable (different device / cleared browser).
     * Debounced separately from Classroom sync.
     *
     * @param {object} resultsObj  Plain JSON-serialisable object to store.
     * @param {string} activityName  Used to derive the Drive filename.
     */
    async submitResults(resultsObj, activityName) {
      if (!accessToken) return;
      if (isAssessment() && !(await checkAuthHealth('Google sign-in could not be verified while saving. Assessment paused until you sign in again.'))) return;
      scheduleResultsUpload(activityName, resultsObj);
    },

    /**
     * Read back a previously-saved results JSON for a named activity.
     * Polls for up to 30 s while sign-in completes; resolves to null when
     * not authenticated, the file is missing, or read fails.
     *
     * @param {string} activityName  Same name passed to submitResults.
     * @returns {Promise<object|null>}
     */
    async fetchResults(activityName) {
      if (!isClassroomContext) return null;
      // Wait for OAuth to settle (silent or button sign-in)
      for (let i = 0; i < 60; i++) {
        if (accessToken) break;
        await new Promise(r => setTimeout(r, 500));
      }
      if (!accessToken) return null;
      return fetchResultsFromDrive(activityName);
    },

    /**
     * Read the student's own work evidence for another activity as plain text (the newest one, whichever computer it was
     * made on), so a later page can pick up an answer. Never throws: null when signed out, missing or unreadable.
     *
     * @param {string} activityName  Same name that activity passed to submitGrade.
     * @returns {Promise<string|null>}
     */
    async readEvidence(activityName) {
      if (!accessToken) return null;
      try {
        const headers = { Authorization: `Bearer ${accessToken}` }, api = 'https://www.googleapis.com/drive/v3/files';
        const q = `name='${safeActivityName(activityName)} — Work Evidence' and mimeType='application/vnd.google-apps.document' and 'me' in owners and trashed=false`;
        const found = await fetch(`${api}?` + new URLSearchParams({ q, fields: 'files(id)', orderBy: 'modifiedTime desc', pageSize: 1 }), { headers });
        const id = found.ok && (await found.json()).files?.[0]?.id;
        if (!id) return null;
        const res = await fetch(`${api}/${encodeURIComponent(id)}/export?mimeType=text/plain`, { headers });
        return res.ok ? await res.text() : null;
      } catch (_) { return null; }
    }
  };

  // ── Bootstrap ─────────────────────────────────────────────────────────────────

  function bootstrap() {
    if (!isClassroomContext) return;
    injectBanner();

    // Start 10-minute reminder timer. If 10 minutes pass and the user
    // hasn't signed in, flash the top banner red and show a modal.
    setTimeout(() => {
      if (!accessToken) {
        const banner = document.getElementById('classroom-banner');
        if (banner) banner.classList.add('flashing');
        const modal = document.getElementById('cr-reminder-modal-backdrop');
        if (modal) modal.classList.add('open');
      }
    }, 10 * 60 * 1000);

    // Pick up token from redirect, or restore a persisted one (refresh / different activity).
    authLog('Page opened' + (isAssessment() ? ' (assessment)' : ''));
    const hasToken = checkPendingOAuthToken() || checkStoredToken();
    if (!hasToken) checkInteractiveAuthError();

    if (!hasToken) {
      // No token available. Check if a previous silent-auth attempt already failed
      // (set by oauth-callback.html when prompt=none returns an error).
      let silentFailed = false;
      try { silentFailed = !!sessionStorage.getItem('oga_silent_failed'); } catch (_) {}

      if (isAssessment()) {
        if (silentFailed) {
          authLog('Silent sign-in failed — showing assessment sign-in box');
          document.getElementById('cr-auth-blocking-modal-backdrop').classList.add('open');
          try { sessionStorage.removeItem('oga_silent_failed'); } catch (_) {}
        } else {
          signInViaRedirect({ prompt: 'none', auto: true });
        }
      } else {
        if (silentFailed) {
          // Silent auth failed — clear flag and leave the sign-in button visible.
          authLog('Silent sign-in failed — waiting for student to click Sign in');
          try { sessionStorage.removeItem('oga_silent_failed'); } catch (_) {}
        } else {
          // Try silent sign-in using the browser's existing Google session.
          // Works automatically if the student is already signed into Chrome and has
          // previously granted the required scopes (common in a managed school environment).
          // If it fails, oauth-callback.html sets oga_silent_failed and bounces back here.
          signInViaRedirect({ prompt: 'none', auto: true });
        }
      }
    }
  }

  function _wrapActivityUICelebration() {
    if (!window.ActivityUI || window.ActivityUI._celebrationWrapped) return;
    const orig = window.ActivityUI.launchCelebration;
    window.ActivityUI.launchCelebration = function (options) {
      if (options === undefined) options = {};
      if (options.percent === undefined && _lastGradePercent !== null) {
        options = Object.assign({}, options, { percent: _lastGradePercent });
      }
      return orig.call(window.ActivityUI, options);
    };
    window.ActivityUI._celebrationWrapped = true;
  }

  function _init() {
    _wrapActivityUICelebration();
    bootstrap();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _init);
  } else {
    _init();
  }

}());
