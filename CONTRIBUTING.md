# Contributing

Thanks for helping improve the Paperclip skills. Here's how to contribute.

## Troubleshooting Entries

If you hit a Paperclip CLI/API issue and figure out the fix:

1. Open `skills/paperclip-ops/references/troubleshooting.md`
2. Add an entry under the right section (CLI Errors, Workflow Issues, or API Quirks)
3. Follow the format:
   ```
   ### [Error or symptom]
   - **Context:** When this happens
   - **Cause:** Why
   - **Fix:** What to do
   ```
4. Keep entries atomic, platform-general, and free of private data (no company IDs, agent IDs, secrets, or internal URLs)

## Skill Improvements

Each skill lives in `skills/<name>/SKILL.md`. When updating a skill:

- **Critical Rules** — if you discover a new gotcha that affects all users, propose it as a new rule. Keep it to one sentence + one-line workaround.
- **Command examples** — if a command's flags or behavior differ from what's documented, fix the example. Include the actual error you saw so reviewers can verify.
- **Response formats** — if an API response shape doesn't match what's documented, update it with the actual structure.

## Runbooks and References

- Runbooks (`runbooks/`) are step-by-step operational playbooks. Keep steps numbered and concise.
- **Shared references** (`skills/paperclip-ops/references/`) — `companies.md`, `troubleshooting.md`, and `companies.template.md` live here and are used by all skills.
- **Skill-specific references** (`skills/<name>/references/`) — lookup docs scoped to one skill (checklists, API endpoint tables, etc.).
- If a runbook step is wrong or missing, fix it directly — don't add a separate "correction" note.

## Example Scripts

Example scripts in `skills/paperclip-ops/examples/` are meant to be copy-and-edit. When adding or updating one:

- Use placeholder constants (`<COMPANY_UUID>`, `<AGENT_UUID>`) with a guard that exits if they're not edited
- Always use `JSON.stringify()` for user-supplied strings to prevent shell injection
- Include a header comment with usage instructions

## What NOT to Commit

- `skills/paperclip-ops/references/companies.md` — gitignored, contains your local IDs
- Company-specific data, secrets, or internal URLs
- Large binaries or generated files

## Pull Requests

- One logical change per PR
- Test against a local Paperclip instance before submitting
- Include the error or behavior you observed in the PR description
