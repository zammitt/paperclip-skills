# Import Package Validation Checklist

Pre-import checklist for evaluating a Paperclip company template/package before running `paperclipai company import`. Run through every section; a single ❌ is a reason to fix the package before importing.

## Package Structure

- [ ] `.paperclip.yaml` exists at package root with valid schema
- [ ] Each agent listed in `.paperclip.yaml` has a corresponding `AGENTS.md` (or equivalent agent config)
- [ ] Skill files referenced in the package exist and are non-empty
- [ ] Routine/cadence definitions are present (if the company type requires scheduled work)
- [ ] Standards or quality-gate files are included where compliance matters (e.g., content companies, regulated domains)
- [ ] No stale placeholder content (`TODO`, `FIXME`, `<PLACEHOLDER>`) in committed files

## Agent Roster

- [ ] Every role needed for the company's mission is represented (e.g., engineer, QA, content, design)
- [ ] Agent names and roles are descriptive (not generic like "Agent 1")
- [ ] No duplicate roles unless intentionally multi-staffed
- [ ] Per-agent `AGENTS.md` files describe the agent's scope, responsibilities, and boundaries

## Skills & Capabilities

- [ ] Skills listed in the package cover the company's core workflows
- [ ] No orphan skill references (skills mentioned in config but missing from the package)
- [ ] Skill instructions are actionable (not just descriptions — agents need to know *how* to execute)

## Routines & Cadence

- [ ] Operating cadence is defined (e.g., daily triage, weekly review, continuous)
- [ ] Cadence is appropriate for the work type (formulaic work → tighter cadence; strategic work → looser)
- [ ] Routines don't conflict or overlap in ways that would create duplicate work

## Standards & Quality Gates

- [ ] Required quality standards are documented (if applicable)
- [ ] Compliance rules are present for regulated or public-facing outputs
- [ ] Review/approval gates are defined where human oversight is expected

## External Dependencies

- [ ] Any external services, APIs, or credentials the company needs are documented
- [ ] Config gaps are identified (e.g., "requires API key for X — set after import")
- [ ] No hardcoded credentials, URLs, or environment-specific values in the package

## Model Selection

- [ ] Default model assignment is appropriate for the work type:
  - Formulaic/repetitive work → cost-efficient model
  - Strategic/creative work → higher-capability model
- [ ] Model overrides per agent are documented if different agents need different models

## Privacy & Portability

- [ ] No real company IDs, user IDs, or internal URLs in the package
- [ ] No private data that would leak if the package were shared
- [ ] Package works as a standalone import — no implicit dependencies on the exporter's environment
