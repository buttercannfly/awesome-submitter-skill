#!/usr/bin/env node
/**
 * Audit GitHub awesome-list repositories for real PR merge velocity, backlog,
 * maintenance health, and AGENTS.md / auto-merge workflow support.
 * Zero npm dependencies — pure Node.js 18+ ESM.
 */

const API_BASE = 'https://api.github.com';

function median(nums) {
  if (!nums.length) return null;
  const sorted = nums.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? Number(sorted[mid].toFixed(1))
    : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1));
}

function buildHeaders(token) {
  const h = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'awesome-submitter-skill/1.0',
  };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function ghGet(apiPath, headers) {
  const res = await fetch(`${API_BASE}${apiPath}`, {
    headers,
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return { ok: false, status: res.status, data: null };
  return { ok: true, status: res.status, data: await res.json() };
}

async function auditRepo(slug, headers) {
  const [owner, repo] = slug.split('/');
  if (!owner || !repo) {
    return { repo: slug, error: 'Expected owner/repo format.' };
  }

  const infoRes = await ghGet(`/repos/${owner}/${repo}`, headers);
  if (!infoRes.ok || !infoRes.data) {
    return { repo: slug, error: `HTTP ${infoRes.status}` };
  }
  const info = infoRes.data;

  const [closedPrsRes, openPrsRes, agentsRes, workflowsRes] = await Promise.all([
    ghGet(`/repos/${owner}/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=20`, headers),
    ghGet(`/repos/${owner}/${repo}/pulls?state=open&per_page=100`, headers),
    ghGet(`/repos/${owner}/${repo}/contents/AGENTS.md`, headers),
    ghGet(`/repos/${owner}/${repo}/contents/.github/workflows`, headers),
  ]);

  const closedPrs = Array.isArray(closedPrsRes.data) ? closedPrsRes.data : [];
  const mergedPrs = closedPrs.filter((p) => Boolean(p.merged_at));
  const mergeDays = mergedPrs.map((p) => {
    const diff = (new Date(p.merged_at).getTime() - new Date(p.created_at).getTime()) / 86400000;
    return Math.max(0, diff);
  });

  const wfNames = Array.isArray(workflowsRes.data)
    ? workflowsRes.data.map((w) => String(w.name || '').toLowerCase())
    : [];
  const hasAutoMergeWorkflow = wfNames.some((n) =>
    /auto[-_]?merge|pr[-_]?submit|issue[-_]?submit|auto[-_]?accept/.test(n)
  );

  const openPrCount = Array.isArray(openPrsRes.data) ? openPrsRes.data.length : null;
  const daysSincePush = info.pushed_at
    ? Math.round((Date.now() - new Date(info.pushed_at).getTime()) / 86400000)
    : null;
  const medDays = median(mergeDays);

  let verdict = 'MODERATE';
  if (info.archived || info.disabled) {
    verdict = 'ARCHIVED';
  } else if (mergedPrs.length >= 10 && medDays !== null && medDays <= 3) {
    verdict = 'FAST_ACTIVE';
  } else if (hasAutoMergeWorkflow && (openPrCount === null || openPrCount < 50)) {
    verdict = 'FAST_ACTIVE';
  } else if (mergedPrs.length >= 5 && medDays !== null && medDays <= 7 && (openPrCount === null || openPrCount < 100)) {
    verdict = 'FAST_ACTIVE';
  } else if (
    (info.open_issues_count >= 250 && mergedPrs.length <= 3) ||
    (daysSincePush !== null && daysSincePush > 180)
  ) {
    verdict = 'STALE_BACKLOG';
  } else if (mergedPrs.length === 0 && closedPrs.length >= 5) {
    verdict = 'STALE_BACKLOG';
  }

  return {
    repo: info.full_name,
    stars: info.stargazers_count,
    archived: info.archived,
    open_issues_and_prs: info.open_issues_count,
    open_prs_sampled: openPrCount === 100 ? '100+' : openPrCount,
    recent_closed_checked: closedPrs.length,
    recent_merged: mergedPrs.length,
    median_merge_days: medDays,
    last_push: info.pushed_at ? info.pushed_at.slice(0, 10) : null,
    has_agents_md: agentsRes.ok,
    has_auto_merge_workflow: hasAutoMergeWorkflow,
    verdict,
  };
}

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const repos = args.filter((a) => !a.startsWith('--'));

if (!repos.length) {
  console.error('Usage: node scripts/audit-awesome-list.mjs [--json] <owner/repo> [...]');
  process.exit(2);
}

const headers = buildHeaders(process.env.GITHUB_TOKEN || '');
const results = [];
for (const r of repos) {
  results.push(await auditRepo(r, headers));
}

if (asJson) {
  console.log(JSON.stringify(results, null, 2));
} else {
  console.log('| Repo | Stars | Open (Issues+PRs) | Recent Merged | Median Days | Last Push | Auto-Merge WF | Verdict |');
  console.log('| --- | ---: | ---: | ---: | ---: | --- | :---: | --- |');
  for (const x of results) {
    if (x.error) {
      console.log(`| ${x.repo} | - | - | - | - | - | - | ERROR: ${x.error} |`);
    } else {
      console.log(
        `| ${x.repo} | ${x.stars} | ${x.open_issues_and_prs} | ${x.recent_merged}/${x.recent_closed_checked} | ${x.median_merge_days ?? '-'} | ${x.last_push ?? '-'} | ${x.has_auto_merge_workflow ? 'yes' : 'no'} | **${x.verdict}** |`
      );
    }
  }
}
