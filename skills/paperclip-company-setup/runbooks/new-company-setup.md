# New Company Setup

Post-creation setup for Paperclip companies. Covers both **dashboard-created** companies and **template/package imports**.

## When to Run

- New company created in Paperclip dashboard and needs registry onboarding
- Company imported from a template via `paperclipai company import`
- Existing company renamed/restructured and registry is stale
- User says "set up [Company] in the registry"

---

## Path A: Dashboard-Created Company

For companies created manually via the Paperclip dashboard (no template).

### Steps

1. **Gather company data:**
   ```bash
   npx paperclipai company list --json
   ```
   Note: company ID, name, issue prefix, board settings.

2. **Gather agent roster:**
   ```bash
   npx paperclipai agent list -C <COMPANY_ID> --json
   ```
   Note each agent's ID, name, role, status.

3. **Update registry** — add entry to `../paperclip-ops/references/companies.md` using the template format.

4. **Create seed issue** (if company is empty):
   ```bash
   npx paperclipai issue create --company-id <ID> \
     --title "Seed: initial scope and priorities" \
     --priority high --assignee-agent-id <CEO_ID> \
     --status todo --json
   ```

5. **Confirm operating cadence** — decide if the company runs on a daily triage cycle, weekly reviews, continuous, or custom cadence. Document in `../paperclip-ops/references/companies.md` notes.

6. **Verify** — confirm company lists correctly and seed issue exists.

7. **Log setup** in daily memory: company name, ID, launch date, agent count.

---

## Path B: Template/Package Import

For companies created from an import package via `paperclipai company import`.

### Pre-Import: Validate the Package

Before importing, run through `references/import-package-checklist.md`. Key gates:

- [ ] `.paperclip.yaml` is valid and complete
- [ ] Agent roster covers all needed roles
- [ ] Skills and routines are present and actionable
- [ ] Standards/quality gates included where needed
- [ ] No hardcoded credentials or environment-specific values
- [ ] External dependency gaps are documented
- [ ] Model selection is appropriate for the work type

**If any gate fails**, fix the package before importing. It's far easier to fix a template than to patch a live company.

### Import

```bash
npx paperclipai company import <path-to-package> --json
```

Capture the output — it contains the new company ID and import status.

### Post-Import: Onboarding Checklist

1. **Verify import results:**
   ```bash
   npx paperclipai company list --json
   npx paperclipai agent list -C <NEW_COMPANY_ID> --json
   ```
   Confirm: company exists, all agents imported, roles match template expectations.

2. **Capture in registry** — add to `../paperclip-ops/references/companies.md`:
   - Company ID
   - Issue prefix
   - Full agent roster (IDs, names, roles)
   - Source template name/version (for drift tracking)

3. **Create seed issue immediately** — an imported company with zero issues is idle:
   ```bash
   npx paperclipai issue create --company-id <ID> \
     --title "Seed: confirm setup and begin operations" \
     --priority high --assignee-agent-id <LEAD_AGENT_ID> \
     --status todo --json
   ```

4. **Confirm operating cadence** — verify the imported cadence matches expectations. Adjust if the template default doesn't fit your operational rhythm.

5. **Check model assignments** — confirm the default model is appropriate:
   - Formulaic/repetitive work → cost-efficient model
   - Strategic/creative work → higher-capability model
   - Override per-agent if needed via dashboard

6. **Verify external dependencies** — if the package documented required APIs, credentials, or services, confirm they're configured in the new company's environment.

7. **Log setup** in daily memory: company name, ID, source template, launch date, agent count, any config gaps remaining.

---

## Template Drift: What to Know

Once a company is imported from a template, it's **independent**. Key implications:

- **Template improvements don't propagate.** If the template gets better agent instructions or new routines, existing imported companies don't get those changes automatically.
- **Re-importing can overwrite local specialization.** If you re-import or replace a company from an updated template, any local customizations (agent tuning, custom routines, adjusted quality gates) may be lost.
- **Track the source.** Note the template name/version in `../paperclip-ops/references/companies.md` so you can assess drift later and decide whether to manually port improvements.

**Best practice:** Treat imported companies as forks. Port template improvements manually and selectively, preserving local specialization that works.

---

## Notes

- Don't rely on chat memory for IDs after the session — write them to the registry now
- If agents are added later, update the registry immediately
- If company is renamed, normalize the old name everywhere
