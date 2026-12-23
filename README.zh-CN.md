<div align="center">

<img src="./assets/logo.svg" alt="Token Usage Dashboard Logo" width="84" height="84" />

# Token Usage Dashboard

面向 **Antigravity** 会话、子代理与 Swarm Worker 的紧凑实时 **MCP App** 可观测性面板 —— 追踪 Token 消耗、缓存命中率、TTFT、流式生成速度与单次调用延迟。

<p>
  <a href="./README.md">English</a> | <strong>简体中文</strong>
</p>

<img src="./assets/demo.gif" alt="Token Usage Dashboard 功能演示动图（使用模拟数据）" width="880" />

</div>

---

## 核心特性

- **原生 Antigravity MCP App（`aux_pane` 与 `global`）** — 通过 `ui://token-usage-dashboard/app.html`（基于 `@modelcontextprotocol/ext-apps`）直接在 Antigravity 侧边栏或全屏视图中渲染，并将服务端与前端均打包为零运行时依赖的 `dist/` 产物。
- **整体紧凑并排布局** — 针对侧边栏窄屏深度优化：5 列紧凑 KPI、**Token 消耗趋势** 与 **单次调用耗时分布** 双图默认并排显示（低至 520px 宽仍保持并排），**模型耗时、Token 与速度对比表** 紧跟趋势图下方。
- **顶部全局时间域（默认「今日」）** — 默认聚焦 **`今日`**（本地零点至今实时），紧接 **`15m` / `1h` / `24h` / `7d` / `全部` / `自定义`**。切换时间窗全局同步过滤 KPI、趋势图/散点图、模型对比表以及下方作用域列表。
- **三层一体化作用域 & 调用明细表（`层级树` / `平铺会话`）** — 将 **实时 & 最近 LLM 调用流** 直接并入 **会话与 Worker 作用域明细表**，展开成员即可直看行内 Tier-3 调用（含脉冲计时 `进行中` 行）。内置 **1-Click 筛选与排序按钮组**（告别下拉菜单）、关键词搜索、三态父子复选框、**仅看 / 全选 / 清空**，以及默认开启的 **`自动加入新会话`** 开关。
- **大容量历史自适应限幅** — 服务端直算精确 `timelineBuckets` 并对超量散点执行峰值保留采样，即使累计 75+ 会话、15,000+ 调用仍稳居 1 MiB MCP 载荷上限以内。
- **主题、双语与视图偏好持久化** — 默认跟随 Antigravity 宿主主题与语言环境，并本地持久化 `lang`、`theme`、`scopeView` 与 `autoAddNew`。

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
| `list_sessions` | 模型 + 应用 | 列出根会话及其嵌套成员汇总，支持 `onlyActiveInWindow`、`windowSec`、`startTs`、`endTs`。 |
| `get_session_metrics` | 模型 + 应用 | 返回结构化 KPI、模型对比、精确 `timelineBuckets`、峰值采样 `callSeries`（超 1,500 条时）及时间边界。 |
| `get_member_calls` | 仅应用内 | 按需拉取单个成员在当前时间窗内的实时与最近 LLM 调用，用于行内 Tier-3 展开。 |
| `get_prefs` / `save_prefs` | 仅应用内 | 读取与保存用户在 `${PLUGIN_DATA}/prefs.json` 中的 `lang`、`theme`、`scopeView`、`autoAddNew` 偏好。 |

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
