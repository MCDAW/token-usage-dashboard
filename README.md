# Token Usage Dashboard (`token-usage-dashboard`)

Real-time observability dashboard for Antigravity sessions, subagents, and Swarm workers.  
面向 Antigravity 会话、Subagent 与 Swarm Workers 的实时 Token 消耗与模型速度监控插件。

## Features / 功能特性

- **Multi-Select Session Picker / 多会话聚合与筛选**：
  - Search/filter by session title or UUID (`All`, `Current`, `Clear`, `Only`, `Selected only`).
  - Sort by **Updated time**, **Started time**, **Total tokens**, **DB size**, **Steps**, or **Name** (ascending/descending).
  - Auto-resolves any worker/subagent conversation to its root session and aggregates the entire family tree.
- **Adaptive Charts & Time-Range Controls / 自适应分片与交互式时间范围**：
  - Synchronized **Token Burn Trend** (adaptive `15s`–`6h` buckets) and **Per-Call Duration Scatter** charts.
  - Mouse drag-to-brush zoom, `Ctrl`/`Cmd + wheel` zoom, `Zoom +`/`-`/`Reset`, direct `From`/`To` datetime inputs, and automatic **Active Burst** quick-jump chips for wide-span sessions.
- **Model Speed & Latency Comparison / 模型耗时与速度对比**：
  - Tracks non-cached input, cache read & hit rate, output/thinking tokens, wall time, cumulative LLM compute time, Avg/P50/P90 call duration, TTFT, effective `tok/s`, and streaming `tok/s`.
- **Live In-Flight Telemetry / 实时进行中监控**：
  - Ticks active (`IN-FLIGHT`) calls live and calculates a rolling 3-minute burn rate (`tokens/min`).
- **Settings Popover (`⚙`) / 设置中心**：
  - **Theme / 主题**：`System` (`auto`), `Dark`, `Light`
  - **Language / 语言**：`System` (`auto`: Chinese for `zh*` locales, English otherwise), `简体中文`, `English`
  - **Scope / 范围**：Toggle inclusion of pre-research subagents (`browser`/`research`).
- **100% Local & Read-Only / 纯本地只读**：
  - Reads local Antigravity SQLite/JSONL telemetry (`conversation_summaries.db`, `conversations/<id>.db`, `transcript.jsonl`) with mtime+size caching. Zero outbound network requests.

## Installation / 安装方式

### Option 1: Antigravity CLI (Recommended)

```bash
agy plugin install https://github.com/MCDAW/token-usage-dashboard
```

### Option 2: Manual Global Plugin Install

Copy this repository into `~/.gemini/config/plugins/token-usage-dashboard`:

- Windows: `%USERPROFILE%\.gemini\config\plugins\token-usage-dashboard`
- macOS / Linux: `~/.gemini/config/plugins/token-usage-dashboard`

Antigravity discovers the plugin automatically (no restart required).

### Option 3: Standalone Mode (Outside Antigravity)

```bash
node --no-warnings sidecars/dashboard/main.mjs
```

Default standalone URL: `http://127.0.0.1:3848` (override with `PORT`).

## License

MIT License — see [LICENSE](./LICENSE).
