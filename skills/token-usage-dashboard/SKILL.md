---
name: token-usage-dashboard
description: >-
  Open and use the Token Usage Dashboard UI panel for live monitoring of
  Antigravity session, subagent, and swarm worker token consumption, cache hit
  rates, TTFT, latency, and model throughput (with Chinese/English i18n).
---

# Token Usage Dashboard

This plugin provides a live side-pane web dashboard (`dashboard` sidecar) that
reads Antigravity's local session databases (`conversation_summaries.db`,
`conversations/<id>.db`, and `transcript.jsonl`) in read-only mode.

## Opening the Dashboard Panel

When the user wants to open or view the live Token Usage dashboard for the
current session (or any session), emit the one-click side-pane pill on its own
line (only when this plugin is enabled and running):

```markdown
[Token Usage](sidecar://token-usage-dashboard/dashboard/)
```

## Capabilities & Behavior

- **Automatic Session Resolution**: When opened from any conversation — whether
  a root coordinator, a swarm worker, or a subagent — the backend walks the
  parent chain in `conversation_summaries.db` to locate the root session and
  automatically aggregates the entire family tree.
- **Session Switching**: Users can switch to any recent root session from the
  dropdown or paste any session UUID in the header bar.
- **i18n Support**: Defaults to system language (`auto`: Chinese for `zh*`
  locales, English otherwise) and includes a header switcher for `简体中文` and
  `English`, persisted in sidecar preferences.
- **Metrics Exposed**:
  - Total tokens, non-cached tokens (`input + output`), cache read & hit rate,
    output & thinking tokens, and live 3-minute burn rate (`tokens/min`).
  - Per-model comparison: wall time, cumulative LLM compute time, Avg/P50/P90
    call latency, average TTFT wait, effective output `tok/s`, and streaming
    `tok/s`.
  - Per-worker breakdown, interactive 1-minute token burn chart, per-call
    latency scatter plot, and live in-flight call tracker.
