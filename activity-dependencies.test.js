import { describe, expect, test } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Demo/ and Animations/ are teacher demos, not graded activities, so they aren't checked.
const ACTIVITY_ROOTS = ['Y7', 'Y8', 'Y9', 'Y10', 'Y11', 'Y13', 'RS', 'Seasonal'];
const EXEMPTION_PATTERN = /^\s*(?:shared-dependencies|sharedDependencies)\s*:\s*exempt\b/i;
const REASON_PATTERN = /^\s*(?:shared-dependencies-reason|sharedDependenciesReason)\s*:\s*\S+/i;
// Redirect stubs left at a moved activity's old path (see CLAUDE.md "Moving an Activity")
// only forward the browser on, so they load no shared scripts. The manifest build skips them too.
const REDIRECT_PATTERN = /<!--\s*REDIRECT\b/;

function findHtmlFiles(dir) {
  if (!existsSync(dir)) return [];

  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const filePath = path.join(dir, entry.name);
    if (entry.isDirectory()) return findHtmlFiles(filePath);
    return entry.isFile() && entry.name.toLowerCase().endsWith('.html') ? [filePath] : [];
  });
}

function hasScript(html, scriptName) {
  const pattern = new RegExp(`<script\\b[^>]*\\bsrc=["'][^"']*${scriptName}["'][^>]*>`, 'i');
  return pattern.test(html);
}

function dependencyExemption(html) {
  const topMatter = html.split(/\r?\n/).slice(0, 20);
  const hasExemption = topMatter.some(line => EXEMPTION_PATTERN.test(line));
  if (!hasExemption) return { exempt: false, valid: true };

  return {
    exempt: true,
    valid: topMatter.some(line => REASON_PATTERN.test(line))
  };
}

describe('activity shared dependencies', () => {
  test('every non-exempt activity HTML loads ActivityUI and Classroom', () => {
    const htmlFiles = ACTIVITY_ROOTS.flatMap(findHtmlFiles);
    const missing = [];
    const invalidExemptions = [];

    for (const file of htmlFiles) {
      const html = readFileSync(file, 'utf8');
      if (REDIRECT_PATTERN.test(html)) continue;
      const exemption = dependencyExemption(html);
      if (exemption.exempt) {
        if (!exemption.valid) {
          invalidExemptions.push(`${file}: add shared-dependencies-reason metadata`);
        }
        continue;
      }

      const missingScripts = [];

      if (!hasScript(html, 'activity-ui\\.js')) missingScripts.push('activity-ui.js');
      if (!hasScript(html, 'classroom\\.js')) missingScripts.push('classroom.js');

      if (missingScripts.length) {
        missing.push(`${file}: ${missingScripts.join(', ')}`);
      }
    }

    expect(invalidExemptions, invalidExemptions.join('\n')).toEqual([]);
    expect(missing, missing.join('\n')).toEqual([]);
  });

  // Fonts, scripts and styles are served from this repo (fonts/ for self-hosted fonts), never a CDN:
  // school networks block or slow some hosts, and CLAUDE.md allows only local files.
  test('activities load no scripts, styles or fonts from other sites', () => {
    const EXTERNAL = /(<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=|@import\s+url\(|url\()\s*["']?(https?:)?\/\/[^"')\s>]+/gi;
    const external = ACTIVITY_ROOTS.flatMap(findHtmlFiles).flatMap(file =>
      [...readFileSync(file, 'utf8').matchAll(EXTERNAL)].map(m => `${file}: ${m[0]}`));
    expect(external, external.join('\n')).toEqual([]);
  });

  // The one outside resource allowed: school-only Google Drive video (CLAUDE.md "Key Conventions").
  // Each embed needs an "Open in Drive" link to the same file in case the embed is blocked.
  test('iframes only embed Google Drive video, each with an Open in Drive link', () => {
    const DRIVE_EMBED = /^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)\/preview(?:\?t=\d+(?:\.\d+)?)?$/;
    const problems = ACTIVITY_ROOTS.flatMap(findHtmlFiles).flatMap(file => {
      const html = readFileSync(file, 'utf8');
      return [...html.matchAll(/<iframe\b[^>]*\bsrc=["']([^"']*)["']/gi)].flatMap(([, src]) => {
        const id = src.match(DRIVE_EMBED)?.[1];
        if (!id) return [`${file}: iframe must be a Drive /preview embed: ${src}`];
        return html.includes(`https://drive.google.com/file/d/${id}/view`)
          ? [] : [`${file}: no Open in Drive (/view) link for ${id}`];
      });
    });
    expect(problems, problems.join('\n')).toEqual([]);
  });

  test('every fonts/*.css link points at a font stylesheet that exists', () => {
    const broken = ACTIVITY_ROOTS.flatMap(findHtmlFiles).flatMap(file =>
      [...readFileSync(file, 'utf8').matchAll(/href=["']([^"']*fonts\/[^"']+\.css)["']/g)]
        .filter(m => !existsSync(path.resolve(path.dirname(file), m[1])))
        .map(m => `${file}: ${m[1]}`));
    expect(broken, broken.join('\n')).toEqual([]);
  });
});
