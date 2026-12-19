---
name: awesome-submitter
description: Discover active, low-backlog GitHub awesome lists for an open-source project or tool, audit real PR merge velocity and admission rules before submitting, draft compliant Issue/PR payloads, and avoid dead queues or policy traps. Activate when a user wants to promote or submit a GitHub repo, MCP server, Agent Skill, CLI tool, SaaS, or browser game to awesome lists.
---

# Awesome Submitter Skill

An ethical, evidence-first workflow for submitting open-source projects to GitHub **awesome lists** without wasting PRs on abandoned 7,000-PR queues or violating maintainer rules.

## 5-Step Workflow

### Step 1: Discover Relevant Lists
Search GitHub for topic-matched lists (`awesome-<niche>`). Prefer lists updated within the last 90 days. Check [`references/active-directories.json`](./references/active-directories.json) for a curated starting list of active, fast-moving directories across MCP, SEO/GEO, AI Skills, DevTools, Chrome extensions, SaaS, and Games.

### Step 2: Audit Real Merge Velocity (NEVER Skip!)
Run the bundled zero-dependency auditor against your candidate lists before drafting anything:

```bash
node scripts/audit-awesome-list.mjs owner1/repo1 owner2/repo2 owner3/repo3
```

Verdicts:
- `FAST_ACTIVE` — Recent PRs are actually being merged (or automated CI handles valid submissions) with low backlog.
- `MODERATE` — Merging happens, expect days to a few weeks.
- `STALE_BACKLOG` — High open PR count with near-zero recent merges; skip unless you specifically want a long-shot listing.
- `ARCHIVED` — Read-only; skip.

### Step 3: Read Rules & Hard Gates
Always fetch the target repo's `CONTRIBUTING.md`, `AGENTS.md`, or `README.md` submission section and verify:
- Repository age & minimum star count requirements (if any)
- Active maintenance window (many lists require a push within the last 180 days)
- Open-source license requirement
- Self-promotion / affiliation disclosure rules (some lists ban unsolicited self-promotion outright — respect them and skip!)
- Exact format (single JSON file vs alphabetical Markdown bullet vs Issue Form)

### Step 4: Confirm With User Before External Actions
Never silently star repositories, fork repos, or open external PRs/Issues without explicit user confirmation:
1. Present the audited target table (backlog, verdict, hard gates, exact proposed entry text).
2. Explicitly note if any target asks for a Star, backlink, or manual review form so the user can decide.
3. Never attempt to bypass CAPTCHAs, prompt-injection traps, or maintainer anti-bot rules.

### Step 5: Submit Cleanly & Follow Up
- For **CI-curated directories**, run pre-flight validation first (live HTTPS URL, non-archived/non-fork, neutral 15–260 char summary without marketing hype).
- After submitting, track Issue/PR status and handle `/recheck` commands only after resolving any CI feedback.
