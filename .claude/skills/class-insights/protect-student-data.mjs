#!/usr/bin/env node
// PreToolUse hook: keeps students' personal data away from Claude.
// Class analysis goes through /class-insights (run.mjs anonymises on this computer first).
// Denies: Classroom student pages in Chrome, Drive searches/reads of work evidence,
// and any look at ~/.oga-insights/keys (the code → name key, for the teacher only).
// Reads the hook JSON on stdin; prints a deny decision, or nothing to let the call go ahead.
// Set up in .claude/settings.local.json (gitignored, so add it again on another computer):
//   "hooks": { "PreToolUse": [{
//     "matcher": "Read|Grep|Glob|Bash|PowerShell|mcp__claude-in-chrome__.*|mcp__claude_ai_Google_Drive__.*|mcp__claude_ai_Google_Docs__.*",
//     "hooks": [{ "type": "command", "timeout": 10, "onFailure": "block",
//       "command": "node \"$CLAUDE_PROJECT_DIR/.claude/skills/class-insights/protect-student-data.mjs\"" }] }] }

const KEYS = /\.oga-insights[\\/]+keys/i;
const CLASSROOM_STUDENT = /classroom\.google\.com\/.*(\/submissions|\/people|\/sp\/|\/r\/|\/g\/tg\/|\/gb\b|\/grades)/i;
const EVIDENCE = /work\s*evidence/i;
const STUDENT_EMAIL = /@(?:[a-z0-9-]+\.)*outwood\.com/i;

export function check(input) {
  const tool = String(input?.tool_name || '');
  const args = input?.tool_input || {};
  const text = JSON.stringify(args);

  if (KEYS.test(text)) {
    return 'The class-insights key file (~/.oga-insights/keys) links codes to student names. Only the teacher opens it.';
  }
  // Searches and wildcards over the whole folder would reach the keys too.
  if (/oga-insights/i.test(text)) {
    const cmd = String(args.command || '');
    if (tool === 'Grep' || tool === 'Glob' ||
        ((tool === 'Bash' || tool === 'PowerShell') && /(\bgrep\b.*-\w*r|\bfind\b|\brg\b|\bls\b.*-\w*R|-Recurse|Select-String|\*|\bcp\b|\bcopy\b|\bzip\b|\btar\b)/i.test(cmd))) {
      return 'Searching or copying the whole ~/.oga-insights folder would reach the name keys. Read one summary .md by its full path instead.';
    }
  }
  if (/claude-in-chrome/.test(tool)) {
    if (CLASSROOM_STUDENT.test(text)) {
      return 'Classroom student lists, submissions and grades hold personal data. Use /class-insights <assignment link>, which anonymises them first.';
    }
    if (/javascript_tool|get_page_text|read_page|find/.test(tool) && /classroom\.google\.com/i.test(text)) {
      return 'Reading Classroom pages can expose student names. Use /class-insights <assignment link> instead.';
    }
  }
  if (/Google_Drive|Google_Docs/.test(tool)) {
    if (EVIDENCE.test(text) || (/search_files|list_recent/.test(tool) && STUDENT_EMAIL.test(text))) {
      return 'Work evidence files are named after students. Use /class-insights <assignment link>, which anonymises them first.';
    }
  }
  return null;
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  let input = {};
  try { input = JSON.parse(raw || '{}'); } catch { return; }
  const reason = check(input);
  if (!reason) return;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }));
}

if (process.argv[1]?.endsWith('protect-student-data.mjs')) {
  main();
}
