<div align="center">

<img src="./assets/logo.svg" alt="Token Usage Dashboard Logo" width="84" height="84" />

# Token Usage Dashboard

面向 **Antigravity** 会话、子代理与 Swarm Worker 的实时 **MCP App** 可观测性面板 —— 追踪 Token 消耗、缓存命中率、TTFT、流式生成速度、单次延迟及活跃波次。

<p>
  <a href="./README.md">English</a> | <strong>简体中文</strong>
</p>

<img src="./assets/demo.gif" alt="Token Usage Dashboard 功能演示动图（使用模拟数据）" width="880" />

</div>

---

## 核心特性

- **原生 Antigravity MCP App（`aux_pane` 与 `global`）** — 通过 `ui://token-usage-dashboard/app.html`（基于 `@modelcontextprotocol/ext-apps`）直接在 Antigravity 侧边栏或全屏视图中渲染，并将服务端与前端均打包为零运行时依赖的 `dist/` 产物。
- **多会话聚合选择器** — 支持单选、任意多选或一键 **全部** 聚合查看多个会话指标；支持按标题/UUID 实时搜索过滤、6 种排序方式（更新时间、创建时间、Token 数、调用数、步数、名称），以及按需切换是否包含前置调研子代理。
- **实时 KPI 与在途调用监控** — 展示总 Token、缓存命中率、非缓存 Token、输出与思考 Token 占比、最近 3 分钟燃烧速率（`tok/min`）、活跃 Swarm Worker 数量以及带动态计时脉冲的 `IN-FLIGHT` 在途请求。
- **自适应时序与单次延迟图表** — 自动识别稀疏时间轴中的活跃波次并生成一键 **波次** 跳转标签；支持图表拖拽框选时间缩放、`Ctrl/⌘ + 滚轮` 缩放、精确 HH:MM / HH:MM:SS 时间输入以及悬浮 Tooltip 详情（TTFT、总耗时、`tok/s`、输入/缓存/输出）。
- **模型对比与 Worker 联动过滤** — 横向对比各模型有效速度与流式速度、平均/中位/P90 耗时与 TTFT；点击 Worker 表格任意一行即可就地筛选下方最近 LLM 调用明细。
- **主题与双语自适应** — 默认跟随 Antigravity 宿主主题与语言环境，同时支持在设置面板中手动切换（`跟随系统 / 深色 / 浅色` 与 `自动 / 中文 / EN`）并持久化保存。

## 安装方式

使用 Antigravity CLI 直接从 GitHub 安装：

```bash
agy plugin install https://github.com/MCDAW/token-usage-dashboard
```

或从本地克隆目录安装：

```bash
git clone https://github.com/MCDAW/token-usage-dashboard.git
agy plugin install ./token-usage-dashboard
```

> **说明：** 仓库已提交编译好的 `dist/mcp-server.mjs` 与 `dist/app.html`，安装即用，**无需**额外执行构建或安装运行时依赖。

## 使用方法

安装并启用插件后，可直接在对话中向 Antigravity 发送自然语言指令或推荐提示词：

- *"打开当前会话的 Token 消耗监控面板"*
- *"分析当前会话及其 Swarm Worker 的 Token 消耗、缓存命中率和模型速度"*
- *"对比本次会话中不同模型的吞吐量与响应延迟"*

Antigravity 会调用 `open_token_dashboard` 在侧边栏（`aux_pane`）或全屏视图（`global`）打开交互式仪表盘；当您仅询问具体统计数值时，也可通过 `get_session_metrics` / `list_sessions` 直接在对话中给出精确回答。

## MCP 工具列表

| 工具名 | 可见范围 | 说明 |
| :--- | :--- | :--- |
| `open_token_dashboard` | 模型 + 应用 | 打开交互式 MCP App 面板（支持 `sessionId`、`sessionIds`、`all`、`includeSubagents` 可选参数）。 |
| `list_sessions` | 模型 + 应用 | 列出本地根会话列表，包含工作区标题、时间戳、成员规模与总 Token 统计。 |
| `get_session_metrics` | 模型 + 应用 | 返回结构化 KPI、模型对比、Worker 汇总、时间分片及最近调用明细。 |
| `get_prefs` / `save_prefs` | 仅应用内 | 读取与保存用户在 `${PLUGIN_DATA}/prefs.json` 中的语言与主题偏好。 |

## 隐私与本地只读架构

- **纯本地只读运行**：仅在本地以只读方式解析 Antigravity 的 SQLite 状态库与 `.pb` 轨迹文件。
- **零外部网络请求**：MCP 服务端不发起任何外网请求，前端单文件包不依赖任何外部脚本、样式表或在线字体。

## 本地开发与构建

```bash
npm install
npm run build
```

`npm run build` 会调用 `esbuild`（`scripts/build.mjs`）生成：
- `src/mcp-server.mjs` + `src/telemetry.mjs` → `dist/mcp-server.mjs`
- `src/app.template.html` + `src/app-client.js` → `dist/app.html`

## 开源协议

[MIT](./LICENSE) © [mcdaw](https://github.com/MCDAW)
