---
name: paperclip-approvals
description: Manage Paperclip approval workflows — list pending approvals, approve or reject requests, request revisions, resubmit after revision, and comment on approvals. Use when the user asks about pending approvals, wants to approve or reject a hiring request or strategy proposal, needs to request changes on an approval, or wants to discuss an approval via comments.
---

# Paperclip Approvals

Manage approval workflows for Paperclip companies using the `paperclipai` CLI.

## Setup

**Requires:** The **paperclip-ops** skill for shared references (`companies.md`, `troubleshooting.md`).

**Company registry:** See `../paperclip-ops/references/companies.md` for company IDs and agent rosters.

## Required Capabilities

| Capability | What it does | Example tool names |
|------------|--------------|--------------------|
| **Shell execution** | Run `paperclipai` CLI commands | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry, approval details | `Read`, `read`, `read_file`, `cat` |

## Critical Rules

1. **Board access required for decisions.** Only board members can approve, reject, or request revision. Agent-authenticated calls will fail.

2. **Only the requesting agent can resubmit.** After a revision request, only the agent who created the approval can resubmit with an updated payload.

3. **Always include a decision note.** When approving, rejecting, or requesting revision, include `--decision-note` for audit trail. Unexplained decisions create confusion.

4. **Approving a hire triggers agent wakeup.** When a `hire_agent` approval is approved, the requested agent is activated automatically. Be aware of this side effect. Note: if the approval goes through a revision cycle where the payload is resubmitted with changes, the link to the original agent may be lost — verify agent status after approving revised hire requests.

5. **Check status before acting.** Use `approval get` to verify current status before attempting approve/reject. Acting on an already-resolved approval is idempotent (returns the existing decision) rather than an error, but check status anyway to avoid confusion.

## Core Commands

### List Approvals

```bash
npx paperclipai approval list -C <COMPANY_ID> --json
npx paperclipai approval list -C <COMPANY_ID> --status pending --json
```

Status values: `pending`, `approved`, `rejected`, `revision_requested`.

### Get Approval Details

```bash
npx paperclipai approval get <APPROVAL_ID> --json
```

Returns the full approval object including type, status, payload, requester, and decision history.

### Create Approval Request

```bash
npx paperclipai approval create -C <COMPANY_ID> --type hire_agent \
  --payload '{"agentName":"Designer","role":"design","model":"claude-sonnet-4-5-20250929"}' \
  --requested-by-agent-id <AGENT_ID> --json
```

Options:
- `--type` (required): `hire_agent` or `approve_ceo_strategy`
- `--payload` (required): JSON object with request details
- `--requested-by-agent-id`: The agent making the request
- `--issue-ids`: Comma-separated linked issue IDs

### Approve

```bash
npx paperclipai approval approve <APPROVAL_ID> \
  --decision-note "Approved: role needed for upcoming project" --json
```

Options:
- `--decision-note`: Reason for approval (strongly recommended)
- `--decided-by-user-id`: Decision actor user ID (optional)

### Reject

```bash
npx paperclipai approval reject <APPROVAL_ID> \
  --decision-note "Rejected: budget constraints, revisit next quarter" --json
```

### Request Revision

```bash
npx paperclipai approval request-revision <APPROVAL_ID> \
  --decision-note "Please clarify the model selection rationale" --json
```

Sends the approval back to the requester for updates. The requester can then resubmit.

### Resubmit

```bash
npx paperclipai approval resubmit <APPROVAL_ID> \
  --payload '{"agentName":"Designer","role":"design","model":"claude-haiku-4-5-20251001","rationale":"..."}' \
  --json
```

Only the requesting agent can resubmit. The `--payload` is optional — omit to resubmit with the original payload.

### Comment on Approval

```bash
npx paperclipai approval comment <APPROVAL_ID> --body "Question about the model choice" --json
```

## Typical Workflows

### Review Pending Approvals

```
1. List pending: approval list -C <ID> --status pending --json
2. For each: approval get <ID> --json → review payload
3. Decide: approve / reject / request-revision with decision note
```

### Approval with Revision Cycle

```
1. Agent creates approval (approval create)
2. Board reviews → requests revision (approval request-revision)
3. Agent updates and resubmits (approval resubmit --payload '...')
4. Board reviews again → approves (approval approve)
```

## References

- `../paperclip-ops/references/companies.md` — company IDs and agent rosters
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs and API quirks
- `references/approval-types.md` — approval type schemas and usage

## Related Skills

- `paperclip-ops` — issue management, triage, status reviews
- `paperclip-costs` — cost analysis and budget management
