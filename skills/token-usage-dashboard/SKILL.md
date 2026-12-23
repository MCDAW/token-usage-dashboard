---
name: token-usage-dashboard
description: Open and use the interactive Token Usage Dashboard MCP App in the Antigravity side pane or inspect live session, subagent, and swarm worker token telemetry, cache hit rates, TTFT, latency, and model throughput.
---

# Token Usage Dashboard (MCP App)

Use the `token-usage-dashboard` MCP App tools to open the interactive telemetry dashboard inside Antigravity or query structured token metrics directly.

## Available MCP Tools

1. **`open_token_dashboard`** — Opens the interactive Token Usage Dashboard UI (`ui://token-usage-dashboard/app.html`, available in the side pane `aux_pane` or fullscreen `global` view).
   - Optional arguments:
     - `sessionId` (string): Pre-select a specific Antigravity conversation/session UUID.
     - `sessionIds` (string[]): Pre-select multiple session UUIDs to aggregate.
     - `all` (boolean): Aggregate across all local sessions.
     - `includeSubagents` (boolean, default `true`): Include descendant subagents and swarm workers.
   - Always invoke with `{}` when the user simply asks to open or check the token dashboard so it opens on the most recent active session.

2. **`list_sessions`** — Lists local root Antigravity sessions with nested member rollups, workspace titles, timestamps, and user display preferences.
   - Optional arguments: `includeSubagents`, `onlyActiveInWindow`, `windowSec`, `startTs`, `endTs`.

3. **`get_session_metrics`** — Returns compact structured metrics (summary KPIs, cache hit rate, model breakdown, exact `timelineBuckets`, in-flight calls, and bounded `callSeries`) for text analysis without opening the UI.
   - Optional arguments:
     - `id` (string): Single session UUID.
     - `ids` (string): Comma-separated session UUIDs or `"all"`.
     - `includeSubagents` (boolean, default `true`).
     - `excludeMemberIds` (string[]): Child member conversation IDs to exclude.
     - `windowSec` (number) / `startTs` & `endTs` (number): Global time frame filter (omit `endTs` for live Today start).

## Recommended Workflow

- When the user asks to **open**, **show**, or **monitor** token usage, latency, cache hit rate, or swarm worker throughput: call `open_token_dashboard` immediately.
- When the user asks a **specific numeric question** (e.g. "how many tokens did this session use?" or "which model had the lowest TTFT?"), call `get_session_metrics` (with `{}` for the latest session or `{ ids: "all" }` for overall totals) and answer concisely from the structured result.
- Note: All telemetry is read strictly read-only from local Antigravity state on the user's machine; nothing is uploaded externally.
