import { describe, it, expect } from 'vitest';
import { check } from '../../.claude/skills/class-insights/protect-student-data.mjs';

const call = (tool_name, tool_input) => check({ tool_name, tool_input });

describe('protect-student-data hook', () => {
  it('blocks the key folder in every tool', () => {
    expect(call('Read', { file_path: 'C:\\Users\\t\\.oga-insights\\keys\\a.html' })).toMatch(/key/);
    expect(call('Bash', { command: 'cat ~/.oga-insights/keys/a.html' })).toMatch(/key/);
    expect(call('Glob', { pattern: '**/*', path: 'C:/Users/t/.oga-insights' })).toMatch(/keys/);
    expect(call('Bash', { command: 'grep -r Tilly ~/.oga-insights' })).toMatch(/keys/);
  });

  it('lets a summary be read and the export run', () => {
    expect(call('Read', { file_path: 'C:/Users/t/.oga-insights/2026-12-17_Pattern_5895.md' })).toBeNull();
    expect(call('Bash', { command: 'node _teacher/class-insights/run.mjs "https://classroom.google.com/c/ODc4/a/MTYy/submissions/by-status/all"' })).toBeNull();
  });

  it('blocks Classroom student pages in Chrome', () => {
    expect(call('mcp__claude-in-chrome__navigate', { url: 'https://classroom.google.com/c/ODc4/a/MTYy/submissions/by-status/all' })).toMatch(/class-insights/);
    expect(call('mcp__claude-in-chrome__navigate', { url: 'https://classroom.google.com/r/ODc4/people' })).toMatch(/class-insights/);
    expect(call('mcp__claude-in-chrome__get_page_text', { tabId: 1, url: 'https://classroom.google.com/c/ODc4' })).toMatch(/class-insights/);
    expect(call('mcp__claude-in-chrome__navigate', { url: 'http://localhost:3000/index.html' })).toBeNull();
  });

  it('blocks Drive searches for work evidence or student emails', () => {
    expect(call('mcp__claude_ai_Google_Drive__search_files', { query: "name contains 'Work Evidence'" })).toMatch(/evidence/i);
    expect(call('mcp__claude_ai_Google_Drive__search_files', { query: "'someone@grange.outwood.com' in owners" })).toMatch(/evidence/i);
    expect(call('mcp__claude_ai_Google_Drive__search_files', { query: "name contains 'Lesson 3'" })).toBeNull();
  });
});
