import { App } from "@modelcontextprotocol/ext-apps";

const I18N = {
  zh: {
    pageTitle: "Token 用量监控看板",
    defaultTitle: "Session & Swarm Token 监控看板",
    multiTitle: (n, total) => (n >= total && total > 1 ? `全部 ${n} 个活跃会话` : `已选 ${n} 个会话汇总`),
    live: "LIVE",
    paused: "已暂停",
    refresh2s: "2s",
    refresh5s: "5s",
    refresh10s: "10s",
    refreshPause: "暂停",
    refreshNowTitle: "立即刷新",
    settingsTitle: "设置",
    themeSetting: "外观主题",
    themeAuto: "跟随系统",
    themeDark: "深色",
    themeLight: "浅色",
    langSetting: "界面语言",
    langAuto: (sysLang) => `系统 (${sysLang === "zh" ? "中文" : "EN"})`,
    scopeSetting: "统计范围",
    includeSubagents: "包含预研 Subagents (browser/research)",
    scopeJumpLabel: "作用域",
    pickerNone: "未选择会话",
    emptySelectionBanner: "当前未选择任何会话，请在下方「会话与 Worker 作用域明细」表格中勾选需要统计的会话。",
    emptyWindowSessions: (label) => `当前时间窗（${label}）内没有产生 LLM 调用的会话。`,
    switch7dBtn: "切换至近 7d",
    switchAllBtn: "查看全部历史",
    kpiTotal: "总 Token 消耗",
    kpiNonCached: "非缓存输入 + 输出",
    kpiOutput: "输出 Token & 调用",
    kpiWorkers: "活跃成员 / 在途",
    kpiBurn: "近 3m 速率 & 时长",
    kpiTotalSub: (swarmTok, cacheTok) => `Swarm: ${swarmTok} | 缓存 ${cacheTok}`,
    kpiCacheSub: (inp, hit) => `In: ${inp} | 命中 ${hit}%`,
    kpiOutputSub: (think, calls, inflight) => `Think: ${think} | ${calls} 次 (+${inflight})`,
    kpiInFlightActive: (n) => `${n} 个调用生成中`,
    kpiInFlightNone: (st) => `无在途 (${st})`,
    kpiTimeSub: (wall, llm) => `墙钟 ${wall} | LLM ${llm}`,
    modelSectionTitle: "模型耗时、Token 与速度对比",
    modelSectionNote: "端到端速度 = Output / 总耗时 (含 TTFT)；流式速度 = Output / 首包后耗时",
    thModel: "模型",
    thModelCalls: "调用",
    thModelWindow: "时间窗口",
    thModelLlmTime: "LLM 耗时",
    thModelInput: "非缓存 In",
    thModelCache: "Cache Read (命中)",
    thModelOutput: "Output (Think)",
    thModelTotal: "总 Token",
    thModelLatency: "均 / P50 / P90",
    thModelTtft: "平均 TTFT",
    thModelEffSpeed: "端到端 tok/s",
    thModelStreamSpeed: "流式 tok/s",
    opusInsightPrefix: "Opus 阶段拆解：",
    opusPreSwarm: (wall, calls, tok) => `前期规划: <strong>${wall}</strong> · ${calls} 次 · <strong>${tok}</strong> tok`,
    opusSwarmBurst: (wall, llm, calls, tok, spd) => `Swarm 并发: <strong>${wall}</strong> (计算 ${llm}) · ${calls} 次 · <strong>${tok}</strong> tok (${spd} tok/s)`,
    timelineTitle: "Token 消耗趋势",
    timelineNote: (b) => `堆叠 (${b}) · 拖拽缩放 / 双击重置`,
    metricTotal: "Total",
    metricNonCached: "Non-Cached",
    metricOutput: "Output",
    noTimelineData: "当前时间窗无调用数据",
    latencyTitle: "单次调用耗时分布 (秒)",
    latencyNote: "拖拽框选 / Ctrl+滚轮缩放 / 双击重置",
    noLatencyData: "当前时间窗无调用数据",
    timeRangeLabel: "时间:",
    todayRange: "今日",
    last15m: "15m",
    last1h: "1h",
    last24h: "24h",
    last7d: "7d",
    allRange: "全部",
    customRange: "自定义",
    zoomIn: "+",
    zoomOut: "-",
    resetZoom: "重置",
    startTime: "起",
    endTime: "止",
    applyTime: "应用",
    callsInRange: (shown, total, b) => `${shown}/${total} 次 · ${b}`,
    invalidRangeErr: "请填写有效的起止时间（开始时间需早于结束时间）",
    scopeTableTitle: "会话与 Worker 作用域明细",
    scopeTableNote: "仅列出当前时间窗内有调用的会话与成员；展开成员可直看实时 & 最近 LLM 调用流",
    autoAddNew: "自动加入新会话",
    hideKilled: "隐藏已结束",
    hideKilledCount: (n) => `隐藏已结束 · ${n}`,
    viewTree: "层级树",
    viewPlain: "平铺会话",
    expandAll: "全部展开",
    collapseAll: "全部折叠",
    scopeBadge: (sel, tot, mem) => `已选 ${sel}/${tot} 会话 · ${mem} 成员`,
    scopeSearchPlaceholder: "搜索会话、ID、Worker、模型...",
    addCustomId: (id) => `+ 添加 ${id}`,
    filterAll: "全部",
    filterRunning: "运行中",
    filterSelected: "已勾选",
    roleAll: "全部角色",
    roleCoord: "协调器",
    roleSwarm: "Swarm",
    roleSub: "Subagent",
    sortByLabel: "排序:",
    sortUpdated: "更新",
    sortTokens: "Token",
    sortCalls: "调用",
    sortLlmTime: "LLM 耗时",
    sortCreated: "开启",
    sortName: "名称",
    pickAll: "全选",
    pickCurrent: "仅当前",
    pickClear: "清空",
    onlyThis: "仅看",
    currentBadge: "当前",
    emptySessionsList: "没有匹配的会话或成员",
    loadingCalls: "正在加载调用明细...",
    noMemberCalls: "当前时间窗内无调用记录",
    loadMoreCalls: (shown, total) => `显示全部 ${total} 条调用（当前已显示 ${shown} 条）`,
    thScopeName: "会话 / 成员 / 调用",
    thScopeStatus: "状态",
    thScopeModels: "模型",
    thScopeCalls: "调用",
    thScopeInput: "Input",
    thScopeCache: "Cache (命中)",
    thScopeOutput: "Output",
    btnCols: "列",
    colsReset: "恢复默认",
    thScopeTotal: "总 Token",
    thScopeContext: "上下文",
    ctxTooltip: (cur, max) => (max ? `当前: ${cur} | 峰值: ${max}` : `当前: ${cur}`),
    thScopeLlmTime: "LLM / 耗时",
    thScopeAvgTtft: "均耗时 / TTFT",
    thScopeSpeed: "tok/s",
    thScopeTime: "时间",
    roleLabels: { coordinator: "协调器", swarm_worker: "Swarm", subagent: "Subagent" },
    stRunning: "运行中",
    stIdle: "空闲",
    stKilled: "已结束",
    stInFlight: (sec) => `${sec}s`,
    callRunning: "进行中",
    callDone: "已完成",
    subMembers: (total, swarm, sub, upd) => `${total} 成员 (Swarm ${swarm}, Sub ${sub}) | ${upd}`,
    subMulti: (cnt, members, upd) => `${cnt} 会话 · ${members} 成员 | ${upd}`,
    tipDot: (p, timeStr, isMulti) => `${isMulti ? `[${p.sessionTitle}] ` : ""}${p.worker} #${p.step} (${p.model})\n开始: ${timeStr} | 耗时: ${p.dur}s (TTFT ${p.ttft ?? "-"}s)\nOutput: ${p.out} tok (${p.outPerSec} tok/s)`,
    connectErr: (m) => `获取数据失败: ${m}`,
  },
  en: {
    pageTitle: "Token Usage Dashboard",
    defaultTitle: "Session & Swarm Token Dashboard",
    multiTitle: (n, total) => (n >= total && total > 1 ? `All ${n} Active Sessions` : `${n} Sessions Combined`),
    live: "LIVE",
    paused: "PAUSED",
    refresh2s: "2s",
    refresh5s: "5s",
    refresh10s: "10s",
    refreshPause: "Paused",
    refreshNowTitle: "Refresh now",
    settingsTitle: "Settings",
    themeSetting: "Theme",
    themeAuto: "System",
    themeDark: "Dark",
    themeLight: "Light",
    langSetting: "Language",
    langAuto: (sysLang) => `System (${sysLang === "zh" ? "中文" : "EN"})`,
    scopeSetting: "Data Scope",
    includeSubagents: "Include Subagents (browser/research)",
    scopeJumpLabel: "Scope",
    pickerNone: "No session selected",
    emptySelectionBanner: "No sessions selected. Check one or more sessions in the Sessions & Workers Scope table below.",
    emptyWindowSessions: (label) => `No sessions had LLM calls in the selected time frame (${label}).`,
    switch7dBtn: "Switch to 7d",
    switchAllBtn: "View All Time",
    kpiTotal: "Total Tokens",
    kpiNonCached: "Non-Cached (In+Out)",
    kpiOutput: "Output & Calls",
    kpiWorkers: "Active / In-Flight",
    kpiBurn: "3m Burn & Duration",
    kpiTotalSub: (swarmTok, cacheTok) => `Swarm: ${swarmTok} | Cache ${cacheTok}`,
    kpiCacheSub: (inp, hit) => `In: ${inp} | Hit ${hit}%`,
    kpiOutputSub: (think, calls, inflight) => `Think: ${think} | ${calls} (+${inflight})`,
    kpiInFlightActive: (n) => `${n} call(s) streaming`,
    kpiInFlightNone: (st) => `Idle (${st})`,
    kpiTimeSub: (wall, llm) => `Wall ${wall} | LLM ${llm}`,
    modelSectionTitle: "Model Latency, Token & Throughput Comparison",
    modelSectionNote: "Eff = Output / total dur (incl. TTFT); Stream = Output / post-TTFT dur",
    thModel: "Model",
    thModelCalls: "Calls",
    thModelWindow: "Window",
    thModelLlmTime: "LLM Time",
    thModelInput: "Non-Cached In",
    thModelCache: "Cache Read (Hit)",
    thModelOutput: "Output (Think)",
    thModelTotal: "Total Tokens",
    thModelLatency: "Avg / P50 / P90",
    thModelTtft: "Avg TTFT",
    thModelEffSpeed: "Eff tok/s",
    thModelStreamSpeed: "Stream tok/s",
    opusInsightPrefix: "Opus Phases:",
    opusPreSwarm: (wall, calls, tok) => `Pre-Swarm: <strong>${wall}</strong> · ${calls} calls · <strong>${tok}</strong> tok`,
    opusSwarmBurst: (wall, llm, calls, tok, spd) => `Swarm Burst: <strong>${wall}</strong> (${llm} compute) · ${calls} calls · <strong>${tok}</strong> tok (${spd} tok/s)`,
    timelineTitle: "Token Burn Trend",
    timelineNote: (b) => `Stacked (${b}) · Drag zoom / Dbl-click reset`,
    metricTotal: "Total",
    metricNonCached: "Non-Cached",
    metricOutput: "Output",
    noTimelineData: "No calls in selected range",
    latencyTitle: "Per-Call Duration (s)",
    latencyNote: "Drag brush / Ctrl+wheel / Dbl-click reset",
    noLatencyData: "No calls in selected range",
    timeRangeLabel: "Range:",
    todayRange: "Today",
    last15m: "15m",
    last1h: "1h",
    last24h: "24h",
    last7d: "7d",
    allRange: "All",
    customRange: "Custom",
    zoomIn: "+",
    zoomOut: "-",
    resetZoom: "Reset",
    startTime: "From",
    endTime: "To",
    applyTime: "Apply",
    callsInRange: (shown, total, b) => `${shown}/${total} calls · ${b}`,
    invalidRangeErr: "Enter a valid start and end time (start must be before end)",
    scopeTableTitle: "Sessions & Workers Scope",
    scopeTableNote: "Shows only sessions & members active in the selected time frame; click a member to expand live & recent LLM calls",
    autoAddNew: "Auto-add new",
    hideKilled: "Hide ended",
    hideKilledCount: (n) => `Hide ended · ${n}`,
    viewTree: "Tree",
    viewPlain: "Plain",
    expandAll: "Expand All",
    collapseAll: "Collapse All",
    scopeBadge: (sel, tot, mem) => `${sel}/${tot} sessions · ${mem} members`,
    scopeSearchPlaceholder: "Search session, ID, worker, model...",
    addCustomId: (id) => `+ Add ${id}`,
    filterAll: "All",
    filterRunning: "Running",
    filterSelected: "Selected",
    roleAll: "All roles",
    roleCoord: "Coord",
    roleSwarm: "Swarm",
    roleSub: "Sub",
    sortByLabel: "Sort:",
    sortUpdated: "Updated",
    sortTokens: "Tokens",
    sortCalls: "Calls",
    sortLlmTime: "LLM Time",
    sortCreated: "Started",
    sortName: "Name",
    pickAll: "All",
    pickCurrent: "Current",
    pickClear: "Clear",
    onlyThis: "Only",
    currentBadge: "Current",
    emptySessionsList: "No matching sessions or members",
    loadingCalls: "Loading calls...",
    noMemberCalls: "No calls in selected time frame",
    loadMoreCalls: (shown, total) => `Show all ${total} calls (${shown} shown)`,
    thScopeName: "Session / Member / Call",
    thScopeStatus: "Status",
    thScopeModels: "Models",
    thScopeCalls: "Calls",
    thScopeInput: "Input",
    thScopeCache: "Cache (Hit)",
    thScopeOutput: "Output",
    btnCols: "Columns",
    colsReset: "Reset",
    thScopeTotal: "Total Tokens",
    thScopeContext: "Context",
    ctxTooltip: (cur, max) => (max ? `Latest: ${cur} | Peak: ${max}` : `Latest: ${cur}`),
    thScopeLlmTime: "LLM / Dur",
    thScopeAvgTtft: "Avg / TTFT",
    thScopeSpeed: "tok/s",
    thScopeTime: "Time",
    roleLabels: { coordinator: "Coord", swarm_worker: "Swarm", subagent: "Sub" },
    stRunning: "RUNNING",
    stIdle: "IDLE",
    stKilled: "KILLED",
    stInFlight: (sec) => `${sec}s`,
    callRunning: "RUNNING",
    callDone: "DONE",
    subMembers: (total, swarm, sub, upd) => `${total} members (Swarm ${swarm}, Sub ${sub}) | ${upd}`,
    subMulti: (cnt, members, upd) => `${cnt} sessions · ${members} members | ${upd}`,
    tipDot: (p, timeStr, isMulti) => `${isMulti ? `[${p.sessionTitle}] ` : ""}${p.worker} #${p.step} (${p.model})\nStart: ${timeStr} | Dur: ${p.dur}s (TTFT ${p.ttft ?? "-"}s)\nOutput: ${p.out} tok (${p.outPerSec} tok/s)`,
    connectErr: (m) => `Failed to fetch telemetry: ${m}`,
  },
};

const MODEL_PALETTE = [
  "#38bdf8",
  "#f59e0b",
  "#c084fc",
  "#34d399",
  "#fb7185",
  "#a78bfa",
  "#2dd4bf",
  "#facc15",
];

const ID_RE = /^[a-zA-Z0-9_-]{8,80}$/;
const el = (id) => document.getElementById(id);

const app = new App({ name: "Token Usage Dashboard", version: "2.2.0" }, {});

let hostTheme = null;
let hostLocale = null;
let langPref = "auto";
let themePref = "auto";
let scopeViewMode = "tree"; // "tree" | "plain"
let autoAddNew = true;
let hideKilled = false;

let activeRootSessionId = "";
let selectedSessionIds = new Set();
let manuallyDeselectedSessionIds = new Set();
let excludedMemberIds = new Set();
let expandedSessionIds = new Set();
let expandedMemberIds = new Set();
let memberCallsCache = new Map(); // memberId -> { loading, totalInWindow, calls, showAll }

let lastData = null;
let lastSessions = [];
let timerId = null;
let fetchDebounceId = null;
let timeRefreshDebounceId = null;
let initialized = false;
let isFetching = false;
let pendingRefetch = false;
let toolSelectionApplied = false;

let scopeSearch = "";
let scopeStatusFilter = "all"; // "all" | "running" | "selected"
let scopeRoleFilter = "all"; // "all" | "coordinator" | "swarm_worker" | "subagent"
let scopeSortBy = "updated";
let scopeSortDir = "desc";

// Default top time frame = Today (local midnight -> live now)
const timeState = {
  mode: "today", // "today" | "preset" | "custom" | "full"
  presetSec: null,
  start: null,
  end: null,
  customOpen: false,
};

const MIN_ZOOM_SPAN_SEC = 30;

function getLocalTodayStartSec() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  return Math.floor(midnight.getTime() / 1000);
}

function getActiveTimeLabel() {
  if (timeState.mode === "today") return t("todayRange");
  if (timeState.mode === "preset") {
    if (timeState.presetSec === 900) return t("last15m");
    if (timeState.presetSec === 3600) return t("last1h");
    if (timeState.presetSec === 86400) return t("last24h");
    if (timeState.presetSec === 604800) return t("last7d");
  }
  if (timeState.mode === "custom") return t("customRange");
  return t("allRange");
}

function detectSystemLang() {
  const langs = [
    hostLocale,
    ...(navigator.languages || []),
    navigator.language,
    Intl.DateTimeFormat().resolvedOptions().locale,
  ].filter(Boolean);
  for (const l of langs) {
    if (/^zh\b/i.test(String(l))) return "zh";
    if (l === hostLocale && /^[a-z]{2}/i.test(String(l))) return "en";
  }
  return "en";
}

function resolvedLang() {
  if (langPref === "zh" || langPref === "en") return langPref;
  return detectSystemLang();
}

function t(key, ...args) {
  const lang = resolvedLang();
  const val = I18N[lang][key] ?? I18N.en[key];
  return typeof val === "function" ? val(...args) : val;
}

function detectHostOrSystemTheme() {
  if (hostTheme === "light" || hostTheme === "dark") return hostTheme;
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  return "dark";
}

function syncTheme() {
  const next = themePref === "light" || themePref === "dark" ? themePref : detectHostOrSystemTheme();
  document.documentElement.setAttribute("data-theme", next);
  updateSegmentedControls();
}

if (window.matchMedia) {
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (themePref === "auto") syncTheme();
  });
}

async function callServer(name, args = {}) {
  const res = await app.callServerTool({ name, arguments: args });
  if (res?.isError) {
    const errText = res?.content?.[0]?.text || `Tool ${name} failed`;
    throw new Error(errText);
  }
  if (res?.structuredContent !== undefined) return res.structuredContent;
  const txt = res?.content?.[0]?.text;
  if (txt) {
    try {
      return JSON.parse(txt);
    } catch {
      return { text: txt };
    }
  }
  return {};
}

function modelColor(m) {
  if (!m) return "#94a3b8";
  const s = String(m).toLowerCase();
  if (s.includes("opus")) return "#f59e0b";
  if (s.includes("xhigh") || s.includes("ultra")) return "#c084fc";
  if (s.includes("high") || s.includes("pro") || s.includes("sonnet")) return "#22d3ee";
  if (s.includes("flash") || s.includes("lite") || s.includes("haiku")) return "#34d399";
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
  return MODEL_PALETTE[Math.abs(hash) % MODEL_PALETTE.length];
}

function modelBadgeClass(m) {
  if (!m) return "badge-other";
  const s = String(m).toLowerCase();
  if (s.includes("opus")) return "badge-opus";
  if (s.includes("xhigh") || s.includes("ultra")) return "badge-xhigh";
  if (s.includes("high") || s.includes("pro") || s.includes("sonnet")) return "badge-high";
  if (s.includes("flash") || s.includes("lite") || s.includes("haiku")) return "badge-hydro";
  return "badge-other";
}

function fmtNum(n) {
  if (n == null || isNaN(n)) return "-";
  return Math.round(n).toLocaleString("en-US");
}

function fmtCompact(n) {
  if (n == null || isNaN(n)) return "-";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return String(Math.round(n));
}

function fmtDur(sec) {
  if (sec == null || isNaN(sec)) return "-";
  if (sec < 60) return sec.toFixed(1) + "s";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function fmtTime(sec) {
  if (!sec) return "-";
  const locale = resolvedLang() === "zh" ? "zh-CN" : "en-US";
  return new Date(sec * 1000).toLocaleTimeString(locale, { hour12: false });
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function fmtShortDateTime(sec) {
  if (!sec) return "-";
  const d = new Date(sec * 1000);
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getTimeQueryParams() {
  if (timeState.mode === "today") {
    return { startTs: getLocalTodayStartSec() };
  }
  if (timeState.mode === "preset" && Number.isFinite(timeState.presetSec) && timeState.presetSec > 0) {
    return { windowSec: timeState.presetSec };
  }
  if (
    timeState.mode === "custom" &&
    Number.isFinite(timeState.start) &&
    Number.isFinite(timeState.end) &&
    timeState.end > timeState.start
  ) {
    return { startTs: timeState.start, endTs: timeState.end };
  }
  return {};
}

function scheduleGlobalTimeRefresh(immediate = false) {
  if (!initialized) return;
  if (timeRefreshDebounceId) clearTimeout(timeRefreshDebounceId);
  const run = async () => {
    await loadSessionList();
    await fetchAndRender();
    await refreshExpandedMemberCalls();
  };
  if (immediate) run();
  else timeRefreshDebounceId = setTimeout(run, 120);
}

function setTodayRange(refresh = true) {
  timeState.mode = "today";
  timeState.presetSec = null;
  timeState.start = null;
  timeState.end = null;
  timeState.customOpen = false;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  if (refresh) scheduleGlobalTimeRefresh(true);
}

function resetTimeRange(refresh = true) {
  timeState.mode = "full";
  timeState.presetSec = null;
  timeState.start = null;
  timeState.end = null;
  timeState.customOpen = false;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  if (refresh) scheduleGlobalTimeRefresh(true);
}

function setPresetRange(sec) {
  timeState.mode = "preset";
  timeState.presetSec = sec;
  timeState.start = null;
  timeState.end = null;
  timeState.customOpen = false;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  scheduleGlobalTimeRefresh(true);
}

function setCustomRange(start, end, { refresh = true, openPanel = false } = {}) {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return;
  let s = Math.min(start, end);
  let e = Math.max(start, end);
  if (e - s < MIN_ZOOM_SPAN_SEC) {
    const mid = (s + e) / 2;
    s = mid - MIN_ZOOM_SPAN_SEC / 2;
    e = mid + MIN_ZOOM_SPAN_SEC / 2;
  }
  timeState.mode = "custom";
  timeState.presetSec = null;
  timeState.start = s;
  timeState.end = e;
  if (openPanel) timeState.customOpen = true;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  if (refresh) scheduleGlobalTimeRefresh(true);
}

function getDataBounds(data) {
  if (data?.fullBounds && Number.isFinite(data.fullBounds.minTs) && Number.isFinite(data.fullBounds.maxTs)) {
    return data.fullBounds;
  }
  const pts = data?.callSeries || [];
  if (pts.length === 0) return null;
  let minTs = pts[0].ts;
  let maxTs = pts[pts.length - 1].ts;
  if (maxTs <= minTs) {
    minTs -= 30;
    maxTs += 30;
  }
  return { minTs, maxTs };
}

function getEffectiveRange(data) {
  const nowSec = data?.nowSec || Date.now() / 1000;
  if (timeState.mode === "today") {
    return { start: getLocalTodayStartSec(), end: nowSec };
  }
  if (timeState.mode === "preset" && Number.isFinite(timeState.presetSec) && timeState.presetSec > 0) {
    return { start: nowSec - timeState.presetSec, end: nowSec };
  }
  if (
    timeState.mode === "custom" &&
    Number.isFinite(timeState.start) &&
    Number.isFinite(timeState.end) &&
    timeState.end > timeState.start
  ) {
    return { start: timeState.start, end: timeState.end };
  }
  if (data?.appliedRange && Number.isFinite(data.appliedRange.startTs) && Number.isFinite(data.appliedRange.endTs)) {
    return { start: data.appliedRange.startTs, end: data.appliedRange.endTs };
  }
  const bounds = getDataBounds(data);
  if (!bounds) return null;
  return { start: bounds.minTs, end: bounds.maxTs };
}

function zoomRange(factor, anchorTs = null) {
  const bounds = getDataBounds(lastData);
  const eff = getEffectiveRange(lastData);
  if (!eff) return;

  const curSpan = eff.end - eff.start;
  const fullSpan = bounds ? Math.max(MIN_ZOOM_SPAN_SEC, bounds.maxTs - bounds.minTs) : Math.max(curSpan, 3600);
  const maxSpan = Math.max(fullSpan, curSpan);
  const nextSpan = Math.min(maxSpan, Math.max(MIN_ZOOM_SPAN_SEC, curSpan * factor));

  if (bounds && nextSpan >= fullSpan * 0.995 && factor > 1 && timeState.mode !== "full") {
    resetTimeRange(true);
    return;
  }

  const anchor =
    anchorTs != null && anchorTs >= eff.start && anchorTs <= eff.end
      ? anchorTs
      : (eff.start + eff.end) / 2;
  const ratio = curSpan > 0 ? (anchor - eff.start) / curSpan : 0.5;
  let nextStart = anchor - ratio * nextSpan;
  let nextEnd = nextStart + nextSpan;

  if (bounds) {
    if (nextStart < bounds.minTs) {
      nextStart = bounds.minTs;
      nextEnd = Math.min(bounds.maxTs, nextStart + nextSpan);
    }
    if (nextEnd > bounds.maxTs) {
      nextEnd = bounds.maxTs;
      nextStart = Math.max(bounds.minTs, nextEnd - nextSpan);
    }
  }
  setCustomRange(nextStart, nextEnd);
}

function chooseBucketSec(spanSec) {
  if (spanSec <= 600) return 15;
  if (spanSec <= 1800) return 30;
  if (spanSec <= 7200) return 60;
  if (spanSec <= 28800) return 300;
  if (spanSec <= 86400) return 900;
  if (spanSec <= 259200) return 3600;
  return 21600;
}

function fmtBucketLabel(sec) {
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${sec / 60}m`;
  return `${sec / 3600}h`;
}

function isMultiDaySpan(startSec, endSec) {
  const d1 = new Date(startSec * 1000);
  const d2 = new Date(endSec * 1000);
  return (
    d1.getFullYear() !== d2.getFullYear() ||
    d1.getMonth() !== d2.getMonth() ||
    d1.getDate() !== d2.getDate()
  );
}

function fmtAxisTime(sec, spanSec, multiDay) {
  const d = new Date(sec * 1000);
  const hhmm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (multiDay) return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hhmm}`;
  if (spanSec <= 300) return `${hhmm}:${pad2(d.getSeconds())}`;
  return hhmm;
}

function fmtTooltipTime(sec, multiDay) {
  if (!sec) return "-";
  const d = new Date(sec * 1000);
  const tStr = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  return multiDay ? `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${tStr}` : tStr;
}

function tsToLocalInputValue(sec) {
  if (!Number.isFinite(sec)) return "";
  const d = new Date(sec * 1000);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function localInputValueToTs(val) {
  if (!val) return NaN;
  const ms = Date.parse(val);
  return Number.isFinite(ms) ? ms / 1000 : NaN;
}

function updateSegmentedControls() {
  document.querySelectorAll("#themeSegmented .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-theme-val") === themePref);
  });
  document.querySelectorAll("#langSegmented .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang-val") === langPref);
  });
  document.querySelectorAll("#scopeViewToggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-view") === scopeViewMode);
  });
  const autoBtn = el("btnAutoAddNew");
  if (autoBtn) {
    autoBtn.classList.toggle("active", autoAddNew);
    autoBtn.setAttribute("aria-pressed", String(autoAddNew));
  }
}

function updateFilterAndSortPills() {
  document.querySelectorAll("#statusFilterPills .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-status") === scopeStatusFilter);
  });
  document.querySelectorAll("#roleFilterPills .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-role") === scopeRoleFilter);
  });
  updateScopeHeaderSortIndicators();
}

function applyStaticTranslations() {
  const lang = resolvedLang();
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title = t("pageTitle");

  const rOpts = el("refreshRate").options;
  rOpts[0].textContent = t("refresh2s");
  rOpts[1].textContent = t("refresh5s");
  rOpts[2].textContent = t("refresh10s");
  rOpts[3].textContent = t("refreshPause");
  el("refreshNowBtn").title = t("refreshNowTitle");
  el("settingsBtn").title = t("settingsTitle");
  el("scopeJumpLabel").textContent = t("scopeJumpLabel");

  el("lblThemeSetting").textContent = t("themeSetting");
  el("btnThemeAuto").textContent = t("themeAuto");
  el("btnThemeDark").textContent = t("themeDark");
  el("btnThemeLight").textContent = t("themeLight");

  el("lblLangSetting").textContent = t("langSetting");
  el("btnLangAuto").textContent = t("langAuto", detectSystemLang());

  el("lblScopeSetting").textContent = t("scopeSetting");
  el("lblIncludeSubagents").textContent = t("includeSubagents");

  el("lblKpiTotal").textContent = t("kpiTotal");
  el("lblKpiNonCached").textContent = t("kpiNonCached");
  el("lblKpiOutput").textContent = t("kpiOutput");
  el("lblKpiWorkers").textContent = t("kpiWorkers");
  el("lblKpiBurn").textContent = t("kpiBurn");

  el("lblTimeRange").textContent = t("timeRangeLabel");
  el("btnRangeToday").textContent = t("todayRange");
  el("btnRange15m").textContent = t("last15m");
  el("btnRange1h").textContent = t("last1h");
  el("btnRange24h").textContent = t("last24h");
  el("btnRange7d").textContent = t("last7d");
  el("btnRangeAll").textContent = t("allRange");
  el("btnRangeCustom").textContent = t("customRange");
  el("btnZoomIn").textContent = t("zoomIn");
  el("btnZoomOut").textContent = t("zoomOut");
  el("btnZoomReset").textContent = t("resetZoom");
  el("lblStartTime").textContent = t("startTime");
  el("lblEndTime").textContent = t("endTime");
  el("btnApplyRange").textContent = t("applyTime");

  el("lblTimelineTitle").textContent = t("timelineTitle");
  el("lblTimelineNote").textContent = t("timelineNote", fmtBucketLabel(60));
  const mOpts = el("timelineMetric").options;
  mOpts[0].textContent = t("metricTotal");
  mOpts[1].textContent = t("metricNonCached");
  mOpts[2].textContent = t("metricOutput");

  el("lblLatencyTitle").textContent = t("latencyTitle");
  el("lblLatencyNote").textContent = t("latencyNote");

  el("lblModelSectionTitle").textContent = t("modelSectionTitle");
  el("lblModelSectionNote").textContent = t("modelSectionNote");
  el("thModel").textContent = t("thModel");
  el("thModelCalls").textContent = t("thModelCalls");
  el("thModelWindow").textContent = t("thModelWindow");
  el("thModelLlmTime").textContent = t("thModelLlmTime");
  el("thModelInput").textContent = t("thModelInput");
  el("thModelCache").textContent = t("thModelCache");
  el("thModelOutput").textContent = t("thModelOutput");
  el("thModelTotal").textContent = t("thModelTotal");
  el("thModelLatency").textContent = t("thModelLatency");
  el("thModelTtft").textContent = t("thModelTtft");
  el("thModelEffSpeed").textContent = t("thModelEffSpeed");
  el("thModelStreamSpeed").textContent = t("thModelStreamSpeed");

  el("lblScopeTableTitle").textContent = t("scopeTableTitle");
  el("lblScopeTableNote").textContent = t("scopeTableNote");
  el("lblAutoAddNew").textContent = t("autoAddNew");
  el("btnViewTree").textContent = t("viewTree");
  el("btnViewPlain").textContent = t("viewPlain");
  el("scopeSearchInput").placeholder = t("scopeSearchPlaceholder");

  el("pillStatusAll").textContent = t("filterAll");
  el("pillStatusRunning").textContent = t("filterRunning");
  el("pillStatusSelected").textContent = t("filterSelected");

  el("pillRoleAll").textContent = t("roleAll");
  el("pillRoleCoord").textContent = t("roleCoord");
  el("pillRoleSwarm").textContent = t("roleSwarm");
  el("pillRoleSub").textContent = t("roleSub");

  el("btnScopePickAll").textContent = t("pickAll");
  el("btnScopePickCurrent").textContent = t("pickCurrent");
  el("btnScopePickClear").textContent = t("pickClear");

  el("thScopeStatus").textContent = t("thScopeStatus");
  el("thScopeModels").textContent = t("thScopeModels");
  el("thScopeInput").textContent = t("thScopeInput");
  el("thScopeCache").textContent = t("thScopeCache");
  el("thScopeOutput").textContent = t("thScopeOutput");
  el("thScopeAvgTtft").textContent = t("thScopeAvgTtft");
  el("thScopeSpeed").textContent = t("thScopeSpeed");

  el("emptyBanner").textContent = t("emptySelectionBanner");

  updateSegmentedControls();
  updateFilterAndSortPills();
  updateLiveBadgeText();
  updateScopeSummaryIndicators();
  renderScopeTable();
  renderTimeToolbar(lastData);
  renderScopeColsPopover();
}

function updateScopeHeaderSortIndicators() {
  const arrow = (col) => (scopeSortBy === col ? (scopeSortDir === "asc" ? " \u2191" : " \u2193") : "");
  el("thScopeName").textContent = t("thScopeName") + arrow("name");
  el("thScopeCalls").textContent = t("thScopeCalls") + arrow("calls");
  el("thScopeTotal").textContent = t("thScopeTotal") + arrow("tokens");
  el("thScopeContext").textContent = t("thScopeContext") + arrow("context");
  el("thScopeLlmTime").textContent = t("thScopeLlmTime") + arrow("llmTime");
  const timeKey = scopeSortBy === "created" ? "created" : "updated";
  el("thScopeTime").textContent = (scopeSortBy === "created" ? t("sortCreated") : t("thScopeTime")) + arrow(timeKey);

  document.querySelectorAll("#scopeTable th.sort-th").forEach((th) => {
    const col = th.getAttribute("data-sort");
    const isSorted = col === scopeSortBy || (col === "updated" && scopeSortBy === "created");
    th.classList.toggle("sorted", isSorted);
  });
}

function updateLiveBadgeText() {
  const ms = Number(el("refreshRate").value);
  const pill = el("livePill");
  if (ms > 0) {
    pill.classList.remove("paused");
    el("liveText").textContent = `${t("live")} (${ms / 1000}s)`;
  } else {
    pill.classList.add("paused");
    el("liveText").textContent = t("paused");
  }
}

function getVisibleMembersForSession(session) {
  const includeSubagents = el("includeSubagents").checked;
  return (session.members || []).filter((m) => includeSubagents || m.roleType !== "subagent");
}

function countSelectedMembersForSession(session) {
  if (!selectedSessionIds.has(session.id)) return 0;
  const members = getVisibleMembersForSession(session);
  if (members.length === 0) return 1;
  return members.filter((m) => !excludedMemberIds.has(m.id)).length;
}

function getActiveSelectedIds() {
  const present = new Set(lastSessions.map((s) => s.id));
  const ids = [];
  for (const id of selectedSessionIds) {
    if (present.has(id) || (ID_RE.test(id) && lastSessions.length === 0)) {
      ids.push(id);
    }
  }
  return ids;
}

function reconcileAutoAdd(sessions) {
  if (!autoAddNew) return;
  for (const s of sessions) {
    if (!manuallyDeselectedSessionIds.has(s.id)) {
      selectedSessionIds.add(s.id);
    }
  }
}

function updateScopeSummaryIndicators() {
  const activeSel = getActiveSelectedIds().length;
  const totSess = lastSessions.length;
  let selMembers = 0;
  for (const s of lastSessions) {
    if (selectedSessionIds.has(s.id)) selMembers += countSelectedMembersForSession(s);
  }
  el("scopeJumpCount").textContent = `${activeSel}/${totSess}`;
  el("scopeSelectionBadge").textContent = t("scopeBadge", activeSel, totSess, selMembers);
  el("btnScopePickCurrent").style.display = activeRootSessionId ? "inline-block" : "none";
  el("btnToggleExpandAll").style.display = scopeViewMode === "tree" ? "inline-block" : "none";
  el("roleFilterPills").style.display = scopeViewMode === "tree" ? "inline-flex" : "none";

  const hasExpanded = lastSessions.some((s) => expandedSessionIds.has(s.id));
  el("btnToggleExpandAll").textContent = hasExpanded ? t("collapseAll") : t("expandAll");
}

function memberMatchesSearch(m, q) {
  if (!q) return true;
  return (
    m.id.toLowerCase().includes(q) ||
    (m.name || "").toLowerCase().includes(q) ||
    (m.agentType || "").toLowerCase().includes(q) ||
    (m.roleType || "").toLowerCase().includes(q) ||
    (m.modelsUsed || []).some((mod) => mod.toLowerCase().includes(q))
  );
}

function sessionMatchesSearch(s, q) {
  if (!q) return true;
  if (s.id.toLowerCase().includes(q) || (s.title || "").toLowerCase().includes(q)) return true;
  if ((s.modelsUsed || []).some((m) => m.toLowerCase().includes(q))) return true;
  if (scopeViewMode === "tree") {
    return getVisibleMembersForSession(s).some((m) => memberMatchesSearch(m, q));
  }
  return false;
}

function updateHideKilledBtn(killedCount = 0) {
  const btn = el("btnHideKilled");
  if (!btn) return;
  btn.classList.toggle("active", hideKilled);
  btn.setAttribute("aria-pressed", String(hideKilled));
  btn.textContent =
    killedCount > 0 ? t("hideKilledCount", killedCount) : t("hideKilled");
}

function getFilteredAndSortedSessions() {
  const q = scopeSearch.trim().toLowerCase();
  const list = lastSessions.filter((s) => {
    if (hideKilled && s.killed) return false;
    if (scopeStatusFilter === "selected" && !selectedSessionIds.has(s.id)) return false;
    if (scopeStatusFilter === "running") {
      const isRun = (s.activeCount || 0) > 0 || s.status === "CASCADE_RUN_STATUS_RUNNING" || (s.inFlight || 0) > 0;
      if (!isRun) return false;
    }
    return sessionMatchesSearch(s, q);
  });

  const dir = scopeSortDir === "asc" ? 1 : -1;
  list.sort((a, b) => {
    const kd = (a.killed ? 1 : 0) - (b.killed ? 1 : 0);
    if (kd !== 0) return kd;
    if (scopeSortBy === "name") return dir * (a.title || a.id).localeCompare(b.title || b.id);
    if (scopeSortBy === "created") return dir * ((a.createdTs || 0) - (b.createdTs || 0));
    if (scopeSortBy === "tokens") return dir * ((a.familyTokens || 0) - (b.familyTokens || 0));
    if (scopeSortBy === "context") return dir * ((a.contextTokens || 0) - (b.contextTokens || 0));
    if (scopeSortBy === "calls") return dir * ((a.calls || 0) - (b.calls || 0));
    if (scopeSortBy === "llmTime") return dir * ((a.sumLlmSec || 0) - (b.sumLlmSec || 0));
    return dir * ((a.updatedTs || 0) - (b.updatedTs || 0));
  });
  return list;
}

function formatStatusCell(status, killed, inFlightCall) {
  let badge = `<span class="badge st-idle">${esc(t("stIdle"))}</span>`;
  if (killed) badge = `<span class="badge st-killed">${esc(t("stKilled"))}</span>`;
  else if (status === "CASCADE_RUN_STATUS_RUNNING") badge = `<span class="badge st-running">${esc(t("stRunning"))}</span>`;
  const inf = inFlightCall
    ? ` <span class="badge st-inflight">${esc(t("stInFlight", (inFlightCall.elapsedSec || 0).toFixed(0)))}</span>`
    : "";
  return badge + inf;
}

function formatModelHistoryBadges(modelBreakdown) {
  if (!modelBreakdown || modelBreakdown.length === 0) return "-";
  return modelBreakdown
    .map(
      (mb) =>
        `<span class="badge ${modelBadgeClass(mb.model)}" title="${esc(mb.model)}: ${mb.calls} calls, ${(mb.effectiveOutTokPerSec || 0).toFixed(1)} tok/s">${esc(mb.model.replace(/^(claude|gemini|gpt)-/i, ""))} (${mb.calls})</span>`
    )
    .join(" ");
}

async function fetchMemberCalls(memberId, rootSessionId, showAll = false) {
  const prev = memberCallsCache.get(memberId);
  const effectiveShowAll = showAll || Boolean(prev?.showAll);
  if (!prev) {
    memberCallsCache.set(memberId, { loading: true, totalInWindow: 0, calls: [], showAll: effectiveShowAll });
    renderScopeTable();
  }
  try {
    const res = await callServer("get_member_calls", {
      conversationId: memberId,
      rootSessionId,
      limit: effectiveShowAll ? 200 : 30,
      ...getTimeQueryParams(),
    });
    memberCallsCache.set(memberId, {
      loading: false,
      totalInWindow: res.totalInWindow || 0,
      calls: res.calls || [],
      showAll: effectiveShowAll,
    });
  } catch {
    memberCallsCache.set(memberId, { loading: false, totalInWindow: 0, calls: [], showAll: effectiveShowAll });
  }
  renderScopeTable();
}

async function refreshExpandedMemberCalls() {
  if (expandedMemberIds.size === 0) return;
  const targets = [];
  for (const s of lastSessions) {
    for (const m of s.members || []) {
      if (expandedMemberIds.has(m.id)) {
        targets.push({ memberId: m.id, rootSessionId: s.id });
      }
    }
  }
  // Fetch sequentially in pairs to respect MCP max 4 concurrent tools/call limit
  for (let i = 0; i < targets.length; i += 2) {
    const batch = targets.slice(i, i + 2);
    await Promise.all(batch.map((x) => fetchMemberCalls(x.memberId, x.rootSessionId)));
  }
}

const SCOPE_COLS_STORAGE_KEY = "tud_scope_hidden_cols_v1";
const SCOPE_DEFAULT_HIDDEN_COLS = ["input", "output", "avgTtft"];
const SCOPE_TOGGLEABLE_COLS = [
  { key: "status", labelKey: "thScopeStatus", width: 110 },
  { key: "models", labelKey: "thScopeModels", width: 170 },
  { key: "calls", labelKey: "thScopeCalls", width: 68 },
  { key: "input", labelKey: "thScopeInput", width: 78 },
  { key: "cache", labelKey: "thScopeCache", width: 116 },
  { key: "output", labelKey: "thScopeOutput", width: 96 },
  { key: "total", labelKey: "thScopeTotal", width: 92 },
  { key: "context", labelKey: "thScopeContext", width: 94 },
  { key: "llmTime", labelKey: "thScopeLlmTime", width: 78 },
  { key: "avgTtft", labelKey: "thScopeAvgTtft", width: 92 },
  { key: "speed", labelKey: "thScopeSpeed", width: 62 },
  { key: "time", labelKey: "thScopeTime", width: 96 },
];
let scopeHiddenCols = (() => {
  try {
    const raw = localStorage.getItem(SCOPE_COLS_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return new Set(arr.filter((k) => typeof k === "string"));
    }
  } catch {
    // ignore storage errors
  }
  return new Set(SCOPE_DEFAULT_HIDDEN_COLS);
})();
let scopeColsMenuWired = false;

function saveScopeHiddenCols() {
  const arr = [...scopeHiddenCols];
  try {
    localStorage.setItem(SCOPE_COLS_STORAGE_KEY, JSON.stringify(arr));
  } catch {
    // ignore storage errors
  }
  if (initialized) {
    callServer("save_prefs", { scopeHiddenCols: arr }).catch(() => {});
  }
}

function getScopeVisibleColCount() {
  return 2 + SCOPE_TOGGLEABLE_COLS.filter((c) => !scopeHiddenCols.has(c.key)).length;
}

function applyScopeColumnVisibility() {
  const table = el("scopeTable");
  if (!table) return;
  let totalWidth = 28 + 270;
  for (const col of SCOPE_TOGGLEABLE_COLS) {
    const hidden = scopeHiddenCols.has(col.key);
    table.classList.toggle(`hide-col-${col.key}`, hidden);
    if (!hidden) totalWidth += col.width;
  }
  table.style.minWidth = `${Math.max(480, totalWidth)}px`;
  const btn = el("btnScopeCols");
  if (btn) {
    const shown = SCOPE_TOGGLEABLE_COLS.length - scopeHiddenCols.size;
    btn.textContent = `${t("btnCols")} (${shown}/${SCOPE_TOGGLEABLE_COLS.length})`;
  }
}

function renderScopeColsPopover() {
  const pop = el("scopeColsPopover");
  const btn = el("btnScopeCols");
  if (!pop) return;
  if (!scopeColsMenuWired && btn) {
    scopeColsMenuWired = true;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      pop.classList.toggle("open");
    });
    pop.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => pop.classList.remove("open"));
  }
  pop.innerHTML = "";
  for (const col of SCOPE_TOGGLEABLE_COLS) {
    const lbl = document.createElement("label");
    lbl.className = "cols-popover-item";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "scope-cb";
    cb.checked = !scopeHiddenCols.has(col.key);
    cb.addEventListener("change", () => {
      if (cb.checked) scopeHiddenCols.delete(col.key);
      else scopeHiddenCols.add(col.key);
      saveScopeHiddenCols();
      applyScopeColumnVisibility();
      renderScopeTable();
    });
    const span = document.createElement("span");
    span.textContent = t(col.labelKey);
    lbl.appendChild(cb);
    lbl.appendChild(span);
    pop.appendChild(lbl);
  }
  const foot = document.createElement("div");
  foot.className = "cols-popover-footer";
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "mini-btn";
  resetBtn.textContent = t("colsReset");
  resetBtn.addEventListener("click", () => {
    scopeHiddenCols = new Set(SCOPE_DEFAULT_HIDDEN_COLS);
    saveScopeHiddenCols();
    applyScopeColumnVisibility();
    renderScopeColsPopover();
    renderScopeTable();
  });
  foot.appendChild(resetBtn);
  pop.appendChild(foot);
}

function fmtContextCell(tokens, maxTokens) {
  const n = Number(tokens) || 0;
  if (n <= 0) return `<span style="color:var(--tud-muted)">-</span>`;
  const cls = n >= 150000 ? "ctx-red" : n >= 100000 ? "ctx-yellow" : "ctx-green";
  const tip = t("ctxTooltip", fmtNum(n), Number(maxTokens) > 0 ? fmtNum(maxTokens) : "");
  return `<span class="ctx-pill ${cls}" title="${esc(tip)}">${fmtNum(n)}</span>`;
}

function renderScopeTable() {
  applyScopeColumnVisibility();
  const visColCount = getScopeVisibleColCount();
  const tbody = el("scopeTable")?.querySelector("tbody");
  if (!tbody) return;

  const list = getFilteredAndSortedSessions();
  const killedTotal = lastSessions.reduce((acc, s) => {
    const childKilled = (s.members || []).filter((m) => m.killed).length;
    return acc + (s.killed ? 1 : 0) + childKilled;
  }, 0);
  updateHideKilledBtn(killedTotal);
  const qRaw = scopeSearch.trim();
  const qLower = qRaw.toLowerCase();
  const showAddCustom = ID_RE.test(qRaw) && !lastSessions.some((s) => s.id.toLowerCase() === qLower);
  el("btnAddCustomId").style.display = showAddCustom ? "inline-block" : "none";
  if (showAddCustom) el("btnAddCustomId").textContent = t("addCustomId", qRaw);

  updateScopeSummaryIndicators();
  updateFilterAndSortPills();

  const masterCb = el("chkScopeMaster");
  if (masterCb) {
    const visibleSel = list.filter((s) => selectedSessionIds.has(s.id)).length;
    masterCb.checked = list.length > 0 && visibleSel === list.length;
    masterCb.indeterminate = visibleSel > 0 && visibleSel < list.length;
  }

  tbody.innerHTML = "";
  if (lastSessions.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="${visColCount}" style="text-align:center;color:var(--tud-muted);padding:18px;">
          <div>${esc(t("emptyWindowSessions", getActiveTimeLabel()))}</div>
          <div class="empty-actions">
            <button type="button" class="mini-btn btn-primary" id="btnEmptySwitch7d">${esc(t("switch7dBtn"))}</button>
            <button type="button" class="mini-btn" id="btnEmptySwitchAll">${esc(t("switchAllBtn"))}</button>
          </div>
        </td>
      </tr>`;
    tbody.querySelector("#btnEmptySwitch7d")?.addEventListener("click", () => setPresetRange(604800));
    tbody.querySelector("#btnEmptySwitchAll")?.addEventListener("click", () => resetTimeRange(true));
    return;
  }

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${visColCount}" style="text-align:center;color:var(--tud-muted);padding:16px;">${esc(t("emptySessionsList"))}</td></tr>`;
    return;
  }

  const roles = t("roleLabels");

  for (const s of list) {
    const isParentSelected = selectedSessionIds.has(s.id);
    const visMembers = getVisibleMembersForSession(s);
    const includedChildren = visMembers.filter((m) => !excludedMemberIds.has(m.id));
    const hasExcluded = isParentSelected && visMembers.length > 0 && includedChildren.length < visMembers.length;
    const isParentChecked = isParentSelected && !hasExcluded;
    const isParentIndet = isParentSelected && hasExcluded && includedChildren.length > 0;
    const isCur = activeRootSessionId && s.id === activeRootSessionId;

    const matchingChildren = visMembers.filter((m) => {
      if (hideKilled && m.killed) return false;
      if (scopeRoleFilter !== "all" && m.roleType !== scopeRoleFilter) return false;
      if (qLower && !(s.id.toLowerCase().includes(qLower) || (s.title || "").toLowerCase().includes(qLower))) {
        return memberMatchesSearch(m, qLower);
      }
      return true;
    });
    const isExpanded =
      scopeViewMode === "tree" &&
      (expandedSessionIds.has(s.id) || ((qLower || scopeRoleFilter !== "all") && matchingChildren.length > 0));

    const tr = document.createElement("tr");
    tr.className =
      "clickable tree-row-parent" +
      (isParentSelected ? " row-in-scope" : "") +
      (s.killed ? " row-killed" : "");

    const chevronHtml =
      scopeViewMode === "tree" && visMembers.length > 0
        ? `<button type="button" class="tree-toggle-btn" aria-label="Expand">${isExpanded ? "&#9662;" : "&#9656;"}</button>`
        : scopeViewMode === "tree"
          ? `<span class="tree-spacer"></span>`
          : "";

    const timeVal = scopeSortBy === "created" ? s.createdTs : s.lastCallTs || s.updatedTs;

    tr.innerHTML = `
      <td data-col="cb" style="text-align:center;"><input type="checkbox" class="scope-cb row-cb" /></td>
      <td data-col="name" class="text-cell">
        <div class="scope-name-cell">
          ${chevronHtml}
          <strong class="scope-row-label" title="${esc((s.title || s.id) + " (" + s.id + ")")}">${esc(s.title || s.id.slice(0, 12))}</strong>
          ${isCur ? `<span class="tag-pill tag-current">${esc(t("currentBadge"))}</span>` : ""}
          <span class="tag-pill tag-count">${visMembers.length}</span>
          <button type="button" class="mini-btn scope-only-btn">${esc(t("onlyThis"))}</button>
        </div>
      </td>
      <td data-col="status">${formatStatusCell(s.status, Boolean(s.killed), s.inFlightCall)}</td>
      <td data-col="models">${formatModelHistoryBadges(s.modelBreakdown)}</td>
      <td data-col="calls" class="num">${s.calls || 0}${s.inFlight ? ` <span style="color:var(--tud-accent)">(+${s.inFlight})</span>` : ""}</td>
      <td data-col="input" class="num">${fmtNum(s.inputTokens || 0)}</td>
      <td data-col="cache" class="num">${fmtNum(s.cacheReadTokens || 0)} <span style="color:var(--tud-muted)">(${((s.cacheHitRate || 0) * 100).toFixed(0)}%)</span></td>
      <td data-col="output" class="num">${fmtNum(s.outputTokens || 0)}</td>
      <td data-col="total" class="num"><strong>${fmtNum(s.totalTokens || s.familyTokens || 0)}</strong></td>
      <td data-col="context" class="num">${fmtContextCell(s.contextTokens || s.lastContextTokens || 0, s.maxContextTokens || 0)}</td>
      <td data-col="llmTime" class="num">${fmtDur(s.sumLlmSec || 0)}</td>
      <td data-col="avgTtft" class="num">${(s.avgCallSec || 0).toFixed(1)}s / ${(s.avgTtftSec || 0).toFixed(1)}s</td>
      <td data-col="speed" class="num"><strong>${(s.effectiveOutTokPerSec || 0).toFixed(1)}</strong></td>
      <td data-col="time" class="num" style="color:var(--tud-muted)">${fmtShortDateTime(timeVal)}</td>
    `;

    const cb = tr.querySelector(".row-cb");
    cb.checked = isParentChecked;
    cb.indeterminate = isParentIndet;
    cb.addEventListener("click", (e) => e.stopPropagation());
    cb.addEventListener("change", () => {
      if (isParentSelected && !hasExcluded) {
        selectedSessionIds.delete(s.id);
        manuallyDeselectedSessionIds.add(s.id);
        for (const m of s.members || []) excludedMemberIds.delete(m.id);
      } else {
        selectedSessionIds.add(s.id);
        manuallyDeselectedSessionIds.delete(s.id);
        for (const m of s.members || []) excludedMemberIds.delete(m.id);
      }
      onScopeSelectionChanged(true);
    });

    const toggleExpandSession = () => {
      if (scopeViewMode !== "tree" || visMembers.length === 0) return;
      if (expandedSessionIds.has(s.id)) expandedSessionIds.delete(s.id);
      else expandedSessionIds.add(s.id);
      renderScopeTable();
    };

    tr.querySelector(".tree-toggle-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleExpandSession();
    });

    tr.querySelector(".scope-only-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      for (const other of lastSessions) {
        if (other.id !== s.id) manuallyDeselectedSessionIds.add(other.id);
      }
      manuallyDeselectedSessionIds.delete(s.id);
      selectedSessionIds = new Set([s.id]);
      excludedMemberIds.clear();
      expandedSessionIds.add(s.id);
      onScopeSelectionChanged(true);
    });

    tr.addEventListener("click", () => {
      toggleExpandSession();
    });

    tbody.appendChild(tr);

    // Tier-2 Member rows
    if (isExpanded && matchingChildren.length > 0) {
      const sortedKids = [...matchingChildren].sort((a, b) => {
        const kd = (a.killed ? 1 : 0) - (b.killed ? 1 : 0);
        if (kd !== 0) return kd;
        const order = { coordinator: 0, swarm_worker: 1, subagent: 2 };
        const rd = (order[a.roleType] ?? 9) - (order[b.roleType] ?? 9);
        return rd !== 0 ? rd : (b.totalTokens || 0) - (a.totalTokens || 0);
      });

      for (const m of sortedKids) {
        const isChildChecked = isParentSelected && !excludedMemberIds.has(m.id);
        const isMemberExp = expandedMemberIds.has(m.id);

        const mTr = document.createElement("tr");
        mTr.className =
          "clickable tree-row-child" +
          (isChildChecked ? " row-in-scope" : "") +
          (m.killed ? " row-killed" : "");

        mTr.innerHTML = `
          <td data-col="cb" style="text-align:center;"><input type="checkbox" class="scope-cb child-cb" /></td>
          <td data-col="name" class="text-cell">
            <div class="scope-name-cell">
              <span class="tree-indent"></span>
              <button type="button" class="tree-toggle-btn mem-toggle-btn" aria-label="Expand calls">${isMemberExp ? "&#9662;" : "&#9656;"}</button>
              <span class="scope-row-label" title="${esc(m.agentType && m.agentType !== m.name ? `${m.name} (${m.agentType})` : m.name)}">${esc(m.name)}</span>
              <span class="tag-pill tag-role">${esc(roles[m.roleType] || m.roleType)}</span>
              <button type="button" class="mini-btn scope-only-btn">${esc(t("onlyThis"))}</button>
            </div>
          </td>
          <td data-col="status">${formatStatusCell(m.status, m.killed, m.inFlightCall)}</td>
          <td data-col="models">${formatModelHistoryBadges(m.modelBreakdown)}</td>
          <td data-col="calls" class="num">${m.calls || 0}${m.inFlight ? ` <span style="color:var(--tud-accent)">(+${m.inFlight})</span>` : ""}</td>
          <td data-col="input" class="num">${fmtNum(m.inputTokens || 0)}</td>
          <td data-col="cache" class="num">${fmtNum(m.cacheReadTokens || 0)} <span style="color:var(--tud-muted)">(${((m.cacheHitRate || 0) * 100).toFixed(0)}%)</span></td>
          <td data-col="output" class="num">${fmtNum(m.outputTokens || 0)}</td>
          <td data-col="total" class="num"><strong>${fmtNum(m.totalTokens || 0)}</strong></td>
          <td data-col="context" class="num">${fmtContextCell(m.lastContextTokens || 0, m.maxContextTokens || 0)}</td>
          <td data-col="llmTime" class="num">${fmtDur(m.sumLlmSec || 0)}</td>
          <td data-col="avgTtft" class="num">${(m.avgCallSec || 0).toFixed(1)}s / ${(m.avgTtftSec || 0).toFixed(1)}s</td>
          <td data-col="speed" class="num"><strong>${(m.effectiveOutTokPerSec || 0).toFixed(1)}</strong></td>
          <td data-col="time" class="num" style="color:var(--tud-muted)">${m.lastCallTs ? fmtTime(m.lastCallTs) : "-"}</td>
        `;

        const childCb = mTr.querySelector(".child-cb");
        childCb.checked = isChildChecked;
        childCb.addEventListener("click", (e) => e.stopPropagation());
        childCb.addEventListener("change", () => {
          if (childCb.checked) {
            if (!selectedSessionIds.has(s.id)) {
              selectedSessionIds.add(s.id);
              manuallyDeselectedSessionIds.delete(s.id);
              for (const sib of visMembers) {
                if (sib.id !== m.id) excludedMemberIds.add(sib.id);
                else excludedMemberIds.delete(sib.id);
              }
            } else {
              excludedMemberIds.delete(m.id);
            }
          } else {
            excludedMemberIds.add(m.id);
            const remaining = visMembers.filter((sib) => !excludedMemberIds.has(sib.id));
            if (remaining.length === 0) {
              selectedSessionIds.delete(s.id);
              manuallyDeselectedSessionIds.add(s.id);
              for (const sib of s.members || []) excludedMemberIds.delete(sib.id);
            }
          }
          onScopeSelectionChanged(true);
        });

        const toggleMemberCalls = () => {
          if (expandedMemberIds.has(m.id)) {
            expandedMemberIds.delete(m.id);
            renderScopeTable();
          } else {
            expandedMemberIds.add(m.id);
            fetchMemberCalls(m.id, s.id, false);
          }
        };

        mTr.querySelector(".mem-toggle-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          toggleMemberCalls();
        });

        mTr.querySelector(".scope-only-btn").addEventListener("click", (e) => {
          e.stopPropagation();
          for (const other of lastSessions) {
            if (other.id !== s.id) manuallyDeselectedSessionIds.add(other.id);
          }
          manuallyDeselectedSessionIds.delete(s.id);
          selectedSessionIds = new Set([s.id]);
          excludedMemberIds.clear();
          for (const sib of s.members || []) {
            if (sib.id !== m.id) excludedMemberIds.add(sib.id);
          }
          expandedSessionIds.add(s.id);
          expandedMemberIds.add(m.id);
          fetchMemberCalls(m.id, s.id, false);
          onScopeSelectionChanged(true);
        });

        mTr.addEventListener("click", toggleMemberCalls);
        tbody.appendChild(mTr);

        // Tier-3 Inline LLM Call rows directly under expanded member
        if (isMemberExp) {
          const cached = memberCallsCache.get(m.id);
          if (!cached || cached.loading) {
            const loadTr = document.createElement("tr");
            loadTr.className = "tree-row-call";
            loadTr.innerHTML = `<td data-col="cb"></td><td colspan="${visColCount - 1}" style="color:var(--tud-muted);padding-left:38px;">${esc(t("loadingCalls"))}</td>`;
            tbody.appendChild(loadTr);
          } else if (!cached.calls || cached.calls.length === 0) {
            const noneTr = document.createElement("tr");
            noneTr.className = "tree-row-call";
            noneTr.innerHTML = `<td data-col="cb"></td><td colspan="${visColCount - 1}" style="color:var(--tud-muted);padding-left:38px;">${esc(t("noMemberCalls"))}</td>`;
            tbody.appendChild(noneTr);
          } else {
            for (const c of cached.calls) {
              const hitPct = c.input + c.cacheRead > 0 ? Math.round((c.cacheRead / (c.input + c.cacheRead)) * 100) : 0;
              const stHtml = c.inFlight
                ? `<span class="badge st-inflight">${esc(t("callRunning"))}</span>`
                : `<span class="badge st-idle">${esc(t("callDone"))}</span>`;
              const durText = c.inFlight
                ? `<span style="color:var(--tud-accent)">${c.elapsedSec != null ? c.elapsedSec.toFixed(1) + "s..." : "-"}</span>`
                : c.dur != null
                  ? c.dur.toFixed(2) + "s"
                  : "-";

              const cTr = document.createElement("tr");
              cTr.className = "tree-row-call";
              const ctxTokens = c.inFlight ? 0 : (c.input || 0) + (c.cacheRead || 0);
              cTr.innerHTML = `
                <td data-col="cb"></td>
                <td data-col="name" class="text-cell">
                  <div class="scope-name-cell">
                    <span class="tree-indent"></span>
                    <span class="tree-indent-2"></span>
                    <span class="call-step-tag">#${c.step}</span>
                  </div>
                </td>
                <td data-col="status">${stHtml}</td>
                <td data-col="models"><span class="badge ${modelBadgeClass(c.model)}">${esc(c.model)}</span></td>
                <td data-col="calls" class="num" style="color:var(--tud-muted)">1</td>
                <td data-col="input" class="num">${fmtNum(c.input)}</td>
                <td data-col="cache" class="num">${fmtNum(c.cacheRead)} <span style="color:var(--tud-muted)">(${hitPct}%)</span></td>
                <td data-col="output" class="num">${fmtNum(c.output)}${c.thinking ? ` <span style="color:var(--tud-muted)">(${c.thinking})</span>` : ""}</td>
                <td data-col="total" class="num">${fmtNum(c.totalTokens)}</td>
                <td data-col="context" class="num">${fmtContextCell(ctxTokens, 0)}</td>
                <td data-col="llmTime" class="num">${durText}</td>
                <td data-col="avgTtft" class="num">${c.ttft != null ? c.ttft.toFixed(2) + "s" : "-"}</td>
                <td data-col="speed" class="num">${c.outPerSec != null ? c.outPerSec.toFixed(1) : "-"}</td>
                <td data-col="time" class="num" style="color:var(--tud-muted)">${fmtTime(c.created)}</td>
              `;
              tbody.appendChild(cTr);
            }

            if (cached.totalInWindow > cached.calls.length) {
              const moreTr = document.createElement("tr");
              moreTr.className = "load-more-row";
              moreTr.innerHTML = `
                <td data-col="cb"></td>
                <td colspan="${visColCount - 1}" style="padding-left:38px;">
                  <button type="button" class="mini-btn btn-primary btn-load-more">${esc(t("loadMoreCalls", cached.calls.length, cached.totalInWindow))}</button>
                </td>`;
              moreTr.querySelector(".btn-load-more").addEventListener("click", (e) => {
                e.stopPropagation();
                fetchMemberCalls(m.id, s.id, true);
              });
              tbody.appendChild(moreTr);
            }
          }
        }
      }
    }
  }
}

function getExcludedMemberIdsArray() {
  if (excludedMemberIds.size === 0) return [];
  const valid = [];
  for (const s of lastSessions) {
    if (!selectedSessionIds.has(s.id)) continue;
    for (const m of s.members || []) {
      if (excludedMemberIds.has(m.id)) valid.push(m.id);
    }
  }
  return valid;
}

function onScopeSelectionChanged(immediate) {
  updateScopeSummaryIndicators();
  renderScopeTable();

  if (fetchDebounceId) clearTimeout(fetchDebounceId);
  if (immediate) fetchAndRender();
  else fetchDebounceId = setTimeout(fetchAndRender, 120);
}

async function loadSessionList() {
  try {
    const includeSubagents = el("includeSubagents").checked;
    const res = await callServer("list_sessions", {
      includeSubagents,
      onlyActiveInWindow: timeState.mode !== "full",
      ...getTimeQueryParams(),
    });
    lastSessions = res.sessions || [];
    if (!activeRootSessionId && res.defaultSession) {
      activeRootSessionId = res.defaultSession;
    }
    reconcileAutoAdd(lastSessions);
    updateScopeSummaryIndicators();
    renderScopeTable();
    return res;
  } catch {
    return null;
  }
}

async function fetchAndRender() {
  if (!initialized) return;

  const activeIds = getActiveSelectedIds();
  if (activeIds.length === 0) {
    lastData = null;
    hideError();
    el("emptyBanner").style.display = lastSessions.length > 0 ? "block" : "none";
    el("metricsSections").style.display = "none";
    el("sessionTitle").textContent = lastSessions.length === 0 ? t("defaultTitle") : t("pickerNone");
    el("sessionSubtitle").textContent = lastSessions.length === 0 ? getActiveTimeLabel() : "-";
    renderTimeToolbar(null);
    return;
  }

  if (isFetching) {
    pendingRefetch = true;
    return;
  }

  isFetching = true;
  pendingRefetch = false;
  el("emptyBanner").style.display = "none";
  el("metricsSections").style.display = "block";

  const includeSubagents = el("includeSubagents").checked;
  const excludeIds = getExcludedMemberIdsArray();
  const isAll =
    excludeIds.length === 0 &&
    timeState.mode === "full" &&
    lastSessions.length > 1 &&
    activeIds.length >= lastSessions.length &&
    lastSessions.every((s) => selectedSessionIds.has(s.id));

  try {
    const data = await callServer("get_session_metrics", {
      ids: isAll ? "all" : activeIds,
      includeSubagents,
      excludeMemberIds: excludeIds,
      ...getTimeQueryParams(),
    });
    hideError();
    lastData = data;
    renderAll(data);
  } catch (err) {
    showError(t("connectErr", err?.message || String(err)));
  } finally {
    isFetching = false;
    if (pendingRefetch) {
      pendingRefetch = false;
      fetchAndRender();
    }
  }
}

function showError(msg) {
  const b = el("errorBanner");
  b.textContent = msg;
  b.style.display = "block";
}

function hideError() {
  el("errorBanner").style.display = "none";
}

function renderAll(data) {
  const s = data.summary;
  const locale = resolvedLang() === "zh" ? "zh-CN" : "en-US";
  const updStr = new Date(data.generatedAt).toLocaleTimeString(locale, { hour12: false });

  if (data.isMulti) {
    el("sessionTitle").textContent = t("multiTitle", data.sessionIds.length, lastSessions.length);
    el("sessionSubtitle").textContent = t("subMulti", data.sessionIds.length, data.memberCounts.total, updStr);
  } else {
    el("sessionTitle").textContent = data.title || t("defaultTitle");
    el("sessionSubtitle").textContent =
      `${data.sessionId.slice(0, 8)}... | ${t("subMembers", data.memberCounts.total, data.memberCounts.swarmWorkers, data.memberCounts.subagents, updStr)}`;
  }

  el("kpiTotalTokens").textContent = fmtNum(s.totalTokens);
  el("kpiTotalSub").textContent = t("kpiTotalSub", fmtCompact(s.swarmOnly.totalTokens), fmtCompact(s.cacheReadTokens));

  el("kpiNonCached").textContent = fmtNum(s.nonCachedTokens);
  el("kpiCacheSub").textContent = t("kpiCacheSub", fmtCompact(s.inputTokens), (s.cacheHitRate * 100).toFixed(1));

  el("kpiOutput").textContent = fmtNum(s.outputTokens);
  el("kpiOutputSub").textContent = t("kpiOutputSub", fmtCompact(s.thinkingTokens), s.calls, s.inFlight);

  el("kpiWorkers").textContent = `${data.memberCounts.activeWorkers} / ${data.memberCounts.total}`;
  el("kpiWorkersSub").textContent =
    s.inFlight > 0
      ? t("kpiInFlightActive", s.inFlight)
      : t("kpiInFlightNone", data.status.replace("CASCADE_RUN_STATUS_", ""));

  el("kpiBurnRate").textContent = `${fmtCompact(s.recentBurn3m.totalTokensPerMin)}/m`;
  el("kpiTimeSub").textContent = t("kpiTimeSub", fmtDur(s.wallSec), fmtDur(s.sumLlmSec));

  updateScopeSummaryIndicators();
  renderChartsAndToolbar(data);
  renderModelTable(data);
  renderScopeTable();
}

function renderChartsAndToolbar(data) {
  renderTimeToolbar(data);
  renderTimelineChart(data);
  renderLatencyChart(data);
}

function renderTimeToolbar(data) {
  el("btnRangeToday").classList.toggle("active", timeState.mode === "today");
  el("btnRange15m").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 900);
  el("btnRange1h").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 3600);
  el("btnRange24h").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 86400);
  el("btnRange7d").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 604800);
  el("btnRangeAll").classList.toggle("active", timeState.mode === "full");
  el("btnRangeCustom").classList.toggle("active", timeState.customOpen || timeState.mode === "custom");

  const subRow = el("timeSubRow");
  subRow.style.display = timeState.customOpen ? "flex" : "none";

  const eff = getEffectiveRange(data);
  if (!data || !eff) {
    el("rangeSummary").textContent = "";
    if (timeState.customOpen) {
      const nowSec = Math.floor(Date.now() / 1000);
      if (!el("rangeStartInput").value) el("rangeStartInput").value = tsToLocalInputValue(getLocalTodayStartSec());
      if (!el("rangeEndInput").value) el("rangeEndInput").value = tsToLocalInputValue(nowSec);
    }
    return;
  }

  const pts = data.callSeries || [];
  const totalCalls = data.fullCallCount ?? data.callSeriesTotal ?? pts.length;
  const effSpan = Math.max(1, eff.end - eff.start);
  const bucketSec = data.timelineBucketSec || chooseBucketSec(effSpan);
  const shownCount =
    data.callSeriesSampled && data.appliedRange && Math.abs(eff.start - data.appliedRange.startTs) < 2 && Math.abs(eff.end - data.appliedRange.endTs) < 2
      ? (data.callSeriesTotal ?? pts.length)
      : pts.filter((p) => p.ts >= eff.start && p.ts <= eff.end).length;

  el("lblTimelineNote").textContent = t("timelineNote", fmtBucketLabel(bucketSec));
  el("rangeSummary").textContent = t("callsInRange", shownCount, totalCalls, fmtBucketLabel(bucketSec));

  const startIn = el("rangeStartInput");
  const endIn = el("rangeEndInput");
  if (document.activeElement !== startIn) startIn.value = tsToLocalInputValue(eff.start);
  if (document.activeElement !== endIn) endIn.value = tsToLocalInputValue(eff.end);
}

function renderModelTable(data) {
  const tbody = el("modelTable").querySelector("tbody");
  tbody.innerHTML = "";
  const maxSpeed = Math.max(1, ...data.byModel.map((m) => m.effectiveOutTokPerSec || 0));

  for (const m of data.byModel) {
    const tr = document.createElement("tr");
    const color = modelColor(m.model);
    const barPct = Math.min(100, (m.effectiveOutTokPerSec / maxSpeed) * 100);
    tr.innerHTML = `
      <td><span class="badge ${modelBadgeClass(m.model)}">${esc(m.model)}</span></td>
      <td class="num">${m.calls}${m.inFlight ? ` <span style="color:var(--tud-accent)">(+${m.inFlight})</span>` : ""}</td>
      <td class="num">${fmtTime(m.firstTs)} - ${fmtTime(m.lastTs)} (${fmtDur(m.wallSec)})</td>
      <td class="num">${fmtDur(m.sumLlmSec)}</td>
      <td class="num">${fmtNum(m.inputTokens)}</td>
      <td class="num">${fmtNum(m.cacheReadTokens)} <span style="color:var(--tud-muted)">(${(m.cacheHitRate * 100).toFixed(1)}%)</span></td>
      <td class="num">${fmtNum(m.outputTokens)}${m.thinkingTokens ? ` <span style="color:var(--tud-muted)">(${fmtCompact(m.thinkingTokens)})</span>` : ""}</td>
      <td class="num"><strong>${fmtNum(m.totalTokens)}</strong></td>
      <td class="num">${m.avgCallSec.toFixed(2)}s / ${m.medianCallSec.toFixed(1)}s / ${m.p90CallSec.toFixed(1)}s</td>
      <td class="num">${m.avgTtftSec.toFixed(2)}s</td>
      <td class="num">
        <strong>${m.effectiveOutTokPerSec.toFixed(1)}</strong>
        <span class="speed-bar-bg"><span class="speed-bar-fill" style="width:${barPct.toFixed(1)}%;background:${color};"></span></span>
      </td>
      <td class="num">${m.streamOutTokPerSec.toFixed(1)}</td>
    `;
    tbody.appendChild(tr);
  }

  const insight = el("opusInsight");
  if (data.opusBreakdown && data.opusBreakdown.swarmBurst.calls > 0) {
    const pre = data.opusBreakdown.preSwarm;
    const burst = data.opusBreakdown.swarmBurst;
    insight.style.display = "flex";
    insight.innerHTML = `
      <div><strong>${esc(t("opusInsightPrefix"))}</strong></div>
      <div>${t("opusPreSwarm", fmtDur(pre.wallSec), pre.calls, fmtCompact(pre.totalTokens))}</div>
      <div>${t("opusSwarmBurst", fmtDur(burst.wallSec), fmtDur(burst.sumLlmSec), burst.calls, fmtCompact(burst.totalTokens), burst.effectiveOutTokPerSec.toFixed(1))}</div>
    `;
  } else {
    insight.style.display = "none";
  }
}

function attachChartInteractions(svg, W, pad, viewStart, viewEnd, ch) {
  if (!svg) return;
  const cw = W - pad.left - pad.right;
  const span = Math.max(1, viewEnd - viewStart);

  function clientXToSvgX(clientX) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return pad.left;
    const rawX = ((clientX - rect.left) / rect.width) * W;
    return Math.max(pad.left, Math.min(W - pad.right, rawX));
  }

  function svgXToTs(x) {
    return viewStart + ((x - pad.left) / cw) * span;
  }

  svg.addEventListener("dblclick", (e) => {
    e.preventDefault();
    hideTip();
    setTodayRange(true);
  });

  svg.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      hideTip();
      const anchorX = clientXToSvgX(e.clientX);
      const anchorTs = svgXToTs(anchorX);
      zoomRange(e.deltaY < 0 ? 0.7 : 1.4, anchorTs);
    },
    { passive: false }
  );

  svg.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const rawX = ((e.clientX - rect.left) / rect.width) * W;
    if (rawX < pad.left || rawX > W - pad.right) return;

    const startX = rawX;
    let curX = startX;
    const ns = "http://www.w3.org/2000/svg";
    const brushRect = document.createElementNS(ns, "rect");
    brushRect.setAttribute("class", "brush-rect");
    brushRect.setAttribute("y", String(pad.top));
    brushRect.setAttribute("height", String(ch));
    brushRect.setAttribute("x", String(startX));
    brushRect.setAttribute("width", "0");

    const brushLabel = document.createElementNS(ns, "text");
    brushLabel.setAttribute("class", "brush-label");
    brushLabel.setAttribute("y", String(pad.top + 12));
    brushLabel.setAttribute("text-anchor", "middle");

    svg.appendChild(brushRect);
    svg.appendChild(brushLabel);

    const multi = isMultiDaySpan(viewStart, viewEnd);

    const onMove = (ev) => {
      curX = clientXToSvgX(ev.clientX);
      const x1 = Math.min(startX, curX);
      const x2 = Math.max(startX, curX);
      brushRect.setAttribute("x", x1.toFixed(1));
      brushRect.setAttribute("width", Math.max(1, x2 - x1).toFixed(1));
      if (x2 - x1 >= 6) {
        const t1 = svgXToTs(x1);
        const t2 = svgXToTs(x2);
        brushLabel.setAttribute("x", ((x1 + x2) / 2).toFixed(1));
        brushLabel.textContent = `${fmtAxisTime(t1, t2 - t1, multi)} ~ ${fmtAxisTime(t2, t2 - t1, multi)}`;
      } else {
        brushLabel.textContent = "";
      }
    };

    const onUp = (ev) => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      brushRect.remove();
      brushLabel.remove();
      curX = clientXToSvgX(ev.clientX);
      const x1 = Math.min(startX, curX);
      const x2 = Math.max(startX, curX);
      if (x2 - x1 >= 6) {
        setCustomRange(svgXToTs(x1), svgXToTs(x2));
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });
}

function renderTimelineChart(data) {
  const box = el("timelineChart");
  const metric = el("timelineMetric").value;
  const allPts = data.callSeries || [];
  const eff = getEffectiveRange(data);

  const models = data.byModel.map((m) => m.model);
  el("chartLegend").innerHTML = models
    .map((m) => `<span class="legend-item"><span class="legend-swatch" style="background:${modelColor(m)}"></span>${esc(m)}</span>`)
    .join("");

  if (!eff || allPts.length === 0) {
    box.innerHTML = `<div style="color:var(--tud-muted);padding:34px 12px;text-align:center;">${esc(t("noTimelineData"))}</div>`;
    return;
  }

  const viewStart = eff.start;
  const viewEnd = eff.end;
  const span = Math.max(1, viewEnd - viewStart);
  const useServerBuckets = Array.isArray(data.timelineBuckets) && data.timelineBuckets.length > 0 && (!data.appliedRange || (Math.abs(viewStart - data.appliedRange.startTs) < 5 && Math.abs(viewEnd - data.appliedRange.endTs) < 5));
  const bucketSec = useServerBuckets ? (data.timelineBucketSec || chooseBucketSec(span)) : chooseBucketSec(span);
  const multi = isMultiDaySpan(viewStart, viewEnd);
  const pts = allPts.filter((p) => p.ts >= viewStart && p.ts <= viewEnd);

  const W = 620;
  const H = 175;
  const pad = { top: 10, right: 12, bottom: 24, left: 48 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  if (!useServerBuckets && pts.length === 0) {
    box.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--tud-muted)" font-size="11.5">${esc(t("noTimelineData"))}</text></svg>`;
    attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
    return;
  }

  let buckets = [];
  if (useServerBuckets) {
    const valIdx = metric === "outputTokens" ? 2 : metric === "nonCachedTokens" ? 1 : 0;
    buckets = data.timelineBuckets.map((b) => {
      const byModel = {};
      for (const [m, arr] of Object.entries(b.byModel || {})) {
        byModel[m] = Array.isArray(arr) ? arr[valIdx] || 0 : 0;
      }
      return { ts: b.ts, byModel };
    });
  } else {
    const bucketMap = new Map();
    for (const p of pts) {
      const bTs = Math.floor(p.ts / bucketSec) * bucketSec;
      if (!bucketMap.has(bTs)) bucketMap.set(bTs, {});
      const slot = bucketMap.get(bTs);
      const val =
        metric === "outputTokens"
          ? p.out
          : metric === "nonCachedTokens"
            ? p.input + p.out
            : p.input + p.cacheRead + p.out;
      slot[p.model] = (slot[p.model] || 0) + val;
    }
    buckets = [...bucketMap.entries()].sort((a, b) => a[0] - b[0]).map(([ts, byModel]) => ({ ts, byModel }));
  }
  const totals = buckets.map((b) => models.reduce((acc, m) => acc + (b.byModel[m] || 0), 0));
  const maxVal = Math.max(10, ...totals);
  const barW = Math.max(3, Math.min(26, (bucketSec / span) * cw - 1.5));

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="overflow:visible;">`;
  for (let g = 0; g <= 4; g++) {
    const y = pad.top + (ch * g) / 4;
    const val = maxVal * (1 - g / 4);
    svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--tud-border)" stroke-dasharray="3 3" />`;
    svg += `<text x="${pad.left - 6}" y="${y + 3.5}" text-anchor="end" fill="var(--tud-muted)" font-size="10" font-family="monospace">${fmtCompact(val)}</text>`;
  }

  for (const b of buckets) {
    const bStart = Math.max(viewStart, b.ts);
    const bCenter = Math.min(viewEnd, bStart + bucketSec * 0.5);
    const xCenter = pad.left + ((bCenter - viewStart) / span) * cw;
    const x = Math.max(pad.left, Math.min(W - pad.right - barW, xCenter - barW / 2));
    let yCursor = pad.top + ch;
    const tipRange = `${fmtTooltipTime(b.ts, multi)} ~ ${fmtTooltipTime(b.ts + bucketSec, multi)}`;
    for (const m of models) {
      const val = b.byModel[m] || 0;
      if (val <= 0) continue;
      const bh = (val / maxVal) * ch;
      yCursor -= bh;
      svg += `<rect class="tbar" x="${x.toFixed(1)}" y="${yCursor.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1.5, bh).toFixed(1)}" fill="${modelColor(m)}" rx="1.5" data-tip="${esc(tipRange)} | ${esc(m)}: ${fmtNum(val)}"></rect>`;
    }
  }

  for (let i = 0; i <= 4; i++) {
    const ts = viewStart + (span * i) / 4;
    const x = pad.left + (cw * i) / 4;
    svg += `<text x="${x.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="var(--tud-muted)" font-size="10" font-family="monospace">${esc(fmtAxisTime(ts, span, multi))}</text>`;
  }

  svg += `</svg>`;
  box.innerHTML = svg;

  box.querySelectorAll(".tbar").forEach((node) => {
    node.addEventListener("mousemove", (e) => showTip(e, node.getAttribute("data-tip")));
    node.addEventListener("mouseleave", hideTip);
  });
  attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
}

function renderLatencyChart(data) {
  const box = el("latencyChart");
  const allPts = data.callSeries || [];
  const eff = getEffectiveRange(data);
  if (!eff || allPts.length === 0) {
    box.innerHTML = `<div style="color:var(--tud-muted);padding:34px 12px;text-align:center;">${esc(t("noLatencyData"))}</div>`;
    return;
  }

  const viewStart = eff.start;
  const viewEnd = eff.end;
  const span = Math.max(1, viewEnd - viewStart);
  const multi = isMultiDaySpan(viewStart, viewEnd);
  const pts = allPts.filter((p) => p.ts >= viewStart && p.ts <= viewEnd);

  const W = 620;
  const H = 175;
  const pad = { top: 10, right: 12, bottom: 24, left: 40 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  if (pts.length === 0) {
    box.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--tud-muted)" font-size="11.5">${esc(t("noLatencyData"))}</text></svg>`;
    attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
    return;
  }

  const maxDur = Math.max(10, ...pts.map((p) => p.dur));

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}">`;
  for (let g = 0; g <= 4; g++) {
    const y = pad.top + (ch * g) / 4;
    const val = maxDur * (1 - g / 4);
    svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--tud-border)" stroke-dasharray="3 3" />`;
    svg += `<text x="${pad.left - 6}" y="${y + 3.5}" text-anchor="end" fill="var(--tud-muted)" font-size="10" font-family="monospace">${val.toFixed(0)}s</text>`;
  }

  for (const p of pts) {
    const x = pad.left + ((p.ts - viewStart) / span) * cw;
    const y = pad.top + ch - (p.dur / maxDur) * ch;
    const tip = t("tipDot", p, fmtTooltipTime(p.ts, multi), data.isMulti);
    svg += `<circle class="cdot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${modelColor(p.model)}" fill-opacity="0.84" stroke="var(--tud-bg)" stroke-width="0.7" data-tip="${esc(tip)}"></circle>`;
  }

  for (let i = 0; i <= 4; i++) {
    const ts = viewStart + (span * i) / 4;
    const x = pad.left + (cw * i) / 4;
    svg += `<text x="${x.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="var(--tud-muted)" font-size="10" font-family="monospace">${esc(fmtAxisTime(ts, span, multi))}</text>`;
  }

  svg += `</svg>`;
  box.innerHTML = svg;

  box.querySelectorAll(".cdot").forEach((node) => {
    node.addEventListener("mousemove", (e) => showTip(e, node.getAttribute("data-tip").replace(/\n/g, "<br>")));
    node.addEventListener("mouseleave", hideTip);
  });
  attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
}

function showTip(e, html) {
  const tip = el("tooltip");
  tip.innerHTML = html;
  tip.style.display = "block";
  tip.style.left = Math.min(window.innerWidth - 330, e.clientX + 12) + "px";
  tip.style.top = Math.min(window.innerHeight - 90, e.clientY + 12) + "px";
}

function hideTip() {
  el("tooltip").style.display = "none";
}

function resetTimer() {
  if (timerId) clearInterval(timerId);
  const ms = Number(el("refreshRate").value);
  updateLiveBadgeText();
  if (ms > 0) {
    timerId = setInterval(async () => {
      await loadSessionList();
      await fetchAndRender();
      await refreshExpandedMemberCalls();
    }, ms);
  }
}

function closePopovers() {
  el("settingsPopover").classList.remove("open");
  el("settingsBtn").classList.remove("active");
  el("settingsBtn").setAttribute("aria-expanded", "false");
}

el("settingsBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  const pop = el("settingsPopover");
  const willOpen = !pop.classList.contains("open");
  closePopovers();
  if (willOpen) {
    pop.classList.add("open");
    el("settingsBtn").classList.add("active");
    el("settingsBtn").setAttribute("aria-expanded", "true");
  }
});

el("settingsPopover").addEventListener("click", (e) => e.stopPropagation());
document.addEventListener("click", () => closePopovers());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePopovers();
});

el("scopeJumpPill").addEventListener("click", () => {
  el("scopeTableCard").scrollIntoView({ behavior: "smooth", block: "start" });
});

el("btnHideKilled").addEventListener("click", async () => {
  hideKilled = !hideKilled;
  renderScopeTable();
  try {
    await callServer("save_prefs", { hideKilled });
  } catch {
    // ignore
  }
});

el("btnAutoAddNew").addEventListener("click", async () => {
  autoAddNew = !autoAddNew;
  if (autoAddNew) {
    reconcileAutoAdd(lastSessions);
    onScopeSelectionChanged(true);
  } else {
    updateSegmentedControls();
  }
  try {
    await callServer("save_prefs", { autoAddNew });
  } catch {
    // ignore
  }
});

document.querySelectorAll("#scopeViewToggle .seg-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    scopeViewMode = btn.getAttribute("data-view") === "plain" ? "plain" : "tree";
    updateSegmentedControls();
    updateScopeSummaryIndicators();
    renderScopeTable();
    try {
      await callServer("save_prefs", { scopeView: scopeViewMode });
    } catch {
      // ignore
    }
  });
});

el("btnToggleExpandAll").addEventListener("click", () => {
  const visible = getFilteredAndSortedSessions();
  const hasAny = visible.some((s) => expandedSessionIds.has(s.id));
  if (hasAny) {
    for (const s of visible) expandedSessionIds.delete(s.id);
    expandedMemberIds.clear();
  } else {
    for (const s of visible) expandedSessionIds.add(s.id);
  }
  updateScopeSummaryIndicators();
  renderScopeTable();
});

el("scopeSearchInput").addEventListener("input", (e) => {
  scopeSearch = e.target.value;
  el("scopeSearchClearBtn").style.display = scopeSearch ? "inline-block" : "none";
  renderScopeTable();
});

el("scopeSearchClearBtn").addEventListener("click", () => {
  scopeSearch = "";
  el("scopeSearchInput").value = "";
  el("scopeSearchClearBtn").style.display = "none";
  renderScopeTable();
  el("scopeSearchInput").focus();
});

el("btnAddCustomId").addEventListener("click", () => {
  const q = scopeSearch.trim();
  if (!ID_RE.test(q)) return;
  selectedSessionIds.add(q);
  manuallyDeselectedSessionIds.delete(q);
  onScopeSelectionChanged(true);
});

document.querySelectorAll("#statusFilterPills .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    scopeStatusFilter = btn.getAttribute("data-status") || "all";
    updateFilterAndSortPills();
    renderScopeTable();
  });
});

document.querySelectorAll("#roleFilterPills .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    scopeRoleFilter = btn.getAttribute("data-role") || "all";
    updateFilterAndSortPills();
    renderScopeTable();
  });
});

function setSort(col) {
  if (scopeSortBy === col) {
    scopeSortDir = scopeSortDir === "asc" ? "desc" : "asc";
  } else {
    scopeSortBy = col;
    scopeSortDir = col === "name" ? "asc" : "desc";
  }
  updateFilterAndSortPills();
  renderScopeTable();
}

document.querySelectorAll("#scopeTable th.sort-th").forEach((th) => {
  th.addEventListener("click", () => {
    const col = th.getAttribute("data-sort");
    if (col) setSort(col);
  });
});

el("chkScopeMaster").addEventListener("change", (e) => {
  const visible = getFilteredAndSortedSessions();
  if (e.target.checked) {
    for (const s of visible) {
      selectedSessionIds.add(s.id);
      manuallyDeselectedSessionIds.delete(s.id);
      for (const m of s.members || []) excludedMemberIds.delete(m.id);
    }
  } else {
    for (const s of visible) {
      selectedSessionIds.delete(s.id);
      manuallyDeselectedSessionIds.add(s.id);
      for (const m of s.members || []) excludedMemberIds.delete(m.id);
    }
  }
  onScopeSelectionChanged(true);
});

el("btnScopePickAll").addEventListener("click", () => {
  const visible = getFilteredAndSortedSessions();
  for (const s of visible) {
    selectedSessionIds.add(s.id);
    manuallyDeselectedSessionIds.delete(s.id);
    for (const m of s.members || []) excludedMemberIds.delete(m.id);
  }
  onScopeSelectionChanged(true);
});

el("btnScopePickCurrent").addEventListener("click", () => {
  if (!activeRootSessionId) return;
  for (const s of lastSessions) {
    if (s.id !== activeRootSessionId) manuallyDeselectedSessionIds.add(s.id);
  }
  manuallyDeselectedSessionIds.delete(activeRootSessionId);
  selectedSessionIds = new Set([activeRootSessionId]);
  excludedMemberIds.clear();
  expandedSessionIds.add(activeRootSessionId);
  onScopeSelectionChanged(true);
});

el("btnScopePickClear").addEventListener("click", () => {
  for (const s of lastSessions) manuallyDeselectedSessionIds.add(s.id);
  selectedSessionIds.clear();
  excludedMemberIds.clear();
  onScopeSelectionChanged(true);
});

document.querySelectorAll("#themeSegmented .seg-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    themePref = btn.getAttribute("data-theme-val");
    syncTheme();
    try {
      await callServer("save_prefs", { theme: themePref });
    } catch {
      // ignore
    }
  });
});

document.querySelectorAll("#langSegmented .seg-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    langPref = btn.getAttribute("data-lang-val");
    applyStaticTranslations();
    if (lastData) renderAll(lastData);
    try {
      await callServer("save_prefs", { lang: langPref });
    } catch {
      // ignore
    }
  });
});

function applyManualTimeRange() {
  const s = localInputValueToTs(el("rangeStartInput").value);
  const e = localInputValueToTs(el("rangeEndInput").value);
  if (!Number.isFinite(s) || !Number.isFinite(e) || s >= e) {
    showError(t("invalidRangeErr"));
    return;
  }
  hideError();
  setCustomRange(s, e);
}

el("btnRangeToday").addEventListener("click", () => setTodayRange(true));
el("btnRange15m").addEventListener("click", () => setPresetRange(900));
el("btnRange1h").addEventListener("click", () => setPresetRange(3600));
el("btnRange24h").addEventListener("click", () => setPresetRange(86400));
el("btnRange7d").addEventListener("click", () => setPresetRange(604800));
el("btnRangeAll").addEventListener("click", () => resetTimeRange(true));
el("btnRangeCustom").addEventListener("click", () => {
  timeState.customOpen = !timeState.customOpen;
  renderTimeToolbar(lastData);
});
el("btnZoomIn").addEventListener("click", () => zoomRange(0.5));
el("btnZoomOut").addEventListener("click", () => zoomRange(2.0));
el("btnZoomReset").addEventListener("click", () => setTodayRange(true));
el("btnApplyRange").addEventListener("click", applyManualTimeRange);
el("rangeStartInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") applyManualTimeRange();
});
el("rangeEndInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") applyManualTimeRange();
});

el("includeSubagents").addEventListener("change", async () => {
  await loadSessionList();
  await fetchAndRender();
});
el("timelineMetric").addEventListener("change", () => lastData && renderTimelineChart(lastData));
el("refreshRate").addEventListener("change", resetTimer);
el("refreshNowBtn").addEventListener("click", async () => {
  await loadSessionList();
  await fetchAndRender();
  await refreshExpandedMemberCalls();
});

function applyHostContext(ctx) {
  if (!ctx) return;
  if (ctx.theme === "light" || ctx.theme === "dark") hostTheme = ctx.theme;
  if (typeof ctx.locale === "string" && ctx.locale) hostLocale = ctx.locale;
  syncTheme();
  if (initialized) {
    applyStaticTranslations();
    if (lastData) renderAll(lastData);
  }
}

async function applyToolOpenArgs(payload) {
  if (!payload || payload.mode !== "open") return false;
  toolSelectionApplied = true;
  if (typeof payload.includeSubagents === "boolean") {
    el("includeSubagents").checked = payload.includeSubagents;
  }
  excludedMemberIds.clear();
  if (payload.all) {
    timeState.mode = "full";
    await loadSessionList();
    selectedSessionIds = new Set(lastSessions.map((s) => s.id));
  } else if (Array.isArray(payload.selectedSessionIds) && payload.selectedSessionIds.length > 0) {
    const requested = payload.selectedSessionIds;
    activeRootSessionId = requested[0];
    // If explicitly requested session is not active Today, switch to All Time so it is visible
    if (lastSessions.length === 0 || !requested.every((id) => lastSessions.some((s) => s.id === id))) {
      timeState.mode = "full";
      await loadSessionList();
    }
    selectedSessionIds = new Set(requested);
    expandedSessionIds.add(activeRootSessionId);
  }
  updateScopeSummaryIndicators();
  renderScopeTable();
  return true;
}

// Register MCP Apps handlers BEFORE calling app.connect()
app.onhostcontextchanged = (ctx) => applyHostContext(ctx);

app.ontoolinput = ({ arguments: args }) => {
  if (args && typeof args.includeSubagents === "boolean") {
    el("includeSubagents").checked = args.includeSubagents;
  }
};

app.ontoolresult = (result) => {
  const sc = result?.structuredContent;
  if (sc && initialized) {
    applyToolOpenArgs(sc).then((applied) => {
      if (applied) fetchAndRender();
    });
  }
};

async function init() {
  syncTheme();
  applyStaticTranslations();

  await app.connect();
  applyHostContext(app.getHostContext());

  try {
    const prefs = await callServer("get_prefs", {});
    if (prefs?.lang && ["auto", "zh", "en"].includes(prefs.lang)) langPref = prefs.lang;
    if (prefs?.theme && ["auto", "dark", "light"].includes(prefs.theme)) themePref = prefs.theme;
    if (prefs?.scopeView && ["tree", "plain"].includes(prefs.scopeView)) scopeViewMode = prefs.scopeView;
    if (typeof prefs?.autoAddNew === "boolean") autoAddNew = prefs.autoAddNew;
    if (typeof prefs?.hideKilled === "boolean") hideKilled = prefs.hideKilled;
    if (Array.isArray(prefs?.scopeHiddenCols)) {
      const validKeys = new Set(SCOPE_TOGGLEABLE_COLS.map((c) => c.key));
      scopeHiddenCols = new Set(prefs.scopeHiddenCols.filter((k) => validKeys.has(k)));
    }
  } catch {
    // ignore preference load errors
  }

  syncTheme();
  await loadSessionList();

  if (!toolSelectionApplied && selectedSessionIds.size === 0 && lastSessions[0]?.id) {
    selectedSessionIds = new Set([lastSessions[0].id]);
    activeRootSessionId = lastSessions[0].id;
  }
  if (lastSessions[0]?.id) {
    expandedSessionIds.add(lastSessions[0].id);
  }

  initialized = true;
  applyStaticTranslations();
  await fetchAndRender();
  resetTimer();
}

init();
