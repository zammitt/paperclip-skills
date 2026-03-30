---
name: paperclip-projects
description: Manage Paperclip projects and goals — create projects, assign leads, track progress, manage project workspaces, and set company/team/agent goals. Use when the user asks to create or update a project, assign a project lead, check project status, manage project workspaces, or set goals.
---

# Paperclip Projects

Manage projects, project workspaces, and goals for Paperclip companies. This skill uses the Paperclip REST API directly — there are no CLI commands for project or goal management.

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

1. **Projects and goals are API-only.** No CLI commands exist for these — use `curl` against `$PAPERCLIP_API_URL`.

2. **Deleting a project does not delete its issues.** Issues become unassigned to any project. Reassign them before or after deleting.

3. **Project workspaces define where agents execute.** Misconfigured workspaces (wrong path, missing repo) will break agent runs. Verify workspace config after creation.

4. **Goals have hierarchy.** `company` > `team` > `agent` > `task`. Link issues to goals via `--goal-id` on `issue create`/`issue update` in the paperclip-ops skill.

## Project Management

### List Projects

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/projects" | python3 -m json.tool
```

### Create Project

```bash
curl -s -X POST "$PAPERCLIP_API_URL/api/companies/<ID>/projects" \
  -H "Content-Type: application/json" \
  -d '{"name":"Website Redesign","status":"planned","leadAgentId":"<AGENT_ID>"}'
```

Fields:
- `name` (required)
- `description`, `status`, `leadAgentId`, `targetDate`, `color`
- `goalIds` — array of goal UUIDs to link

### Get Project

```bash
curl -s "$PAPERCLIP_API_URL/projects/<PROJECT_ID>" | python3 -m json.tool
```

### Update Project

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/projects/<PROJECT_ID>" \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress","leadAgentId":"<AGENT_ID>"}'
```

### Delete Project

```bash
curl -s -X DELETE "$PAPERCLIP_API_URL/projects/<PROJECT_ID>"
```

## Project Workspaces

Workspaces define where agents execute code for a project — a local path, git repo, or remote managed environment.

### List Workspaces

```bash
curl -s "$PAPERCLIP_API_URL/projects/<PROJECT_ID>/workspaces"
```

### Create Workspace

```bash
curl -s -X POST "$PAPERCLIP_API_URL/projects/<PROJECT_ID>/workspaces" \
  -H "Content-Type: application/json" \
  -d '{"name":"Main Repo","sourceType":"git_repo","repoUrl":"https://github.com/org/repo","isPrimary":true}'
```

Fields:
- `name`, `sourceType` (`local_path`, `git_repo`, `remote_managed`, `non_git_path`)
- `cwd` — working directory path (for local paths)
- `repoUrl`, `repoRef`, `defaultRef` — git configuration
- `setupCommand`, `cleanupCommand` — lifecycle hooks
- `isPrimary` — whether this is the default workspace

### Update Workspace

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/projects/<PROJECT_ID>/workspaces/<WORKSPACE_ID>" \
  -H "Content-Type: application/json" \
  -d '{"repoRef":"develop"}'
```

### Delete Workspace

```bash
curl -s -X DELETE "$PAPERCLIP_API_URL/projects/<PROJECT_ID>/workspaces/<WORKSPACE_ID>"
```

## Goal Management

Goals provide high-level objectives that issues and projects roll up to.

### List Goals

```bash
curl -s "$PAPERCLIP_API_URL/api/companies/<ID>/goals" | python3 -m json.tool
```

### Create Goal

```bash
curl -s -X POST "$PAPERCLIP_API_URL/api/companies/<ID>/goals" \
  -H "Content-Type: application/json" \
  -d '{"title":"Launch MVP by Q2","level":"company","status":"active"}'
```

Fields:
- `title` (required)
- `description`, `level`, `status`
- `parentId` — UUID of parent goal (for hierarchy)
- `ownerAgentId` — agent responsible for this goal

### Get Goal

```bash
curl -s "$PAPERCLIP_API_URL/goals/<GOAL_ID>" | python3 -m json.tool
```

### Update Goal

```bash
curl -s -X PATCH "$PAPERCLIP_API_URL/goals/<GOAL_ID>" \
  -H "Content-Type: application/json" \
  -d '{"status":"achieved"}'
```

### Delete Goal

```bash
curl -s -X DELETE "$PAPERCLIP_API_URL/goals/<GOAL_ID>"
```

## Quick Reference

**Project statuses:** `backlog`, `planned`, `in_progress`, `completed`, `cancelled`

**Goal levels:** `company`, `team`, `agent`, `task`

**Goal statuses:** `planned`, `active`, `achieved`, `cancelled`

## References

- `../paperclip-ops/references/companies.md` — company IDs and agent rosters
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs and API quirks

## Related Skills

- `paperclip-ops` — issue management (link issues to projects via `--project-id`, to goals via `--goal-id`)
- `paperclip-agents` — agent lifecycle (project leads are agents)
