---
name: paperclip-company-report
description: Generate board-level status reports for Paperclip companies — current snapshot, open priorities, recently completed work, agent status, and board attention items. Use when the user asks for a company status update, what changed recently, open priorities, blockers, agent activity, or a board-style summary.
---

# Paperclip Company Report

Generate current, board-style status reports for Paperclip companies in one pass. Pulls live data from the Paperclip CLI and API — no external data sources required.

## Setup

**Requires:** The **paperclip-ops** skill for shared references (`companies.md`, `troubleshooting.md`).

**Company registry:** See `../paperclip-ops/references/companies.md` for company IDs (used for quick reference; the script resolves names via the CLI).

**API base:** Set `PAPERCLIP_API_URL` for cost data (default: `http://127.0.0.1:3100`).

## Required Capabilities

| Capability | What it does | Example tool names |
|------------|--------------|---------------------|
| **Shell execution** | Run the report script (`node`) and `paperclipai` CLI | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry for quick reference | `Read`, `read`, `read_file`, `cat` |

## Critical Rules

1. **Data is live.** Reports pull from the Paperclip API at generation time. If the API is down, the report will fail.

2. **Cost data requires API access.** Cost summaries use the REST API (`/api/companies/<ID>/costs/summary`). Set `PAPERCLIP_API_URL` if not using the default localhost. If the API is unreachable, spend shows as "unavailable".

3. **Company resolution is fuzzy.** The `--company` flag accepts a UUID, exact name, issue prefix, or partial name match. If ambiguous, it returns the first match — use `--list` to verify.

4. **Board Attention is heuristic.** Stale items are issues in `todo` for >7 days with no update. This is a useful default but not a universal rule — some long-running todo items are expected.

## Usage

**Single company report:**
```bash
node skills/paperclip-company-report/scripts/company-report.mjs --company "<name or ID>"
```

**List available companies:**
```bash
node skills/paperclip-company-report/scripts/company-report.mjs --list
```

**Report for all companies:**
```bash
node skills/paperclip-company-report/scripts/company-report.mjs --all
```

### Options

| Flag | Short | Description |
|------|-------|-------------|
| `--company <query>` | `-c` | Company name, UUID, or issue prefix |
| `--list` | `-l` | List available companies with IDs and prefixes |
| `--all` | `-a` | Generate reports for all companies |
| `--help` | `-h` | Show usage and environment variable info |

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PAPERCLIP_API_URL` | `http://127.0.0.1:3100` | Paperclip API base URL (used for cost data) |
| `PAPERCLIP_CWD` | current directory | Working directory for `paperclipai` CLI commands |

## Output Format

Reports include these sections:

- **Snapshot** — issue totals by status (done, in_progress, in_review, blocked, todo, backlog, cancelled), agent count with status breakdown, monthly spend vs. budget
- **Open Priorities** — up to 15 non-done issues sorted by urgency (in_progress > blocked > in_review > todo > backlog), with assignee name
- **Recently Completed** — last 10 completed issues with completion date
- **Agent Status** — each agent's name, current status, and role
- **Board Attention** — blocked issues, stale items (>7 days in todo), unassigned open issues, pending approvals
- **Weekly Activity** — issues created and completed in the last 7 days, net change

## References

- `../paperclip-ops/references/companies.md` — company IDs and agent rosters
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs and API quirks

## Related Skills

- `paperclip-ops` — issue management and triage (use after a report flags items needing action)
- `paperclip-costs` — detailed cost breakdowns by agent, project, or provider
- `paperclip-agents` — agent lifecycle management (pause, resume, terminate)
- `paperclip-approvals` — resolve pending approvals flagged in Board Attention
