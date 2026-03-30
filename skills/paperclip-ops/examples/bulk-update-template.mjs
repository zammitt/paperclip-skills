#!/usr/bin/env node
/**
 * bulk-update-template.mjs
 *
 * Copy-and-customize template for bulk-updating Paperclip issue status or fields.
 * This is a starting point — copy it, edit the config, and run it.
 *
 * For ready-to-run examples, see examples/*.mjs instead.
 *
 * Usage:
 *   cp examples/bulk-update-template.mjs my-update.mjs
 *   # Edit COMPANY_ID, STATUS, ISSUE_IDS
 *   PAPERCLIP_CWD=/path/to/workspace node my-update.mjs
 */

import { execSync } from 'node:child_process';

// ─── Configuration ────────────────────────────────────────────────────────────
const CWD = process.env.PAPERCLIP_CWD;
if (!CWD) {
  console.error('❌ PAPERCLIP_CWD environment variable is not set.');
  console.error('   Set it to your Paperclip workspace directory and retry.');
  process.exit(1);
}

const COMPANY_ID = '<COMPANY_UUID>'; // Replace with your company UUID
const STATUS = 'todo';               // Target status: todo | backlog | in_progress | done | cancelled

if (COMPANY_ID.startsWith('<')) {
  console.error('❌ Edit COMPANY_ID before running.');
  process.exit(1);
}

// List of issue UUIDs to update.
// Tip: get these from:
//   npx paperclipai issue list -C <COMPANY_ID> --json | python3 -c "
//   import sys,json; [print(i['id']) for i in json.load(sys.stdin) if i['status']=='backlog']"
const ISSUE_IDS = [
  '<ISSUE_UUID_1>',
  '<ISSUE_UUID_2>',
  // Add more...
];

// ─── Optional: extra fields to update on each issue ──────────────────────────
// Add --assignee-agent-id <ID>, --priority <level>, etc. as needed.
const EXTRA_FLAGS = '';

// ─── Execution ────────────────────────────────────────────────────────────────
console.log(`Updating ${ISSUE_IDS.length} issues → status: ${STATUS}`);
console.log(`Company: ${COMPANY_ID}`);
console.log('─'.repeat(60));

let successCount = 0;
let errorCount = 0;

for (const id of ISSUE_IDS) {
  try {
    const result = execSync(
      `npx paperclipai issue update ${id} --status ${STATUS} ${EXTRA_FLAGS} --json`,
      { cwd: CWD, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
    );
    const parsed = JSON.parse(result);
    console.log(`✅ ${parsed.identifier ?? id} → ${STATUS}`);
    successCount++;
  } catch (err) {
    console.error(`❌ Failed on ${id}:`, err.message);
    errorCount++;
  }
}

console.log('─'.repeat(60));
console.log(`Done. ✅ ${successCount} updated, ❌ ${errorCount} failed.`);
