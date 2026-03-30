#!/usr/bin/env node

// company-report.mjs — Board-level status reports for Paperclip companies.
// Pulls live data from the Paperclip CLI and API. No external dependencies.
//
// Usage:
//   node company-report.mjs --company "<name or ID>"   Report for one company
//   node company-report.mjs --list                      List available companies
//   node company-report.mjs --all                       Report for all companies

import { execFileSync } from 'node:child_process';

const API_BASE = process.env.PAPERCLIP_API_URL || 'http://127.0.0.1:3100';

// --- Helpers ---

function cli(args) {
  try {
    const raw = execFileSync('npx', ['paperclipai', ...args, '--json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      ...(process.env.PAPERCLIP_CWD ? { cwd: process.env.PAPERCLIP_CWD } : {}),
    });
    const clean = raw
      .split('\n')
      .filter(l => !l.startsWith('npm warn') && !l.startsWith('npm notice'))
      .join('\n');
    return JSON.parse(clean);
  } catch (e) {
    const msg = e.stderr?.toString().trim() || e.stdout?.toString().trim() || e.message;
    throw new Error(`CLI failed (paperclipai ${args[0]} ${args[1] || ''}): ${msg}`);
  }
}

function api(path) {
  try {
    const raw = execFileSync('curl', ['-sf', `${API_BASE}${path}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function arg(name) {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const next = process.argv[i + 1];
  if (!next || next.startsWith('-')) return null;
  return next;
}

function hasFlag(name) {
  return process.argv.includes(name);
}

function sign(n) {
  return n > 0 ? `+${n}` : `${n}`;
}

function daysAgo(isoDate) {
  if (!isoDate) return Infinity;
  return (Date.now() - new Date(isoDate).getTime()) / (24 * 60 * 60 * 1000);
}

// --- Data fetching ---

function listCompanies() {
  return cli(['company', 'list']);
}

function resolveCompany(query, companies) {
  const q = query.toLowerCase();

  // UUID match
  const byId = companies.find(c => c.id === query);
  if (byId) return byId;

  // Exact name match (case-insensitive)
  const byName = companies.find(c => c.name.toLowerCase() === q);
  if (byName) return byName;

  // Issue prefix match
  const byPrefix = companies.find(c => c.issuePrefix?.toLowerCase() === q);
  if (byPrefix) return byPrefix;

  // Partial name match
  const byPartial = companies.find(c => c.name.toLowerCase().includes(q));
  if (byPartial) return byPartial;

  return null;
}

function getIssues(companyId) {
  try { return cli(['issue', 'list', '-C', companyId]); }
  catch { return []; }
}

function getAgents(companyId) {
  try { return cli(['agent', 'list', '-C', companyId]); }
  catch { return []; }
}

function getDashboard(companyId) {
  try { return cli(['dashboard', 'get', '-C', companyId]); }
  catch { return null; }
}

function getCostSummary(companyId) {
  return api(`/api/companies/${companyId}/costs/summary`);
}

// --- Report generation ---

function generateReport(company) {
  const { id, name } = company;

  const issues = getIssues(id);
  const agents = getAgents(id);
  const dashboard = getDashboard(id);
  const costs = getCostSummary(id);

  // --- Issue stats ---
  const statusCounts = {};
  for (const issue of issues) {
    const s = issue.status || 'unknown';
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  }
  const total = issues.length;
  const done = statusCounts.done || 0;
  const inProgress = statusCounts.in_progress || 0;
  const inReview = statusCounts.in_review || 0;
  const blocked = statusCounts.blocked || 0;
  const todo = statusCounts.todo || 0;
  const backlog = statusCounts.backlog || 0;
  const cancelled = statusCounts.cancelled || 0;

  // --- Agent stats ---
  const agentStatusCounts = {};
  for (const a of agents) {
    const s = a.status || 'unknown';
    agentStatusCounts[s] = (agentStatusCounts[s] || 0) + 1;
  }
  const agentBreakdown = Object.entries(agentStatusCounts)
    .map(([s, n]) => `${n} ${s}`)
    .join(', ');

  // --- Open priorities (sorted by urgency) ---
  const statusOrder = { in_progress: 0, blocked: 1, in_review: 2, todo: 3, backlog: 4 };
  const openIssues = issues
    .filter(i => !['done', 'cancelled'].includes(i.status))
    .sort((a, b) => (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99));

  // --- Recently completed (newest first) ---
  const completedIssues = issues
    .filter(i => i.status === 'done')
    .sort((a, b) => new Date(b.completedAt || b.updatedAt) - new Date(a.completedAt || a.updatedAt))
    .slice(0, 10);

  // --- Board attention items ---
  const blockedIssues = issues.filter(i => i.status === 'blocked');
  const staleIssues = issues.filter(i => i.status === 'todo' && daysAgo(i.updatedAt) > 7);
  const unassigned = openIssues.filter(i => !i.assigneeAgentId && !i.assigneeUserId);

  // --- Weekly activity (from issue timestamps) ---
  const createdThisWeek = issues.filter(i => daysAgo(i.createdAt) <= 7).length;
  const completedThisWeek = issues.filter(i =>
    i.status === 'done' && daysAgo(i.completedAt || i.updatedAt) <= 7
  ).length;

  // --- Cost ---
  let spendStr = 'unavailable';
  if (costs?.spendCents != null) {
    spendStr = `$${(costs.spendCents / 100).toFixed(2)}`;
  } else if (dashboard?.costs?.monthSpendCents != null) {
    spendStr = `$${(dashboard.costs.monthSpendCents / 100).toFixed(2)}`;
  }
  let budgetStr = null;
  if (costs?.budgetCents) {
    budgetStr = `$${(costs.budgetCents / 100).toFixed(2)}`;
  } else if (dashboard?.costs?.monthBudgetCents) {
    budgetStr = `$${(dashboard.costs.monthBudgetCents / 100).toFixed(2)}`;
  }

  // --- Format output ---
  const out = [];
  const today = new Date().toISOString().slice(0, 10);

  out.push(`# ${name} — Board Status`);
  out.push(`Generated: ${today}`);
  out.push('');

  // Snapshot
  out.push('## Snapshot');
  out.push(`- Total issues: ${total}`);
  const parts = [`Done: ${done}`, `In Progress: ${inProgress}`];
  if (inReview) parts.push(`In Review: ${inReview}`);
  parts.push(`Blocked: ${blocked}`, `Todo: ${todo}`);
  if (backlog) parts.push(`Backlog: ${backlog}`);
  if (cancelled) parts.push(`Cancelled: ${cancelled}`);
  out.push(`- ${parts.join(' | ')}`);
  out.push(`- Agents: ${agents.length}${agentBreakdown ? ` (${agentBreakdown})` : ''}`);
  out.push(`- Monthly spend: ${spendStr}${budgetStr ? ` of ${budgetStr} budget` : ''}`);
  out.push('');

  // Open Priorities
  out.push('## Open Priorities');
  if (openIssues.length === 0) {
    out.push('- None');
  } else {
    for (const issue of openIssues.slice(0, 15)) {
      const agent = issue.assigneeAgentId
        ? agents.find(a => a.id === issue.assigneeAgentId)?.name || 'assigned'
        : 'unassigned';
      out.push(`- **${issue.identifier}** [${issue.status}] ${issue.title} — ${agent}`);
    }
    if (openIssues.length > 15) {
      out.push(`- ... and ${openIssues.length - 15} more open issues`);
    }
  }
  out.push('');

  // Recently Completed
  out.push('## Recently Completed');
  if (completedIssues.length === 0) {
    out.push('- None');
  } else {
    for (const issue of completedIssues) {
      const date = (issue.completedAt || issue.updatedAt || '').slice(0, 10);
      out.push(`- **${issue.identifier}** ${issue.title}${date ? ` (${date})` : ''}`);
    }
  }
  out.push('');

  // Agent Status
  if (agents.length > 0) {
    out.push('## Agent Status');
    for (const agent of agents) {
      out.push(`- ${agent.name}: ${agent.status}${agent.role ? ` (${agent.role})` : ''}`);
    }
    out.push('');
  }

  // Board Attention
  const attention = [];
  if (blockedIssues.length > 0) {
    attention.push(`- ${blockedIssues.length} blocked issue(s) need unblocking`);
  }
  if (staleIssues.length > 0) {
    attention.push(`- ${staleIssues.length} issue(s) stale (todo >7 days with no update)`);
  }
  if (unassigned.length > 0) {
    attention.push(`- ${unassigned.length} open issue(s) unassigned`);
  }
  if (dashboard?.pendingApprovals) {
    attention.push(`- ${dashboard.pendingApprovals} pending approval(s)`);
  }
  if (attention.length > 0) {
    out.push('## Board Attention');
    out.push(...attention);
    out.push('');
  }

  // Weekly Activity
  out.push('## Weekly Activity');
  out.push(`- Created this week: ${createdThisWeek}`);
  out.push(`- Completed this week: ${completedThisWeek}`);
  out.push(`- Net change: ${sign(createdThisWeek - completedThisWeek)} open`);

  return out.join('\n');
}

// --- Main ---

function main() {
  if (hasFlag('--help') || hasFlag('-h')) {
    console.log('Usage:');
    console.log('  company-report.mjs --company "<name or ID>"   Report for one company');
    console.log('  company-report.mjs --list                      List available companies');
    console.log('  company-report.mjs --all                       Report for all companies');
    console.log('');
    console.log('Environment:');
    console.log('  PAPERCLIP_API_URL   API base URL (default: http://127.0.0.1:3100)');
    console.log('  PAPERCLIP_CWD       Working directory for CLI commands');
    process.exit(0);
  }

  if (hasFlag('--list') || hasFlag('-l')) {
    const companies = listCompanies();
    if (companies.length === 0) {
      console.log('No companies found.');
      process.exit(0);
    }
    console.log('Available companies:\n');
    for (const c of companies) {
      console.log(`  ${c.name}  ${c.id}  [${c.issuePrefix || '—'}]`);
    }
    process.exit(0);
  }

  if (hasFlag('--all') || hasFlag('-a')) {
    const companies = listCompanies();
    if (companies.length === 0) {
      console.error('No companies found.');
      process.exit(1);
    }
    const reports = [];
    for (const company of companies) {
      try {
        reports.push(generateReport(company));
      } catch (e) {
        reports.push(`# ${company.name} — Error\n\nFailed to generate report: ${e.message}`);
      }
    }
    console.log(reports.join('\n\n---\n\n'));
    process.exit(0);
  }

  const companyQuery = arg('--company') || arg('-c');
  if (!companyQuery) {
    console.error('Usage:');
    console.error('  company-report.mjs --company "<name or ID>"');
    console.error('  company-report.mjs --list');
    console.error('  company-report.mjs --all');
    console.error('');
    console.error('Run with --help for more info.');
    process.exit(1);
  }

  const companies = listCompanies();
  const company = resolveCompany(companyQuery, companies);
  if (!company) {
    console.error(`Company not found: "${companyQuery}"`);
    console.error('Run with --list to see available companies.');
    process.exit(1);
  }

  console.log(generateReport(company));
}

main();
