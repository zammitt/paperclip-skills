---
name: paperclip-routines
description: Manage Paperclip routines and triggers — create recurring tasks, set up webhook triggers, run routines manually, and monitor routine execution. Use when the user asks to create a routine, set up a scheduled task, configure a webhook trigger, check routine status, or manage recurring work in a Paperclip company.
---

# Paperclip Routines

Manage routines (recurring tasks) and triggers for Paperclip companies. This skill uses the Paperclip REST API directly — there are no CLI commands for routine management.

## Setup

**Requires:** The **paperclip-ops** skill for shared references (`companies.md`, `troubleshooting.md`).

**Company registry:** See `../paperclip-ops/references/companies.md` for company IDs and agent rosters.

**API base:** Set `PAPERCLIP_API_URL` to your Paperclip API URL (default: `http://127.0.0.1:3100` for local development).

## Required Capabilities

| Capability | What it does | Example tool names |
|------------|--------------|--------------------|
| **Shell execution** | Run `curl` commands against the Paperclip API | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry | `Read`, `read`, `read_file`, `cat` |

## Critical Rules

1. **Agents can only manage their own routines.** An agent can create routines assigned to itself, but assigning to another agent requires board access.

2. **Board access required for triggers.** Creating, updating, and deleting triggers all require board-level permissions.

3. **Manual runs are async.** `POST /routines/{id}/run` returns 202 (Accepted). The routine is queued for execution — it doesn't complete inline.

4. **Store trigger secrets securely.** When creating a webhook trigger, the response includes a `secretMaterial` object with `webhookUrl` and `webhookSecret`. The secret is shown only once — store it in `../paperclip-ops/references/companies.md` or a secure location.

5. **Public trigger endpoint requires no auth.** The fire endpoint (`/routine-triggers/public/{publicId}/fire`) is public. Security comes from the secret/HMAC signature, not authentication.

## Routine Management

### List Routines

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/routines" | python3 -m json.tool
```

### Create Routine

```bash
curl -s -X POST "$PAPERCLIP_API_URL/api/companies/<ID>/routines" \
  -H "Content-Type: application/json" \
  -d '{"title":"Daily Triage","assigneeAgentId":"<AGENT_ID>","projectId":"<PROJECT_ID>","description":"Review and triage all backlog issues"}'
```

Required fields: `title`, `assigneeAgentId`, `projectId`. Optional: `description`.

### Get Routine Details

```bash
curl -s "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>" | python3 -m json.tool
```

### Update Routine

Activate, deactivate, reassign, or update details:

```bash
# Activate
curl -s -X PATCH "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>" \
  -H "Content-Type: application/json" \
  -d '{"status":"active"}'

# Pause (deactivate)
curl -s -X PATCH "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>" \
  -H "Content-Type: application/json" \
  -d '{"status":"paused"}'

# Reassign (board access required)
curl -s -X PATCH "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>" \
  -H "Content-Type: application/json" \
  -d '{"assigneeAgentId":"<NEW_AGENT_ID>"}'
```

### View Recent Runs

```bash
curl -s "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>/runs?limit=10" | python3 -m json.tool
```

### Manually Trigger a Routine

```bash
curl -s -X POST "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>/run" \
  -H "Content-Type: application/json"
```

Returns 202 — the routine is queued, not completed immediately. Check runs endpoint for results.

## Trigger Management

### Create Webhook Trigger

```bash
curl -s -X POST "$PAPERCLIP_API_URL/routines/<ROUTINE_ID>/triggers" \
  -H "Content-Type: application/json" \
  -d '{"kind":"webhook"}'
```

Response returns `{ trigger, secretMaterial }`. The `trigger` object contains `id` and `publicId`. The `secretMaterial` object contains `webhookUrl` (the full fire URL) and `webhookSecret` (the Bearer token). Store the secret securely — it is shown only on creation and rotation.

### Update Trigger

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/routine-triggers/<TRIGGER_ID>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

### Delete Trigger

```bash
curl -s -X DELETE "$PAPERCLIP_API_URL/routine-triggers/<TRIGGER_ID>"
```

Returns 204 (No Content) on success.

### Rotate Trigger Secret

```bash
curl -s -X POST "$PAPERCLIP_API_URL/routine-triggers/<TRIGGER_ID>/rotate-secret" \
  -H "Content-Type: application/json"
```

Generates a new secret — update any external services using the old one.

### Fire Trigger (Public Endpoint)

External services call this to trigger a routine:

```bash
curl -s -X POST "$PAPERCLIP_API_URL/routine-triggers/public/<PUBLIC_ID>/fire" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <SECRET>" \
  -d '{"payload":"optional data"}'
```

Optional headers for HMAC validation:
- `X-Paperclip-Signature`: HMAC signature of the request body
- `X-Paperclip-Timestamp`: Request timestamp
- `Idempotency-Key`: Prevents duplicate processing

## Typical Workflows

### Set Up a Daily Triage Routine

```
1. Create routine: POST /api/companies/<ID>/routines
   → title: "Daily Triage", assigneeAgentId: <TRIAGE_AGENT>, projectId: <PROJECT_ID>
2. Create trigger: POST /routines/<ROUTINE_ID>/triggers
   → kind: "webhook" → capture publicId + secret
3. Configure external scheduler (cron, GitHub Actions, etc.) to fire the trigger daily
4. Activate routine: PATCH /routines/<ROUTINE_ID> → status: "active"
```

### Monitor Routine Health

```
1. List routines: GET /api/companies/<ID>/routines
2. For each active routine: GET /routines/<ID>/runs?limit=5
3. Flag: routines with no recent runs, routines with failed runs
```

## References

- `../paperclip-ops/references/companies.md` — company IDs and agent rosters
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs
- `references/trigger-patterns.md` — webhook patterns and signature validation

## Related Skills

- `paperclip-ops` — issue management, triage, status reviews
- `paperclip-approvals` — approval workflows
