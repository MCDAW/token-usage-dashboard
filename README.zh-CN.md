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
- **顶部全局时间范围筛选栏** — 位于看板最上方，支持一键切换 **全部 / 近 15m / 近 1h / 近 6h / 近 24h / 自定义起止时间**，并支持活跃波次跳转、图表拖拽框选及 `Ctrl/⌘ + 滚轮` 缩放，选定窗口同步过滤全局 KPI、图表、模型对比表、作用域表指标与调用明细（会话列表始终保留全部会话以便随时勾选）。
- **时序图 + 延迟分布 + 模型对比布局** — Token 消耗趋势与单次调用耗时分布图表紧邻顶部 KPI；**模型耗时、Token 与速度对比表**紧随趋势图下方，直观对比当前时间窗内各模型的有效/流式速度、均值/P50/P90 耗时与 TTFT。
- **多选层级 / 平铺作用域表格（`层级树` vs `平铺会话`）** — 用一体化「会话与 Worker 作用域明细」表替代旧版下拉多选框，支持即时关键词搜索、状态/角色过滤、8 种排序方式（下拉与表头点击排序）、三态父子复选框、**仅看 / 全选 / 仅当前 / 清空**快捷操作，以及点击行主体筛选下方最近调用流。
- **实时 KPI 与在途调用监控** — 展示总 Token、缓存命中率、非缓存 Token、输出与思考 Token 占比、近 3 分钟燃烧速率（`tok/min`）、活跃成员数与带动态计时脉冲的 `IN-FLIGHT` 请求。
- **主题、双语与视图偏好持久化** — 默认跟随 Antigravity 宿主主题与语言环境，同时支持在设置中切换主题/语言与表格模式（`层级树` / `平铺会话`）并本地持久化。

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
| `list_sessions` | 模型 + 应用 | 列出本地根会话及其嵌套成员汇总，支持按 `windowSec` 或 `startTs`/`endTs` 过滤窗口指标。 |
| `get_session_metrics` | 模型 + 应用 | 返回结构化 KPI、模型对比、调用时序、波次及最近调用明细（支持 `excludeMemberIds`、`windowSec`、`startTs`/`endTs`）。 |
| `get_prefs` / `save_prefs` | 仅应用内 | 读取与保存用户在 `${PLUGIN_DATA}/prefs.json` 中的语言、主题与作用域视图偏好。 |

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
