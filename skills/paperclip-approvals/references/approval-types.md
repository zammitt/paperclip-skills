# Approval Types

Reference for the approval types supported by Paperclip and their payload schemas.

## `hire_agent`

Request to hire (create) a new agent for the company.

**Typical payload:**
```json
{
  "agentName": "Designer",
  "role": "design",
  "model": "claude-sonnet-4-5-20250929",
  "rationale": "Need a dedicated design agent for the upcoming rebrand project"
}
```

**Who creates:** An existing agent (usually the CEO agent) who identifies a staffing need.

**Who decides:** Board member (human operator) with board access.

**Side effects on approval:** The requested agent is activated and available for work. If `requestedByAgentId` is set, the requesting agent is woken up to be notified.

**Common rejection reasons:**
- Budget constraints — the company can't afford another agent
- Role overlap — an existing agent already covers this function
- Timing — not needed right now, revisit later

## `approve_ceo_strategy`

Request for board approval of a strategic direction proposed by the CEO agent.

**Typical payload:**
```json
{
  "strategy": "Pivot from content creation to content curation",
  "rationale": "Content creation costs are 3x higher than curation with similar engagement metrics",
  "impact": "Will reduce monthly spend by ~40% while maintaining output quality"
}
```

**Who creates:** The CEO agent proposing a strategic change.

**Who decides:** Board member (human operator) with board access.

**Side effects on approval:** None automatic — the CEO agent is expected to act on the approved strategy.

**Common rejection reasons:**
- Insufficient data to support the proposal
- Strategy conflicts with company objectives
- Needs revision with more specific implementation details
