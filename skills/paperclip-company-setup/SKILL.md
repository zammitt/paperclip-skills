---
name: paperclip-company-setup
description: Manage Paperclip company lifecycle — export companies as portable packages, import companies from templates or GitHub, delete companies, and run onboarding workflows. Use when the user asks to export a company, import a company from a template or repo, delete a company, set up a newly imported company, or validate a company template before import.
---

# Paperclip Company Setup

Manage the full lifecycle of Paperclip companies — export, import, delete, and onboarding — using the `paperclipai` CLI.

## Setup

**Requires:** The **paperclip-ops** skill for shared references (`companies.md`, `troubleshooting.md`).

**Company registry:** See `../paperclip-ops/references/companies.md` for company IDs and agent rosters.

## Required Capabilities

| Capability | What it does | Example tool names |
|------------|--------------|--------------------|
| **Shell execution** | Run `paperclipai` CLI commands | `Bash`, `exec`, `run_command`, `shell` |
| **File reading** | Load company registry, import packages, checklists | `Read`, `read`, `read_file`, `cat` |
| **File writing** | Update company registry after import/onboarding | `Write`, `write`, `write_file`, `create_file` |

## Critical Rules

1. **Company creation is dashboard-only.** There is no `company create` CLI command. Create companies in the Paperclip dashboard, then use CLI for post-creation setup.

2. **Delete is destructive and irreversible.** Requires BOTH `--yes` AND `--confirm <value>` where value matches the company ID or issue prefix. Always confirm with the user before running delete.

3. **Always run post-import onboarding.** An imported company needs: verified agent roster, registry entry in `../paperclip-ops/references/companies.md`, seed issue, and confirmed cadence. See `runbooks/new-company-setup.md`.

4. **Imported companies are forks.** Template improvements don't propagate. Re-importing can overwrite local agent tuning and custom routines. Track source template in the registry.

5. **Validate before importing.** Run through `references/import-package-checklist.md` before importing any template. A single validation failure is a reason to fix the package first.

## Core Commands

### Get Company Details

```bash
npx paperclipai company get <COMPANY_ID> --json
```

### Export Company

Export a company as a portable markdown package:

```bash
npx paperclipai company export <COMPANY_ID> --out ./export --json
```

Options:
- `--out <path>` (required): Output directory
- `--include <values>`: What to export (default: `company,agents`)
  - Values: `company`, `agents`, `projects`, `issues`, `tasks`, `skills`
- `--skills <values>`: Specific skill slugs to export
- `--projects <values>`: Specific project shortnames/IDs to export
- `--issues <values>`: Specific issue identifiers/IDs to export
- `--project-issues <values>`: Export issues from specific projects
- `--expand-referenced-skills`: Vendor skill contents instead of upstream refs

Full export example:
```bash
npx paperclipai company export <ID> --out ./full-export \
  --include company,agents,skills,projects,issues --json
```

### Import Company

Import from local path, GitHub URL, or GitHub shorthand:

```bash
# From local directory
npx paperclipai company import ./path/to/package --target new --json

# From GitHub repo
npx paperclipai company import owner/repo --target new --ref main --json

# From GitHub URL
npx paperclipai company import https://github.com/owner/repo --target new --json

# Into existing company
npx paperclipai company import ./path --target existing -C <COMPANY_ID> --json

# Dry-run (preview only)
npx paperclipai company import ./path --dry-run --json
```

Options:
- `--target <mode>`: `new` (create company) or `existing` (merge into existing)
- `-C, --company-id <id>`: Target company for `--target existing`
- `--new-company-name <name>`: Name override for `--target new`
- `--agents <list>`: Agent slugs to import, or `all` (default: `all`)
- `--collision <mode>`: `rename` (default), `skip`, or `replace`
- `--ref <value>`: Git ref for GitHub imports (branch, tag, commit)
- `--yes`: Skip confirmation prompt
- `--dry-run`: Preview without applying

### Delete Company

```bash
npx paperclipai company delete <SELECTOR> --yes --confirm <VALUE> --json
```

- `<SELECTOR>`: Company ID or issue prefix (e.g., `PAP`)
- `--yes` (required): Safety flag
- `--confirm <VALUE>` (required): Must match company ID or prefix
- `--by <mode>`: `auto` (default), `id`, or `prefix` — for disambiguating selectors

Example:
```bash
npx paperclipai company delete PAP --yes --confirm PAP --json
```

## Pre-Import Validation

Before importing, validate the package using `references/import-package-checklist.md`. Key gates:

- `.paperclip.yaml` is valid and complete
- Agent roster covers all needed roles
- Skills and routines are present and actionable
- No hardcoded credentials or environment-specific values
- Model selection is appropriate for work type

**If any gate fails**, fix the package before importing.

## Post-Import Onboarding

After importing, follow `runbooks/new-company-setup.md` § Path B:

1. Verify import: `company list --json` + `agent list -C <ID> --json`
2. Add to registry: `../paperclip-ops/references/companies.md`
3. Create seed issue with `--status todo`
4. Confirm operating cadence
5. Check model assignments
6. Verify external dependencies

## Template Drift

Once imported, a company is independent of its source template:

- Template improvements **do not propagate** to existing companies
- Re-importing **can overwrite** local agent tuning, custom routines, and quality gates
- Track source template name/version in `../paperclip-ops/references/companies.md` for drift assessment

Treat imported companies as forks — port template improvements manually and selectively.

## References

- `../paperclip-ops/references/companies.md` — company IDs and agent rosters
- `../paperclip-ops/references/troubleshooting.md` — error/fix pairs
- `references/import-package-checklist.md` — pre-import validation checklist
- `runbooks/new-company-setup.md` — onboarding workflow for both dashboard-created and imported companies

## Related Skills

- `paperclip-ops` — issue management, triage, status reviews
- `paperclip-approvals` — approval workflows
