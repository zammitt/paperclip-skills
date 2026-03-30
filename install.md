# Installation

The easiest way to install is to send this repo to your tool (Claude Code, OpenClaw, etc.) and say "install this skill." It will handle cloning, registration, and setup.

The steps below are for manual installation.

## Prerequisites

- An LLM platform that supports skills with shell execution, file reading, and file writing (e.g., Claude Code, OpenClaw, or a custom agent framework)
- [Paperclip](https://paperclip.ing) account with at least one company (created via the Paperclip dashboard — there is no CLI command for company creation)
- `paperclipai` CLI installed and authenticated (`npx paperclipai company list --json` should return your companies)
- Node.js 18+ (for bulk `.mjs` scripts in the ops skill)

## 1. Clone the Repo

Clone this repo into your platform's skill directory. Examples for common platforms:

```bash
# Claude Code — add to your project or global skills
git clone https://github.com/zammitt/paperclip-skills.git

# OpenClaw
git clone https://github.com/zammitt/paperclip-skills.git \
  ~/.openclaw/workspace/skills/paperclip-skills

# Other platforms — clone anywhere and point your skill loader at it
git clone https://github.com/zammitt/paperclip-skills.git \
  /path/to/your/skills/paperclip-skills
```

## 2. Register Skills

This repo contains multiple skills, each in its own subdirectory under `skills/`. Register the ones you need:

| Skill | Path | When to register |
|-------|------|-----------------|
| paperclip-ops | `skills/paperclip-ops/SKILL.md` | Always — core issue management + shared references |
| paperclip-agents | `skills/paperclip-agents/SKILL.md` | If you manage agent lifecycle |
| paperclip-approvals | `skills/paperclip-approvals/SKILL.md` | If you manage approval workflows |
| paperclip-costs | `skills/paperclip-costs/SKILL.md` | If you need cost/budget analysis |
| paperclip-company-setup | `skills/paperclip-company-setup/SKILL.md` | If you import/export companies |
| paperclip-projects | `skills/paperclip-projects/SKILL.md` | If you use projects or goals |
| paperclip-routines | `skills/paperclip-routines/SKILL.md` | If you use scheduled routines |
| paperclip-company-report | `skills/paperclip-company-report/SKILL.md` | If you want board-style status reports |

Each skill has standard YAML frontmatter (`name`, `description`). Most platforms that support skill files will discover them automatically if you point the loader at the `skills/` directory.

**Platform-specific registration:**

```bash
# Claude Code — skills are auto-discovered from project root
# Just clone the repo and Claude Code finds skills/*/SKILL.md

# OpenClaw — register each skill directory
# Each skills/<name>/ directory acts as a standalone skill

# Custom frameworks — point your skill loader at each skills/<name>/SKILL.md
```

## 3. Populate the Company Registry

Shared references (`companies.md`, `troubleshooting.md`) live inside the **paperclip-ops** skill. All other skills reference them via relative paths (`../paperclip-ops/references/`), so paperclip-ops must be installed alongside any other skill.

```bash
cp skills/paperclip-ops/references/companies.template.md skills/paperclip-ops/references/companies.md
```

> **Tip:** Find your company UUIDs with `npx paperclipai company list --json`.

Edit `companies.md` — replace every `<PLACEHOLDER>` with your real company IDs, issue prefixes, and agent rosters from your Paperclip dashboard.

This file is gitignored and won't be overwritten on updates. **Keep it current** — all skills use it as the single source of truth.

## 4. CLI Access

The `paperclipai` CLI uses its configured context profile and typically works from any directory — no special workspace path is required.

The `PAPERCLIP_CWD` env var is only needed if you run the example `.mjs` scripts directly (they use `execSync({ cwd })`). If you do need it:

```bash
# Option 1: Export in your shell profile
export PAPERCLIP_CWD=/path/to/your/paperclip/workspace

# Option 2: Pass inline when running a script
PAPERCLIP_CWD=/path/to/workspace node skills/paperclip-ops/examples/closeout-with-comment.mjs
```

## 5. Verify

Ask your assistant something like:

> "What's the status of [Your Company]?"

If the skill is loaded correctly, it will pull issues via `paperclipai` and return a status summary.

You can also verify the CLI directly:

```bash
npx paperclipai company list --json
```

## Updating

```bash
cd /path/to/paperclip-skills && git pull
```

Your `skills/paperclip-ops/references/companies.md` is gitignored and won't be touched.

## File Ownership

| File | Upstream-managed? | You edit? |
|------|:-:|:-:|
| `skills/*/SKILL.md` | Yes | No |
| `skills/*/references/*` | Yes | No |
| `skills/paperclip-ops/references/companies.template.md` | Yes | No |
| `skills/paperclip-ops/references/companies.md` | No (gitignored) | Yes |
| `skills/paperclip-ops/examples/*.mjs` | Yes | Copy then edit |
| `skills/paperclip-ops/runbooks/*` | Yes | No |
| `skills/paperclip-company-setup/runbooks/*` | Yes | No |
