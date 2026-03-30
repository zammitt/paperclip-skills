# Troubleshooting

Common problems and their resolutions. If you hit something new and the fix is **platform-general** (not company-specific), add it here.

> **Adding a new entry?** Keep entries atomic, platform-general, and free of private data (company names, IDs, secrets).

## Format

Each entry:
```
### [Error or symptom]
- **Context:** When this happens
- **Cause:** Why
- **Fix:** What to do
```

---

## CLI Errors

### `422 Unprocessable Entity` on issue assignment
- **Context:** Running `issue update <UUID> --assignee-agent-id <ID>`
- **Cause:** The issue already has `assigneeUserId` set (the two fields are mutually exclusive)
- **Fix:** The CLI does not have a `--assignee-user-id` flag. Clear the conflicting assignment via the Paperclip dashboard UI or a direct API call (`PATCH /api/issues/{issueId}` with `{ "assigneeUserId": null }`), then retry the CLI assignment.

### `403 Forbidden` on `tasks:assign`
- **Context:** Assigning an issue to an agent
- **Cause:** The member record lacks `canAssignIssues` permission
- **Fix:** `PATCH /api/companies/{companyId}/members/{memberId}/permissions` with `{ "canAssignIssues": true }`

### Issue created but doesn't appear in active list
- **Context:** After `issue create` without explicit `--status`
- **Cause:** Default status is `backlog`, which most views filter out
- **Fix:** Always pass `--status todo` at creation, or update immediately after.

### Script output garbled or truncated
- **Context:** Running bulk operations via shell one-liners
- **Cause:** Shell escaping of multi-line strings or special characters
- **Fix:** Write a `.mjs` script to disk and run with `node`, bypassing shell escaping entirely.

### `issue comment create <UUID>` fails with "too many arguments"
- **Context:** Trying to add a comment to an issue
- **Cause:** The `comment` subcommand takes the issue UUID directly — there is no `create` sub-subcommand.
- **Fix:** Use `paperclipai issue comment <UUID> --body "..." --json` (no `create` keyword).

### `issue update <UUID> --assignee-user-id ""` fails with "unknown option"
- **Context:** Trying to clear `assigneeUserId` via CLI to resolve a 422 conflict
- **Cause:** The CLI does not expose a `--assignee-user-id` flag at all.
- **Fix:** Use a direct API call: `PATCH /api/issues/{issueId}` with `{ "assigneeUserId": null }`, or clear via the Paperclip dashboard.

### `company create` command does not exist
- **Context:** Trying to create a new company via CLI
- **Cause:** Company creation is a dashboard-only operation in Paperclip.
- **Fix:** Create companies in the Paperclip dashboard, then use CLI for post-creation setup. See `runbooks/new-company-setup.md`.

---

## Workflow Issues

_(Add new workflow troubleshooting entries here.)_

### `issue list` returns empty array for invalid company ID
- **Context:** Running `issue list -C <UUID>` with a nonexistent or mistyped company ID
- **Cause:** The API returns `[]` instead of a 404 error for unknown company IDs.
- **Fix:** If you get zero results unexpectedly, double-check the company ID against `references/companies.md` or `npx paperclipai company list --json`. A typo will silently return nothing.

---

## API Quirks

### `issue update` supports inline `--comment`
- **Context:** Closing an issue with an audit trail
- **Cause:** `issue update <UUID> --status done --comment "..." --json` adds the comment and changes status in one call.
- **Fix:** Use the single-command pattern instead of separate `issue comment` + `issue update` calls.

### `dashboard get` is faster than `issue list` for status checks
- **Context:** Checking company status without needing per-issue detail
- **Cause:** `paperclipai dashboard get -C <ID> --json` returns agent/task/cost summaries in a single call.
- **Fix:** Use `dashboard get` for quick summaries; reserve `issue list` for when per-issue detail is needed.
