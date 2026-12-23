<div align="center">

<img src="./assets/logo.svg" alt="Token Usage Dashboard Logo" width="84" height="84" />

# Token Usage Dashboard

Compact real-time **MCP App** observability dashboard for **Antigravity** sessions, subagents, and swarm workers — tracking token consumption, cache hit rate, TTFT, streaming speed, and per-call latency.

<p>
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
</p>

<img src="./assets/demo.gif" alt="Token Usage Dashboard interactive demo using synthetic mock data" width="880" />

</div>

---

## Highlights

- **Interactive Antigravity MCP App (`aux_pane` & `global`)** — Renders natively inside Antigravity's side pane or fullscreen view via `ui://token-usage-dashboard/app.html` (`@modelcontextprotocol/ext-apps`), bundled into zero-runtime-dependency `dist/` artifacts.
- **Compact Side-by-Side Layout** — Designed to stay crisp even inside Antigravity's narrow `aux_pane`: 5-column KPI row, side-by-side **Token Burn Trend** & **Per-Call Duration** charts, and **Model Latency, Token & Throughput Comparison** directly below.
- **Global Top Time Frame Selector (`Today` Default)** — Defaults to **`Today`** (local midnight through live `now`), followed by **`15m`**, **`1h`**, **`24h`**, **`7d`**, **`All`**, and **`Custom`** date-time inputs. Changing the frame globally updates KPIs, charts, model comparisons, and scopes the table to only sessions active in that window.
- **Unified 3-Tier Scope & Calls Table (`Tree` vs `Plain`)** — Merges **Sessions → Workers/Subagents → Inline Live & Recent LLM Calls** into a single compact expandable table. Includes **1-click filter & sort pills** (zero dropdown menus), search, tri-state checkboxes, quick `Only` / `All` / `Current` / `Clear` actions, and an **`Auto-add new`** toggle (**ON** by default) so new sessions join metrics automatically.
- **Bounded High-Scale Telemetry** — Computes exact server-side timeline buckets and peak-preserving scatter sampling so even 75+ sessions and 15,000+ historical calls stay well below the 1 MiB MCP payload limit.
- **Theme & Bilingual UI** — Automatically follows your Antigravity host theme and locale, with manual overrides (`Auto / Dark / Light` and `Auto / EN / 中文`), preferred scope view (`Tree / Plain`), and `Auto-add new` persisted locally.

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
| `list_sessions` | Model + App | Lists root Antigravity sessions and nested member rollups, supporting `onlyActiveInWindow`, `windowSec`, `startTs`, and `endTs`. |
| `get_session_metrics` | Model + App | Returns structured KPIs, model comparisons, exact `timelineBuckets`, peak-sampled `callSeries` (when > 1,500 calls), and bounds (supports `excludeMemberIds`, `windowSec`, `startTs`/`endTs`). |
| `get_member_calls` | App only | Lazy-loads live & recent LLM calls for a single member inside the active time window (inline Tier-3 tree expansion). |
| `get_prefs` / `save_prefs` | App only | Reads and persists user UI preferences (`lang`, `theme`, `scopeView`, `autoAddNew`) inside `${PLUGIN_DATA}/prefs.json`. |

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
