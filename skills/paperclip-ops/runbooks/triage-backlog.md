# Triage Backlog

Move stale or newly-created `backlog` issues to `todo` so agents pick them up.

## When to Run

- Backlog has grown and nothing is moving
- After bulk intake that created issues in backlog
- User says "triage the backlog" or "move everything to todo"

## Steps

1. **List backlog:** run `npx paperclipai issue list -C <ID> --json`, filter to `status == 'backlog'`
2. **Decide scope:** move all, or filter by unassigned/priority/age
3. **Execute:**
   - 1–4 issues: individual `issue update <UUID> --status todo` commands
   - 5+ issues: generate a `.mjs` script and run with Node (see `examples/bulk-triage-todo.mjs`)
4. **Skip board-owned:** issues with `assigneeUserId: local-board` need human action — flag, don't move
5. **Verify:** re-list and confirm counts shifted
6. **Report:** how many moved, how many remain, any errors

## Notes

- Don't leave issues unassigned in `todo` — agents need a clear owner
- If assignment is missing, assign an appropriate agent from `references/companies.md` before or after moving
