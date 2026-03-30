---
name: paperclip-ops
description: Manage Paperclip AI companies — create and update issues, assign agents, bulk-triage backlogs, check company status, and run operational reviews. Use when the user asks to create Paperclip issues, assign work to agents, update issue statuses, triage open issues, or check company status. For approvals, costs, company setup/import/export, or routines, use the corresponding paperclip-* skill instead.
---

# Paperclip Ops

Manage Paperclip companies through chat, heartbeat, and routine issue operations using the `paperclipai` CLI.

## Setup

**Workspace path:** The `paperclipai` CLI uses its configured context profile and typically works from any directory. The `PAPERCLIP_CWD` env var is only needed for example `.mjs` scripts that use `execSync({ cwd })` — set it if you run those scripts directly.

**Company registry:** See `references/companies.md` (copy from `references/companies.template.md` if needed). This is the single source of truth — never rely on stale chat memory for IDs.

## Required Capabilities

This skill needs three capabilities from the host platform. The tool names vary — use whatever your platform provides.

| Capability | What it does | Example tool names |
|------------|--------------|--------------------|
| **Shell execution** | Run `paperclipai` CLI commands and Node scripts | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry, issue JSON output, runbooks | `Read`, `read`, `read_file`, `cat` |
| **File writing** | Generate bulk-operation `.mjs` scripts on the fly | `Write`, `write`, `write_file`, `create_file` |

## Critical Rules

1. **Execute, don't acknowledge.** When the user asks for a Paperclip action, do it in the same turn. Report results after execution.

2. **New issues default to backlog.** Always pass `--status todo` at creation time, or immediately run `issue update <id> --status todo` after. Backlog issues get ignored.

3. **One assignee per issue.** `assigneeAgentId` and `assigneeUserId` are mutually exclusive. A 422 means the other field is already set — clear the conflicting assignment via the Paperclip dashboard or API before retrying (the CLI does not expose a flag for clearing `assigneeUserId`).

4. **Board-owned issues are hands-off.** Issues with `assigneeUserId: local-board` belong to the human board. Don't reassign via CLI.

5. **Use Node scripts for 5+ issues.** Shell escaping breaks on multi-line descriptions. Write a `.mjs` script to disk and run it with Node.

6. **Permissions gotcha.** `tasks:assign` lives on the **member record**, not the agent. If assignment fails: `PATCH /api/companies/{companyId}/members/{memberId}/permissions` with `{ "grants": [{ "permissionKey": "tasks:assign" }] }`. The `memberId` is **not** the agent's `id` — list members via `GET /api/companies/{companyId}/members` and find the entry where `principalId` matches the agent's `id`. Use that member's `id` field.

7. **Audit trail on close.** When closing an issue that triggered real work, leave a comment describing what was done before patching to `done`.

8. **Verify names before acting.** Company names drift. Always check `references/companies.md` or fresh CLI output before executing.

## Core Commands

All commands run via your platform's shell execution tool:

```bash
npx paperclipai <subcommand>
```

**Create + queue an issue:**
```bash
npx paperclipai issue create --company-id <ID> --title "BUG: ..." \
  --priority high --assignee-agent-id <AGENT_ID> --description "..." \
  --status todo --json
```

**List open issues:**
```bash
npx paperclipai issue list -C <ID> --json
npx paperclipai issue list -C <ID> --status todo --json
npx paperclipai issue list -C <ID> --match "search text" --json
```

`--match` searches across identifier, title, and description. Combine with `--status` to narrow results.

**Update issue status/assignment:**
```bash
npx paperclipai issue update <UUID> --status todo --json
npx paperclipai issue update <UUID> --assignee-agent-id <AGENT_ID> --json
```

> **Note:** Setting `--status in_progress` requires an assignee. If the issue is unassigned, either pass `--assignee-agent-id` in the same command or use `issue checkout` which assigns and transitions atomically.

**Close with audit comment:**
```bash
npx paperclipai issue update <UUID> --status done --comment "Completed: ..." --json
```

**Checkout an issue** (assign + transition to in_progress atomically):
```bash
npx paperclipai issue checkout <UUID> --agent-id <AGENT_ID> --json
```
Only works if the issue is in `todo`, `backlog`, or `blocked` (override with `--expected-statuses`).

**Release an issue** (clear assignee + return to todo):
```bash
npx paperclipai issue release <UUID> --json
```
Only the current assignee can release (agent-authenticated). Board-level auth can release any issue regardless of assignee.

**Comment on an issue** (without changing status):
```bash
npx paperclipai issue comment <UUID> --body "..." --json
```
Use `--reopen` to reopen a done/cancelled issue when commenting.

> **Flag confusion:** `issue comment` uses `--body`, while `issue update` uses `--comment` for inline comments. Don't mix them up.

## Bulk Operations

For 5+ issues, write a script to disk, then run it with Node. See `examples/bulk-update-template.mjs` for the pattern, or `examples/` for other runnable templates.

Key pattern:
```javascript
import { execSync } from 'node:child_process';
const CWD = process.env.PAPERCLIP_CWD;
// Loop over issues, execSync each CLI call, report results
```

> **Security:** When generating scripts, always wrap user-supplied content (titles, descriptions, comment bodies) with `JSON.stringify()` to prevent shell injection. Never interpolate raw strings into CLI commands.

## Bulk Issue Intake

When filing a batch of findings (from user feedback, QA notes, or any source):

1. Group findings: 🐛 Bugs, ⚠️ UX Issues, 💡 Suggestions
2. Set priority per item
3. Look up assignees by role from `references/companies.md`
4. Confirm with user before mass-filing (unless blanket approval given)
5. Generate a bulk-create script, write it to disk, and run it with Node
6. Report created issue identifiers

## Company Status Summary

When asked "what's the status of [company]?":

**Fast summary** — use `dashboard get` for a compact overview without parsing issues:
```bash
npx paperclipai dashboard get -C <ID> --json
```
Returns: agent counts, task counts, costs, and pending approvals in a single call.

**Detailed breakdown** — use `issue list` when you need per-issue analysis:
```bash
npx paperclipai issue list -C <ID> --json
```
Parse counts and output:

```
## [Company] — Status ([date])
Open: X total (todo: N, backlog: N, in_progress: N)
Board-owned: N | Unassigned: N | Stale (>7d): N
Flags: [anomalies, blockers, stale items]
```

> **Tip:** For companies with 1,000+ issues, `issue list` returns all records in a single call. Filter by status (`--status backlog,todo`) to reduce payload size.

## Activity Log

View the activity log for a company or specific entity:

```bash
npx paperclipai activity list -C <ID> --json
npx paperclipai activity list -C <ID> --agent-id <AGENT_ID> --json
npx paperclipai activity list -C <ID> --entity-type issue --entity-id <UUID> --json
```

Useful during operational reviews and for tracking what agents have been doing.

## Heartbeat / Periodic Checks

If your platform supports periodic or scheduled checks, this skill can run a status sweep across active companies. The steps per company:

1. Pull issue list via CLI
2. Generate compact status summary
3. Flag: stale todo (>7d), unassigned issues, backlog buildup, board-owned items
4. Suggest or execute triage if pre-authorized
5. Report per-company summary

## References

- `references/companies.md` — your company IDs and agent rosters (gitignored, you maintain)
- `references/companies.template.md` — starter template
- `references/troubleshooting.md` — error/fix pairs and API quirks discovered through real usage
- `runbooks/` — step-by-step guides for triage and operational review
- `examples/` — copy-and-edit Node.js scripts (bulk updates, triage, closeout)

## Related Skills

- `paperclip-agents` — agent lifecycle, config, runtime, org chart
- `paperclip-approvals` — approval workflows (approve, reject, request revision)
- `paperclip-costs` — cost analysis and budget management
- `paperclip-company-setup` — company import, export, delete, onboarding
- `paperclip-projects` — project and goal management
- `paperclip-routines` — routine and trigger management
