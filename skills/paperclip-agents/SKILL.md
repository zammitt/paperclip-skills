---
name: paperclip-agents
description: Manage Paperclip agents — list agents, check agent status, pause/resume/terminate agents, manage API keys, view org charts, sync skills, and manage agent configuration. Use when the user asks about agents, wants to pause or resume an agent, check what an agent is doing, manage agent API keys, view the org chart, or configure agent settings. For creating agents via approval, use paperclip-approvals.
---

# Paperclip Agents

Manage agent lifecycle, configuration, and runtime state for Paperclip companies. Uses the `paperclipai` CLI for listing/inspecting agents and the REST API for lifecycle operations.

## Setup

**Requires:** The **paperclip-ops** skill for shared references (`companies.md`, `troubleshooting.md`).

**Company registry:** See `../paperclip-ops/references/companies.md` for company IDs and agent rosters.

**API base:** Set `PAPERCLIP_API_URL` to your Paperclip API URL (default: `http://127.0.0.1:3100` for local development).

## Required Capabilities

| Capability | What it does | Example tool names |
|------------|--------------|--------------------|
| **Shell execution** | Run `paperclipai` CLI commands and `curl` API calls | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry | `Read`, `read`, `read_file`, `cat` |

## Critical Rules

1. **Agent creation requires approval by default.** Use `POST /companies/:id/agent-hires` which creates an approval request. Direct `POST /companies/:id/agents` bypasses governance — only use when explicitly told to skip approval.

2. **Only board can manage lifecycle.** Pause, resume, and terminate require board-level access. Agent-authenticated calls will fail.

3. **Wakeup is async.** `POST /agents/:id/wakeup` queues an invocation — it doesn't wait for completion. Check runtime state or task sessions for results.

4. **Config rollback replaces current config.** Review `config-revisions` before rolling back. There is no undo for rollback.

5. **API keys are shown only once.** The key value is returned on creation and never again. Store it in `../paperclip-ops/references/companies.md` or a secure location immediately.

## CLI Commands

**List agents:**
```bash
npx paperclipai agent list -C <COMPANY_ID> --json
```

**Get agent details:**
```bash
npx paperclipai agent get <AGENT_ID> --json
```

**Set up local CLI for an agent** (creates API key + installs skills):
```bash
npx paperclipai agent local-cli <AGENT_REF> -C <COMPANY_ID>
```
Use `--no-install-skills` to skip skill installation.

## Agent Lifecycle (API)

### Pause / Resume / Terminate

```bash
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/pause"
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/resume"
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/terminate"
```

No request body required. Board access only.

### Wakeup (Invoke) Agent

```bash
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/wakeup" \
  -H "Content-Type: application/json" \
  -d '{"source":"on_demand","reason":"Triage needed"}'
```

Options:
- `source`: `timer`, `assignment`, `on_demand`, `automation` (default: `on_demand`)
- `triggerDetail`: `manual`, `ping`, `callback`, `system`
- `reason`: free text explaining why the agent is being woken
- `forceFreshSession`: `true` to start a new session instead of resuming

### Create Agent (with Approval)

```bash
curl -s -X POST "$PAPERCLIP_API_URL/api/companies/<ID>/agent-hires" \
  -H "Content-Type: application/json" \
  -d '{"name":"Designer","role":"designer","adapterType":"process"}'
```

Returns `{ agent, approval }`. The agent is created in `pending_approval` status until the approval is resolved.

### Create Agent (Direct — Bypasses Governance)

```bash
curl -s -X POST "$PAPERCLIP_API_URL/api/companies/<ID>/agents" \
  -H "Content-Type: application/json" \
  -d '{"name":"Designer","role":"designer","adapterType":"process"}'
```

Fields: `name` (required), `role`, `title`, `icon`, `reportsTo`, `capabilities`, `desiredSkills`, `adapterType`, `adapterConfig`, `runtimeConfig`, `budgetMonthlyCents`, `metadata`.

### Update Agent

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/agents/<AGENT_ID>" \
  -H "Content-Type: application/json" \
  -d '{"role":"engineer","title":"Senior Engineer"}'
```

All fields optional: `name`, `role`, `title`, `icon`, `reportsTo`, `capabilities`, `desiredSkills`, `adapterType`, `adapterConfig`, `runtimeConfig`, `budgetMonthlyCents`, `status`, `metadata`.

## API Keys

```bash
# List keys
curl -s "$PAPERCLIP_API_URL/agents/<AGENT_ID>/keys"

# Create key (capture the response — key is shown only once)
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/keys" \
  -H "Content-Type: application/json" \
  -d '{"name":"my-key"}'

# Revoke key
curl -s -X DELETE "$PAPERCLIP_API_URL/agents/<AGENT_ID>/keys/<KEY_ID>"
```

## Agent Skills

```bash
# List current skills
curl -s "$PAPERCLIP_API_URL/agents/<AGENT_ID>/skills"

# Sync desired skills
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/skills/sync" \
  -H "Content-Type: application/json" \
  -d '{"desiredSkills":["paperclip-ops","paperclip-approvals"]}'
```

> **Note:** The skill slugs in `desiredSkills` must already be registered in the company. If you get `"Invalid company skill selection"`, register the skills at the company level first (via `POST /api/companies/<ID>/skills`).

## Runtime State & Sessions

```bash
# Current runtime state (is the agent running? what's it doing?)
curl -s "$PAPERCLIP_API_URL/agents/<AGENT_ID>/runtime-state"

# List task sessions
curl -s "$PAPERCLIP_API_URL/agents/<AGENT_ID>/task-sessions"

# Reset agent session
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/runtime-state/reset-session" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Configuration Revisions

```bash
# List config revisions
curl -s "$PAPERCLIP_API_URL/agents/<AGENT_ID>/config-revisions"

# Get specific revision
curl -s "$PAPERCLIP_API_URL/agents/<AGENT_ID>/config-revisions/<REVISION_ID>"

# Rollback to a previous revision
curl -s -X POST "$PAPERCLIP_API_URL/agents/<AGENT_ID>/config-revisions/<REVISION_ID>/rollback"
```

## Organization Chart

```bash
# JSON org structure
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/org"

# SVG rendering
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/org.svg" -o org.svg

# PNG rendering
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/org.png" -o org.png
```

## Quick Reference

**Agent statuses:** `active`, `paused`, `idle`, `running`, `error`, `pending_approval`, `terminated`

**Agent roles:** `ceo`, `cto`, `cmo`, `cfo`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, `general`

**Adapter types:** `process`, `http`, `claude_local`, `codex_local`, `opencode_local`, `pi_local`, `cursor`, `openclaw_gateway`, `hermes_local`

## References

- `../paperclip-ops/references/companies.md` — company IDs and agent rosters
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs and API quirks

## Related Skills

- `paperclip-ops` — issue management, triage, status reviews
- `paperclip-approvals` — approval workflows (agent hiring goes through approvals)
