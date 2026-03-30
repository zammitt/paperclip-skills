# Operational Review

Heartbeat-compatible status review for one or more Paperclip companies.

## When to Run

- Scheduled heartbeat check
- User asks "what's the status of [company]?" or "do an ops review"
- Before a planning session or after inactivity

## Per-Company Steps

1. **Quick overview:** run `npx paperclipai dashboard get -C <COMPANY_ID> --json` — returns agent counts, task counts, costs, and pending approvals in one call.
2. **Detailed issue pull (if needed):** run `npx paperclipai issue list -C <COMPANY_ID> --json` — use when you need per-issue analysis, stale detection, or unassigned identification.
3. **Parse counts:** group by status, identify board-owned, unassigned, and stale (>7d in todo).
4. **Output summary:**

```
## [Company] — Status ([date])
Open: X (todo: N, backlog: N, in_progress: N)
Board-owned: N | Unassigned: N | Stale (>7d): N
Flags: [anomalies worth noting]
```

## Multi-Company Review

Loop through each active company in `references/companies.md`. Output one summary block per company, followed by consolidated action items:

```
# Paperclip Ops — Review [date]
## [Company 1] — ...
## [Company 2] — ...

## Action Items
- [ ] [Company]: N backlog issues — triage recommended
- [ ] [Company]: N stale todo — check agent status
```

## Flags to Surface

- Backlog count exceeding threshold
- Todo issues untouched >7 days
- Unassigned open issues
- Board-owned issues older than a few days
- Any issues stuck in `in_progress` without recent updates
