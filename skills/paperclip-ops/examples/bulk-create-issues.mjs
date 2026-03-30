#!/usr/bin/env node
/**
 * bulk-create-issues.mjs
 *
 * Example: Create multiple Paperclip issues at once, assign them to an agent,
 * and immediately queue them as todo.
 *
 * Usage:
 *   PAPERCLIP_CWD=/path/to/workspace node examples/bulk-create-issues.mjs
 *
 * Edit the COMPANY_ID, DEFAULT_AGENT_ID, and issues array below before running.
 * For per-issue agent assignment, add an `agentId` field to each issue object.
 */

import { execSync } from 'node:child_process';

// ─── Configuration ────────────────────────────────────────────────────────────
const CWD = process.env.PAPERCLIP_CWD;
if (!CWD) {
  console.error('❌ PAPERCLIP_CWD is not set. Export it and retry.');
  process.exit(1);
}

const COMPANY_ID = '<COMPANY_UUID>';
const DEFAULT_AGENT_ID = '<AGENT_UUID>'; // Used when no per-issue agentId is set

if (COMPANY_ID.startsWith('<') || DEFAULT_AGENT_ID.startsWith('<')) {
  console.error('❌ Edit COMPANY_ID and DEFAULT_AGENT_ID before running.');
  process.exit(1);
}

// ─── Issues to create ─────────────────────────────────────────────────────────
// Priority values: critical | high | medium | low
const issues = [
  {
    title: 'BUG: Navigation menu does not close on mobile after tapping a link',
    priority: 'high',
    desc: 'On mobile (390px), tapping a nav link navigates correctly but the menu stays open. Expected: menu closes after navigation.',
    // agentId: '<OVERRIDE_AGENT_UUID>', // optional per-issue override
  },
  {
    title: 'UX: Hero image overlaps headline text on tablet viewport (768px)',
    priority: 'medium',
    desc: 'At 768px width, the hero image z-index causes the headline text to be obscured. Affects homepage and all category pages.',
  },
  {
    title: 'BUG: Search returns 500 error when query contains apostrophe',
    priority: 'high',
    desc: "Searching for terms with apostrophes (e.g. \"best women's shoes\") returns a 500 error. Likely an unescaped SQL or API parameter.",
  },
];

// ─── Execution ────────────────────────────────────────────────────────────────
console.log(`Creating ${issues.length} issues in company ${COMPANY_ID}`);
console.log('─'.repeat(60));

let successCount = 0;
let errorCount = 0;
const created = [];

for (const issue of issues) {
  const agentId = issue.agentId ?? DEFAULT_AGENT_ID;

  try {
    const result = execSync(
      `npx paperclipai issue create \
        --company-id ${COMPANY_ID} \
        --title ${JSON.stringify(issue.title)} \
        --priority ${issue.priority} \
        --assignee-agent-id ${agentId} \
        --description ${JSON.stringify(issue.desc)} \
        --status todo \
        --json`,
      { cwd: CWD, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
    );

    const parsed = JSON.parse(result);
    const id = parsed.identifier ?? parsed.id;
    console.log(`✅ ${id} [${issue.priority}] — ${issue.title.slice(0, 60)}`);
    created.push({ id, title: issue.title });
    successCount++;
  } catch (err) {
    console.error(`❌ Failed: "${issue.title.slice(0, 50)}…"`);
    console.error(`   ${err.message}`);
    errorCount++;
  }
}

console.log('─'.repeat(60));
console.log(`Done. ✅ ${successCount} created, ❌ ${errorCount} failed.`);

if (created.length > 0) {
  console.log('\nCreated issues:');
  for (const c of created) {
    console.log(`  ${c.id} — ${c.title.slice(0, 70)}`);
  }
}
