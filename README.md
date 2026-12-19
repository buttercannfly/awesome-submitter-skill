# awesome-submitter-skill

An Agent Skill (`SKILL.md`) for Claude Code, Codex, Cursor, Copilot, and Antigravity that helps developers **audit real PR merge velocity on GitHub awesome lists before submitting** — avoiding 7,000-PR dead queues, archived repos, and anti-self-promotion rejections.

## Install

Copy this folder into your agent's skills directory (for example `~/.claude/skills/awesome-submitter/` or `.claude/skills/awesome-submitter/`).

## Included CLI Utility (Zero Dependencies)

```bash
node scripts/audit-awesome-list.mjs \
  TensorBlock/awesome-mcp-servers \
  Sagargupta16/awesome-mcp-servers \
  punkpeye/awesome-mcp-servers \
  buttercannfly/awesome-mcp-servers
```

Outputs a Markdown table (or `--json`) showing stars, open issues/PRs, recent merged PRs, median merge time in days, last push date, `has_auto_merge_workflow`, and an honest verdict (`FAST_ACTIVE`, `MODERATE`, `STALE_BACKLOG`, `ARCHIVED`).

## Ethical Guardrails

- Always checks `CONTRIBUTING.md` / `AGENTS.md` before drafting submissions.
- Explicitly asks user confirmation before starring repos or opening external PRs/Issues.
- Discloses self-submission / affiliation clearly.
- Never attempts to bypass CAPTCHAs or prompt-injection checks.

## License

MIT © 2026 [buttercannfly](https://github.com/buttercannfly)
