# Bulk Issue Intake

File a batch of findings as Paperclip issues from any source — user feedback, QA notes, a review, or external input.

## When to Run

- You have 5+ findings to file
- Findings are already identified and categorized
- User says "file these findings in [Company]"

## Steps

1. **Categorize:** group into 🐛 Bugs, ⚠️ UX Issues, 💡 Suggestions
2. **Prioritize:** assign priority (critical/high/medium/low) per item
3. **Assign agents:** look up appropriate agent by role from `references/companies.md`
4. **Confirm with user** before mass-filing (unless blanket approval given)
5. **Generate bulk-create script** and write it to disk (see `examples/bulk-create-issues.mjs` for the pattern)
6. **Run with Node** and capture created identifiers
7. **Report results:** list created issue IDs and any failures

## Agent Assignment by Role

| Role | Typical scope |
|------|--------------|
| Web Designer | CSS, layout, mobile UX, visual polish |
| Software Engineer | Backend logic, routing, component wiring |
| Founding Engineer | New features, architecture |
| QA Engineer | QA passes, regression verification |
| Content Writer | Content quality, copy |

Adapt to your actual roster in `references/companies.md`.

## Notes

- Default all new actionable work to `--status todo`
- Normalize messy titles/descriptions before creating issues
- Use Node scripts for batch filing — shell loops break on special characters
