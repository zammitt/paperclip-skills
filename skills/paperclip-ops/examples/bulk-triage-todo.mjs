#!/usr/bin/env node
/**
 * bulk-triage-todo.mjs
 *
 * Example: Fetch all backlog issues for a company and move them to todo.
 * Optionally filter by: unassigned only, specific agent, or a list of UUIDs.
 *
 * Usage:
 *   PAPERCLIP_CWD=/path/to/workspace node examples/bulk-triage-todo.mjs
 *
 * Edit COMPANY_ID below. Optionally set ONLY_UNASSIGNED or ISSUE_IDS.
 */

import { execSync } from 'node:child_process';

// ─── Configuration ────────────────────────────────────────────────────────────
const CWD = process.env.PAPERCLIP_CWD;
if (!CWD) {
  console.error('❌ PAPERCLIP_CWD is not set. Export it and retry.');
  process.exit(1);
}

const COMPANY_ID = '<COMPANY_UUID>';

if (COMPANY_ID.startsWith('<')) {
  console.error('❌ Edit COMPANY_ID before running.');
  process.exit(1);
}

// Set to true to only triage unassigned backlog issues.
// Set to false to triage all backlog issues regardless of assignment.
const ONLY_UNASSIGNED = false;

// If you already have the UUIDs you want to triage, list them here.
// Leave empty ([]) to auto-fetch from the company's backlog.
const ISSUE_IDS = [
  // '<UUID_1>',
  // '<UUID_2>',
];

// ─── Fetch backlog issues (if not manually specified) ─────────────────────────
let targetIds = ISSUE_IDS;

if (targetIds.length === 0) {
  console.log(`Fetching backlog issues for company ${COMPANY_ID}…`);

  const listOutput = execSync(
    `npx paperclipai issue list -C ${COMPANY_ID} --json`,
    { cwd: CWD, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
  );

  const issues = JSON.parse(listOutput);
  const backlog = issues.filter(i => {
    if (i.status !== 'backlog') return false;
    if (ONLY_UNASSIGNED && (i.assigneeAgentId || i.assigneeUserId)) return false;
    // Skip board-owned issues — they require human action
    if (i.assigneeUserId === 'local-board') return false;
    return true;
  });

  console.log(`Found ${backlog.length} backlog issues to triage.`);
  targetIds = backlog.map(i => i.id);
}

if (targetIds.length === 0) {
  console.log('No issues to triage. Exiting.');
  process.exit(0);
}

// ─── Move to todo ─────────────────────────────────────────────────────────────
console.log(`Moving ${targetIds.length} issues → todo`);
console.log('─'.repeat(60));

let successCount = 0;
let errorCount = 0;

for (const id of targetIds) {
  try {
    const result = execSync(
      `npx paperclipai issue update ${id} --status todo --json`,
      { cwd: CWD, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
    );
    const parsed = JSON.parse(result);
    console.log(`✅ ${parsed.identifier ?? id} → todo`);
    successCount++;
  } catch (err) {
    console.error(`❌ Failed on ${id}: ${err.message}`);
    errorCount++;
  }
}

console.log('─'.repeat(60));
console.log(`Done. ✅ ${successCount} moved to todo, ❌ ${errorCount} failed.`);
