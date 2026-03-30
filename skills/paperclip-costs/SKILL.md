---
name: paperclip-costs
description: Analyze Paperclip company costs and manage budgets — view spending summaries, cost breakdowns by agent/project/provider, budget status, and finance events. Use when the user asks about spending, budgets, cost breakdowns, who is spending the most, whether they are over budget, or any financial analysis of a Paperclip company.
---

# Paperclip Costs

Analyze costs and manage budgets for Paperclip companies. This skill uses the Paperclip REST API directly — there are no CLI commands for cost queries.

## Setup

**Requires:** The **paperclip-ops** skill for shared references (`companies.md`, `troubleshooting.md`).

**Company registry:** See `../paperclip-ops/references/companies.md` for company IDs.

**API base:** Set `PAPERCLIP_API_URL` to your Paperclip API URL (default: `http://127.0.0.1:3100` for local development). Check connectivity with `npx paperclipai company list --json`.

## Required Capabilities

| Capability | What it does | Example tool names |
|------------|--------------|--------------------|
| **Shell execution** | Run `curl` commands against the Paperclip API | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry | `Read`, `read`, `read_file`, `cat` |

## Critical Rules

1. **All monetary values are in cents.** Divide by 100 for dollar display. A `costCents: 1250` means $12.50.

2. **Date ranges use ISO format.** Pass `?from=2026-03-01&to=2026-03-31` for monthly queries. Omit for all-time.

3. **Budget policy changes require board access.** Querying costs works with company-level auth, but updating budget policies requires board-level permissions.

4. **Use `dashboard get` for quick checks.** `npx paperclipai dashboard get -C <ID> --json` includes a cost summary. Use this skill only for deep cost analysis.

5. **Agents can only report their own costs.** Cost event creation is restricted — agents cannot impersonate other agents.

## Cost Queries

All endpoints return JSON. Use `curl -s` and pipe through `python3 -m json.tool` or `jq` for readable output.

### Cost Summary

Overall spending for a company, optionally within a date range:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/summary" | python3 -m json.tool
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/summary?from=2026-03-01&to=2026-03-31"
```

### Costs by Agent

Which agents are spending the most:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/by-agent"
```

### Costs by Project

Spending grouped by project:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/by-project"
```

### Costs by Provider

Spending grouped by LLM provider:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/by-provider"
```

### Costs by Biller

Spending grouped by billing entity:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/by-biller"
```

### Costs by Agent-Model

Spending grouped by agent and model combination:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/by-agent-model"
```

### Window Spend

Current spending within the active quota window:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/window-spend"
```

## Budget Queries

### Budget Overview

Current budget status, usage, and limits:

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/budgets/overview"
```

### Quota Windows

All configured quota window configurations (board access required):

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/quota-windows"
```

## Finance Queries

### Finance Summary

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/finance-summary"
```

### Finance Events

Recent financial events (limit: 1-500, default 100):

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/finance-events?limit=50"
```

### Finance by Biller / by Kind

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/finance-by-biller"
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/costs/finance-by-kind"
```

## Budget Management

### Update Company Budget (board access required)

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/api/companies/<ID>/budgets" \
  -H "Content-Type: application/json" \
  -d '{"budgetMonthlyCents": 50000}'
```

Sets the monthly budget to $500.00.

### Update Agent Budget

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/agents/<AGENT_ID>/budgets" \
  -H "Content-Type: application/json" \
  -d '{"budgetMonthlyCents": 10000}'
```

Agents can only update their own budget.

### Resolve Budget Incident (board access required)

```bash
curl -s -X POST "$PAPERCLIP_API_URL/api/companies/<ID>/budget-incidents/<INCIDENT_ID>/resolve" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Output Patterns

When reporting costs to the operator, format as:

```
## [Company] — Cost Report ([period])
Total spend: $X.XX
Top agents: [ranked list]
Top projects: [ranked list]
Budget: $X.XX / $Y.XX (Z% used)
Flags: [over budget, approaching limit, unusual spikes]
```

## References

- `../paperclip-ops/references/companies.md` — company IDs
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs
- `references/api-endpoints.md` — full endpoint reference

## Related Skills

- `paperclip-ops` — issue management, triage, status reviews
- `paperclip-approvals` — approval workflows
