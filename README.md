<div align="center">

<img src="./assets/logo.svg" alt="Token Usage Dashboard Logo" width="84" height="84" />

# Token Usage Dashboard

Real-time **MCP App** observability dashboard for **Antigravity** sessions, subagents, and swarm workers — tracking token consumption, cache hit rate, TTFT, streaming speed, latency, and active bursts.

<p>
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
</p>

<img src="./assets/demo.gif" alt="Token Usage Dashboard interactive demo using synthetic mock data" width="880" />

</div>

---

## Highlights

- **Interactive Antigravity MCP App (`aux_pane` & `global`)** — Renders natively inside Antigravity's side pane or fullscreen view via `ui://token-usage-dashboard/app.html` (`@modelcontextprotocol/ext-apps`), bundled into zero-runtime-dependency `dist/` artifacts.
- **Multi-Session Aggregation Picker** — Inspect one session, select arbitrary sessions, or click **All** to aggregate telemetry across workspaces. Supports real-time keyword filtering (by title or UUID), 6 sort modes (Updated, Created, Tokens, Calls, Steps, Title), and toggleable **Include pre-research subagents**.
- **Real-Time KPIs & In-Flight Telemetry** — Monitor total tokens, cache hit rate, non-cached tokens, output & thinking breakdown, 3-minute rolling burn rate (`tok/min`), active swarm workers, and live pulsing `IN-FLIGHT` LLM calls.
- **Adaptive Timeline & Latency Scatter Charts** — Auto-detects sparse activity bursts with one-click **Burst** jump pills, supports drag-brush horizontal zoom, `Ctrl/⌘ + wheel` zoom, exact HH:MM / HH:MM:SS range inputs, and rich per-call tooltips (TTFT, duration, `tok/s`, input, cache read, output).
- **Model & Swarm Worker Breakdown** — Compare model throughput (effective vs. streaming `tok/s`, median & P90 latency, median TTFT) and click any worker row to filter recent LLM calls in place.
- **Theme & Bilingual UI** — Automatically follows your Antigravity host theme and locale, with manual overrides (`Auto / Dark / Light` and `Auto / EN / 中文`) persisted locally.

## Installation

Install directly from GitHub using the Antigravity CLI:

```bash
agy plugin install https://github.com/MCDAW/token-usage-dashboard
```

Or install from a local clone:

```bash
git clone https://github.com/MCDAW/token-usage-dashboard.git
agy plugin install ./token-usage-dashboard
```

> **Note:** Prebuilt bundles (`dist/mcp-server.mjs` and `dist/app.html`) are committed in the repository so installation requires **zero build steps** and zero runtime `npm install`.

## Usage

Once installed and enabled, ask Antigravity using natural language or any suggested prompt:

- *"Open the Token Usage dashboard panel for this session"*
- *"Analyze token usage, cache hit rate, and model speed for the current session and its swarm workers"*
- *"Compare throughput and latency across models used in this session"*

Antigravity invokes `open_token_dashboard` to open the interactive MCP App in the side pane (`aux_pane`) or fullscreen view (`global`), or calls `get_session_metrics` / `list_sessions` for concise numerical answers directly in chat.

## MCP Tools

| Tool | Visibility | Description |
| :--- | :--- | :--- |
| `open_token_dashboard` | Model + App | Opens the MCP App (`aux_pane` / `global`). Supports optional `sessionId`, `sessionIds`, `all`, and `includeSubagents`. |
| `list_sessions` | Model + App | Lists local root Antigravity sessions with workspace titles, timestamps, family counts, and token totals. |
| `get_session_metrics` | Model + App | Returns structured KPIs, model comparisons, worker rollups, timeline buckets, and recent call telemetry. |
| `get_prefs` / `save_prefs` | App only | Reads and persists user UI preferences (`lang`, `theme`) inside `${PLUGIN_DATA}/prefs.json`. |

## Privacy & Local-Only Telemetry

- **100% Local Execution**: Reads Antigravity's local SQLite state and `.pb` trajectory files in read-only mode on your machine.
- **Zero External Requests**: The MCP server makes no network calls, and the bundled MCP App runs without external script, style, or font dependencies.

## Development

```bash
npm install
npm run build
```

`npm run build` uses `esbuild` (`scripts/build.mjs`) to bundle:
- `src/mcp-server.mjs` + `src/telemetry.mjs` → `dist/mcp-server.mjs`
- `src/app.template.html` + `src/app-client.js` → `dist/app.html`

## License

[MIT](./LICENSE) © [mcdaw](https://github.com/MCDAW)
