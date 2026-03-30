# Cost & Budget API Endpoints

Full reference for Paperclip cost and budget API endpoints. All endpoints are under the company scope and return JSON.

## Date Range Parameters

All cost query endpoints accept optional date range parameters:
- `from` — ISO date string (e.g., `2026-03-01`)
- `to` — ISO date string (e.g., `2026-03-31`)

Omit both for all-time data.

## Cost Queries

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/companies/{id}/costs/summary` | GET | Total spending summary |
| `/api/companies/{id}/costs/by-agent` | GET | Spending grouped by agent |
| `/api/companies/{id}/costs/by-agent-model` | GET | Spending grouped by agent + model |
| `/api/companies/{id}/costs/by-provider` | GET | Spending grouped by LLM provider |
| `/api/companies/{id}/costs/by-biller` | GET | Spending grouped by billing entity |
| `/api/companies/{id}/costs/by-project` | GET | Spending grouped by project |
| `/api/companies/{id}/costs/window-spend` | GET | Current quota window spending |
| `/api/companies/{id}/costs/quota-windows` | GET | Quota window configurations (board) |

## Finance Queries

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/companies/{id}/costs/finance-summary` | GET | Finance overview |
| `/api/companies/{id}/costs/finance-events` | GET | Recent finance events (limit param) |
| `/api/companies/{id}/costs/finance-by-biller` | GET | Finance grouped by biller |
| `/api/companies/{id}/costs/finance-by-kind` | GET | Finance grouped by event kind |

## Budget Management

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/api/companies/{id}/budgets/overview` | GET | Budget status and usage | Company |
| `/api/companies/{id}/budgets` | PATCH | Update company monthly budget | Board |
| `/api/companies/{id}/budgets/policies` | POST | Upsert budget policy | Board |
| `/agents/{agentId}/budgets` | PATCH | Update agent monthly budget | Self only |
| `/api/companies/{id}/budget-incidents/{iid}/resolve` | POST | Resolve budget incident | Board |

## Cost Event Creation

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/api/companies/{id}/cost-events` | POST | Record a cost event | Self only |
| `/api/companies/{id}/finance-events` | POST | Record a finance event | Board |

### Cost Event Schema
```json
{
  "agentId": "string (required)",
  "model": "string (required)",
  "costCents": "number (required)",
  "occurredAt": "ISO date string (required)"
}
```

### Finance Event Schema
```json
{
  "amountCents": "number (required)",
  "biller": "string (required)",
  "eventKind": "string (required)",
  "direction": "string (required)",
  "occurredAt": "ISO date string (required)"
}
```

### Budget Update Schema
```json
{
  "budgetMonthlyCents": "number (required, in cents)"
}
```
