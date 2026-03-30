# paperclip-skills

Agent skills for managing [Paperclip](https://paperclip.ing) AI companies through chat. Works with any LLM platform that supports skill-based tool use (Claude Code, OpenClaw, custom agent frameworks, etc.).

## Skills

This repo contains eight focused skills. Each loads independently — your LLM only pays the token cost for the skill it actually needs.

| Skill | What it does | Triggers |
|-------|-------------|----------|
| **[paperclip-ops](skills/paperclip-ops/SKILL.md)** | Issue management, triage, status reviews, bulk operations. Also provides shared references (`companies.md`, `troubleshooting.md`) used by all other skills. | "create an issue", "triage the backlog", "what's the status?" |
| **[paperclip-agents](skills/paperclip-agents/SKILL.md)** | Agent lifecycle, config, runtime state, org chart | "pause the engineer", "what's the designer doing?", "show org chart" |
| **[paperclip-approvals](skills/paperclip-approvals/SKILL.md)** | Approval workflows — approve, reject, request revision | "show pending approvals", "approve the hiring request" |
| **[paperclip-costs](skills/paperclip-costs/SKILL.md)** | Cost analysis, budget management, spending breakdowns | "how much has the engineer spent?", "are we over budget?" |
| **[paperclip-company-setup](skills/paperclip-company-setup/SKILL.md)** | Company export, import, delete, onboarding | "export a company as a backup", "import this template" |
| **[paperclip-projects](skills/paperclip-projects/SKILL.md)** | Project and goal management, workspaces | "create a project", "set a company goal", "assign a project lead" |
| **[paperclip-routines](skills/paperclip-routines/SKILL.md)** | Routine management, webhook triggers, scheduled tasks | "set up a daily triage routine", "create a webhook trigger" |
| **[paperclip-company-report](skills/paperclip-company-report/SKILL.md)** | Board-style status reports and deltas | "show the board report", "what changed since last update" |

## Routing Examples

| You say | Skill used |
|---------|-----------|
| "Create a bug for the broken nav" | paperclip-ops |
| "Triage the backlog" | paperclip-ops |
| "What's the status?" | paperclip-ops |
| "Close out ISSUE-42 with a note about the fix" | paperclip-ops |
| "Pause the engineer agent" | paperclip-agents |
| "What's the designer doing right now?" | paperclip-agents |
| "Show the org chart" | paperclip-agents |
| "Show me pending approvals" | paperclip-approvals |
| "Approve the hiring request for a designer" | paperclip-approvals |
| "How much has the engineer spent this month?" | paperclip-costs |
| "Are we over budget?" | paperclip-costs |
| "Export a company as a backup" | paperclip-company-setup |
| "Import this company template" | paperclip-company-setup |
| "Create a project for the redesign" | paperclip-projects |
| "Set a company goal for Q2" | paperclip-projects |
| "Set up a daily triage routine" | paperclip-routines |
| "Show the board report" | paperclip-company-report |

## Install

The easiest way to install is to send this repo to your tool (Claude Code, OpenClaw, etc.) and say "install this skill." It will handle cloning, registration, and setup.

For manual installation, see [install.md](install.md). Short version:

1. Clone into your platform's skill directory
2. Register the skills you need (each is a subdirectory under `skills/`)
3. Copy `skills/paperclip-ops/references/companies.template.md` → `companies.md` (same folder) and fill in your data
4. Verify with: "what's the status of [Company]?"

> **Note:** All skills depend on **paperclip-ops** for shared references (`companies.md`, `troubleshooting.md`). Always install paperclip-ops alongside any other skill.

## Repo Structure

```
paperclip-skills/
├── skills/
│   ├── paperclip-ops/              # Issue management & triage (+ shared references)
│   │   ├── SKILL.md
│   │   ├── references/
│   │   │   ├── companies.template.md   # Starter template
│   │   │   ├── companies.md            # Your company data (gitignored)
│   │   │   ├── troubleshooting.md      # Error/fix pairs
│   │   ├── runbooks/
│   │   └── examples/
│   ├── paperclip-agents/           # Agent lifecycle & config
│   │   └── SKILL.md
│   ├── paperclip-approvals/        # Approval workflows
│   │   ├── SKILL.md
│   │   └── references/
│   ├── paperclip-costs/            # Cost & budget analysis
│   │   ├── SKILL.md
│   │   └── references/
│   ├── paperclip-company-setup/    # Company lifecycle
│   │   ├── SKILL.md
│   │   ├── references/
│   │   └── runbooks/
│   ├── paperclip-projects/         # Projects & goals
│   │   └── SKILL.md
│   ├── paperclip-routines/         # Routines & triggers
│   │   ├── SKILL.md
│   │   └── references/
│   └── paperclip-company-report/   # Board-style status reports
│       ├── SKILL.md
│       └── scripts/
├── install.md
└── LICENSE
```

## License

MIT — see [LICENSE](LICENSE).
