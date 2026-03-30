#!/usr/bin/env node
/**
 * closeout-with-comment.mjs
 *
 * Example: Add an audit trail comment to an issue and mark it done in one step.
 *
 * Use this pattern when closing issues that triggered real-world work —
 * the comment provides an audit trail of what was done before status changes.
 *
 * Usage:
 *   PAPERCLIP_CWD=/path/to/workspace node examples/closeout-with-comment.mjs
 *
 * Edit ISSUE_UUID and COMMENT_BODY below before running.
 */

import { execSync } from 'node:child_process';

// ─── Configuration ────────────────────────────────────────────────────────────
const CWD = process.env.PAPERCLIP_CWD;
if (!CWD) {
  console.error('❌ PAPERCLIP_CWD is not set. Export it and retry.');
  process.exit(1);
}

const ISSUE_UUID  = '<ISSUE_UUID>';

if (ISSUE_UUID.startsWith('<')) {
  console.error('❌ Edit ISSUE_UUID before running.');
  process.exit(1);
}

// Write a meaningful audit comment. Describe:
// - What action was taken
// - The outcome
// - Any follow-up items or notes
const COMMENT_BODY = `Completed: [Describe what was done here].

Outcome: [Result, verified state, links to PRs/deploys if applicable].

Follow-up: [Any remaining items, or "None — issue fully resolved"].`;

// ─── Execution ────────────────────────────────────────────────────────────────

console.log(`Closing issue ${ISSUE_UUID} with audit comment…`);
try {
  const result = execSync(
    `npx paperclipai issue update ${ISSUE_UUID} \
      --status done \
      --comment ${JSON.stringify(COMMENT_BODY)} \
      --json`,
    { cwd: CWD, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  const parsed = JSON.parse(result);
  console.log(`✅ ${parsed.identifier ?? ISSUE_UUID} → done`);
  if (parsed.comment?.id) {
    console.log(`✅ Audit comment saved (id: ${parsed.comment.id})`);
  }
} catch (err) {
  console.error('❌ Failed to close issue:', err.message);
  process.exit(1);
}

console.log('\nCloseout complete.');
