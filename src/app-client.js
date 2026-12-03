import { App } from "@modelcontextprotocol/ext-apps";

const I18N = {
  zh: {
    pageTitle: "Token 用量监控看板",
    defaultTitle: "Session & Swarm Token 监控看板",
    multiTitle: (n, total) => (n >= total && total > 1 ? `全部 ${n} 个会话汇总` : `已选 ${n} 个会话汇总`),
    live: "LIVE",
    paused: "已暂停",
    refresh2s: "2s 刷新",
    refresh5s: "5s 刷新",
    refresh10s: "10s 刷新",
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
    emptySelectionBanner: "当前未选择任何会话，请在下方「会话与 Worker 作用域明细」表格中勾选至少一个会话。",
    kpiTotal: "总 Token 消耗 (Total)",
    kpiNonCached: "非缓存输入 + 输出 (Non-Cached)",
    kpiOutput: "总输出 Token & 调用次数",
    kpiWorkers: "Workers / In-Flight 实时调用",
    kpiBurn: "近 3 分钟实时速率 & 时长",
    kpiTotalSub: (swarmTok, cacheTok) => `仅 Swarm: ${swarmTok} | 含 ${cacheTok} 缓存`,
    kpiCacheSub: (inp, hit) => `Input: ${inp} | 缓存命中: ${hit}%`,
    kpiOutputSub: (think, calls, inflight) => `Thinking: ${think} | 调用: ${calls} (+${inflight} 进行中)`,
    kpiInFlightActive: (n) => `${n} 个调用正在等待/生成中`,
    kpiInFlightNone: (st) => `当前无 In-Flight 调用 (${st})`,
    kpiTimeSub: (wall, llm) => `墙钟 ${wall} | 累计 LLM ${llm}`,
    modelSectionTitle: "模型耗时、Token 与速度对比",
    modelSectionNote: "注：端到端速度 = Output / 完整调用耗时 (含首包等待/思考)；流式速度 = Output / 首包到结束耗时",
    thModel: "模型",
    thModelCalls: "调用 (进行中)",
    thModelWindow: "时间窗口 (墙钟)",
    thModelLlmTime: "累计 LLM 耗时",
    thModelInput: "非缓存 Input",
    thModelCache: "Cache Read (命中率)",
    thModelOutput: "Output (Thinking)",
    thModelTotal: "总 Token",
    thModelLatency: "均值 / P50 / P90 耗时",
    thModelTtft: "平均 TTFT 等待",
    thModelEffSpeed: "端到端 tok/s",
    thModelStreamSpeed: "流式 tok/s",
    opusInsightPrefix: "Opus 阶段拆解：",
    opusPreSwarm: (wall, calls, tok) => `前期规划 (Coordinator): <strong>${wall}</strong> 墙钟 · ${calls} 次调用 · <strong>${tok}</strong> tokens`,
    opusSwarmBurst: (wall, llm, calls, tok, spd) => `Swarm 并发爆发: <strong>${wall}</strong> 墙钟 (累计计算 ${llm}) · ${calls} 次调用 · <strong>${tok}</strong> tokens (${spd} tok/s)`,
    timelineTitle: "Token 消耗趋势",
    timelineNote: (b) => `按模型堆叠 (${b} 粒度) · 拖拽选区全局缩放 / 双击重置`,
    metricTotal: "Total Tokens",
    metricNonCached: "Non-Cached (Input + Output)",
    metricOutput: "Output Tokens",
    noTimelineData: "当前时间窗口内无调用数据",
    latencyTitle: "单次调用耗时分布 (秒)",
    latencyNote: "拖拽框选时间段 / Ctrl+滚轮缩放 / 双击重置",
    noLatencyData: "当前时间窗口内无调用数据",
    timeRangeLabel: "全局时间窗:",
    allRange: "全部",
    last15m: "近 15m",
    last1h: "近 1h",
    last6h: "近 6h",
    last24h: "近 24h",
    customRange: "自定义",
    burstLabel: (idx, s, e) => `活跃段 ${idx} (${s}~${e})`,
    zoomIn: "放大 +",
    zoomOut: "缩小 -",
    resetZoom: "重置",
    startTime: "起",
    endTime: "止",
    applyTime: "应用",
    callsInRange: (shown, total, b) => `窗口内 ${shown} / ${total} 次调用 · 分片 ${b}`,
    invalidRangeErr: "请填写有效的起止时间（开始时间需早于结束时间）",
    scopeTableTitle: "会话与 Worker 作用域明细",
    scopeTableNote: "勾选行可将对应会话或成员纳入上方所有指标；点击行主体可筛选下方调用流",
    viewTree: "层级树",
    viewPlain: "平铺会话",
    expandAll: "全部展开",
    collapseAll: "全部折叠",
    scopeBadge: (sel, tot, mem) => `已选 ${sel} / ${tot} 会话 · ${mem} 成员`,
    scopeSearchPlaceholder: "按会话名、ID、Worker 或模型筛选...",
    addCustomId: (id) => `+ 添加并选中 ${id}`,
    filterAll: "全部状态",
    filterRunning: "仅运行中",
    filterActiveInRange: "仅窗口内有活动",
    filterSelected: "仅已勾选",
    roleAll: "全部角色",
    sortUpdated: "按更新时间",
    sortCreated: "按开启时间",
    sortTokens: "按窗口 Token",
    sortCalls: "按窗口调用",
    sortLlmTime: "按 LLM 耗时",
    sortSize: "按数据大小",
    sortSteps: "按步数",
    sortName: "按名称",
    sortDirAsc: "升序",
    sortDirDesc: "降序",
    pickAll: "全选可见",
    pickCurrent: "仅当前",
    pickClear: "清空",
    onlyThis: "仅看",
    currentBadge: "当前",
    membersUnit: "成员",
    stepsUnit: "步",
    emptySessionsList: "没有匹配的会话或成员",
    clearFilter: "清除调用筛选",
    thScopeName: "会话 / 成员",
    thScopeStatus: "状态 / 当前调用",
    thScopeModels: "模型历程",
    thScopeCalls: "调用",
    thScopeInput: "非缓存 Input",
    thScopeCache: "Cache Read (命中)",
    thScopeOutput: "Output",
    thScopeTotal: "总 Token",
    thScopeLlmTime: "LLM 耗时",
    thScopeAvgTtft: "均耗时 / TTFT",
    thScopeSpeed: "端到端 tok/s",
    thScopeTime: "更新时间",
    roleLabels: { coordinator: "协调器", swarm_worker: "Swarm Worker", subagent: "Subagent" },
    stRunning: "运行中",
    stIdle: "空闲",
    stKilled: "已结束",
    stInFlight: (sec) => `进行中 ${sec}s`,
    callsTitle: "实时 & 最近 LLM 调用流",
    callsFilterPrefix: (w) => `(筛选: ${w})`,
    callsNote: "In-Flight 调用会实时递增计时，完成后自动计算准确 Token 与速度",
    thCallStart: "开始时间",
    thCallWorker: "Worker",
    thCallStep: "Step",
    thCallModel: "模型",
    thCallStatus: "状态",
    thCallInput: "Input",
    thCallCache: "Cache Read",
    thCallOutput: "Output (Think)",
    thCallTtft: "TTFT 等待",
    thCallDuration: "总耗时",
    thCallSpeed: "端到端 tok/s",
    callRunning: "进行中",
    callDone: "已完成",
    subMembers: (total, swarm, sub, upd) => `成员: ${total} (Swarm: ${swarm}, Subagents: ${sub}) | 更新于 ${upd}`,
    subMulti: (cnt, members, upd) => `${cnt} 个会话 · ${members} 个成员 | 更新于 ${upd}`,
    tipDot: (p, timeStr, isMulti) => `${isMulti ? `[${p.sessionTitle}] ` : ""}${p.worker} #${p.step} (${p.model})\n开始: ${timeStr} | 耗时: ${p.dur}s (TTFT ${p.ttft ?? "-"}s)\nOutput: ${p.out} tok (${p.outPerSec} tok/s)`,
    connectErr: (m) => `获取数据失败: ${m}`,
  },
  en: {
    pageTitle: "Token Usage Dashboard",
    defaultTitle: "Session & Swarm Token Dashboard",
    multiTitle: (n, total) => (n >= total && total > 1 ? `All ${n} Sessions` : `${n} Sessions Combined`),
    live: "LIVE",
    paused: "PAUSED",
    refresh2s: "2s poll",
    refresh5s: "5s poll",
    refresh10s: "10s poll",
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
    kpiTotal: "Total Tokens",
    kpiNonCached: "Non-Cached (Input + Output)",
    kpiOutput: "Output Tokens & Calls",
    kpiWorkers: "Workers / In-Flight Calls",
    kpiBurn: "3m Burn Rate & Duration",
    kpiTotalSub: (swarmTok, cacheTok) => `Swarm-only: ${swarmTok} | Cached: ${cacheTok}`,
    kpiCacheSub: (inp, hit) => `Input: ${inp} | Cache Hit: ${hit}%`,
    kpiOutputSub: (think, calls, inflight) => `Thinking: ${think} | Calls: ${calls} (+${inflight} running)`,
    kpiInFlightActive: (n) => `${n} call(s) waiting or streaming`,
    kpiInFlightNone: (st) => `No in-flight calls (${st})`,
    kpiTimeSub: (wall, llm) => `Wall ${wall} | Sum LLM ${llm}`,
    modelSectionTitle: "Model Latency, Token & Throughput Comparison",
    modelSectionNote: "Effective speed = Output / total call duration (incl. TTFT); Stream speed = Output / first-token-to-end duration",
    thModel: "Model",
    thModelCalls: "Calls (Active)",
    thModelWindow: "Time Window (Wall)",
    thModelLlmTime: "Sum LLM Time",
    thModelInput: "Non-Cached In",
    thModelCache: "Cache Read (Hit %)",
    thModelOutput: "Output (Thinking)",
    thModelTotal: "Total Tokens",
    thModelLatency: "Avg / P50 / P90 Dur",
    thModelTtft: "Avg TTFT",
    thModelEffSpeed: "Eff tok/s",
    thModelStreamSpeed: "Stream tok/s",
    opusInsightPrefix: "Opus Phases:",
    opusPreSwarm: (wall, calls, tok) => `Pre-Swarm (Coordinator): <strong>${wall}</strong> wall · ${calls} calls · <strong>${tok}</strong> tokens`,
    opusSwarmBurst: (wall, llm, calls, tok, spd) => `Swarm Burst: <strong>${wall}</strong> wall (${llm} compute) · ${calls} calls · <strong>${tok}</strong> tokens (${spd} tok/s)`,
    timelineTitle: "Token Burn Trend",
    timelineNote: (b) => `Stacked by model (${b} buckets) · Drag to zoom globally / Dbl-click reset`,
    metricTotal: "Total Tokens",
    metricNonCached: "Non-Cached (Input + Output)",
    metricOutput: "Output Tokens",
    noTimelineData: "No calls in selected time range",
    latencyTitle: "Per-Call Duration Distribution (s)",
    latencyNote: "Drag to brush range / Ctrl+wheel zoom / Dbl-click reset",
    noLatencyData: "No calls in selected time range",
    timeRangeLabel: "Time Frame:",
    allRange: "All",
    last15m: "Last 15m",
    last1h: "Last 1h",
    last6h: "Last 6h",
    last24h: "Last 24h",
    customRange: "Custom",
    burstLabel: (idx, s, e) => `Burst ${idx} (${s}~${e})`,
    zoomIn: "Zoom +",
    zoomOut: "Zoom -",
    resetZoom: "Reset",
    startTime: "From",
    endTime: "To",
    applyTime: "Apply",
    callsInRange: (shown, total, b) => `${shown} / ${total} calls in view · ${b} buckets`,
    invalidRangeErr: "Enter a valid start and end time (start must be before end)",
    scopeTableTitle: "Sessions & Workers Scope",
    scopeTableNote: "Check sessions or workers to include in all metrics above; click any row to filter recent calls below",
    viewTree: "Tree",
    viewPlain: "Plain",
    expandAll: "Expand All",
    collapseAll: "Collapse All",
    scopeBadge: (sel, tot, mem) => `${sel} / ${tot} sessions · ${mem} members`,
    scopeSearchPlaceholder: "Filter by session, ID, worker, or model...",
    addCustomId: (id) => `+ Add & select ${id}`,
    filterAll: "All status",
    filterRunning: "Running only",
    filterActiveInRange: "Active in range",
    filterSelected: "Selected only",
    roleAll: "All roles",
    sortUpdated: "Updated time",
    sortCreated: "Started time",
    sortTokens: "Window tokens",
    sortCalls: "Window calls",
    sortLlmTime: "LLM time",
    sortSize: "DB size",
    sortSteps: "Steps",
    sortName: "Name",
    sortDirAsc: "Ascending",
    sortDirDesc: "Descending",
    pickAll: "Select all",
    pickCurrent: "Current only",
    pickClear: "Clear",
    onlyThis: "Only",
    currentBadge: "Current",
    membersUnit: "members",
    stepsUnit: "steps",
    emptySessionsList: "No matching sessions or members",
    clearFilter: "Clear Call Filter",
    thScopeName: "Session / Member",
    thScopeStatus: "Status / Active Call",
    thScopeModels: "Model History",
    thScopeCalls: "Calls",
    thScopeInput: "Input",
    thScopeCache: "Cache Read (Hit)",
    thScopeOutput: "Output",
    thScopeTotal: "Total Tokens",
    thScopeLlmTime: "LLM Time",
    thScopeAvgTtft: "Avg / TTFT",
    thScopeSpeed: "Eff tok/s",
    thScopeTime: "Updated",
    roleLabels: { coordinator: "Coordinator", swarm_worker: "Swarm Worker", subagent: "Subagent" },
    stRunning: "RUNNING",
    stIdle: "IDLE",
    stKilled: "KILLED",
    stInFlight: (sec) => `IN-FLIGHT ${sec}s`,
    callsTitle: "Live & Recent LLM Calls",
    callsFilterPrefix: (w) => `(Filtered: ${w})`,
    callsNote: "In-flight calls tick live and resolve exact tokens & speed on completion",
    thCallStart: "Start",
    thCallWorker: "Worker",
    thCallStep: "Step",
    thCallModel: "Model",
    thCallStatus: "Status",
    thCallInput: "Input",
    thCallCache: "Cache Read",
    thCallOutput: "Output (Think)",
    thCallTtft: "TTFT",
    thCallDuration: "Duration",
    thCallSpeed: "Eff tok/s",
    callRunning: "RUNNING",
    callDone: "DONE",
    subMembers: (total, swarm, sub, upd) => `Members: ${total} (Swarm: ${swarm}, Subagents: ${sub}) | Updated: ${upd}`,
    subMulti: (cnt, members, upd) => `${cnt} sessions · ${members} members | Updated: ${upd}`,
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

const app = new App({ name: "Token Usage Dashboard", version: "2.1.0" }, {});

let hostTheme = null;
let hostLocale = null;
let langPref = "auto";
let themePref = "auto";
let scopeViewMode = "tree"; // "tree" | "plain"

let activeRootSessionId = "";
let selectedSessionIds = new Set();
let excludedMemberIds = new Set();
let expandedSessionIds = new Set();
let focusedCallFilter = null; // { type: "member"|"session", key?, sessionId?, label }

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
let scopeStatusFilter = "all"; // "all" | "running" | "activeInRange" | "selected"
let scopeRoleFilter = "all"; // "all" | "coordinator" | "swarm_worker" | "subagent"
let scopeSortBy = "updated";
let scopeSortDir = "desc";

const timeState = {
  mode: "full", // "full" | "preset" | "custom"
  presetSec: null,
  start: null,
  end: null,
  customOpen: false,
};

const MIN_ZOOM_SPAN_SEC = 30;
const CLUSTER_GAP_SEC = 1800;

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
  if (hostTheme === "light" || hostTheme === "dark") {
    return hostTheme;
  }
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

function syncTheme() {
  const next =
    themePref === "light" || themePref === "dark"
      ? themePref
      : detectHostOrSystemTheme();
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
  if (res?.structuredContent !== undefined) {
    return res.structuredContent;
  }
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
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) | 0;
  }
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
  };
  if (immediate) {
    run();
  } else {
    timeRefreshDebounceId = setTimeout(run, 140);
  }
}

function resetTimeRange(refresh = true) {
  timeState.mode = "full";
  timeState.presetSec = null;
  timeState.start = null;
  timeState.end = null;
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

function detectClusters(pts) {
  if (!pts || pts.length === 0) return [];
  const clusters = [];
  let cur = { start: pts[0].ts, end: pts[0].ts, count: 1 };
  for (let i = 1; i < pts.length; i++) {
    const ts = pts[i].ts;
    if (ts - cur.end > CLUSTER_GAP_SEC) {
      clusters.push(cur);
      cur = { start: ts, end: ts, count: 1 };
    } else {
      cur.end = ts;
      cur.count++;
    }
  }
  clusters.push(cur);
  return clusters;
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
  el("btnRangeAll").textContent = t("allRange");
  el("btnRange15m").textContent = t("last15m");
  el("btnRange1h").textContent = t("last1h");
  el("btnRange6h").textContent = t("last6h");
  el("btnRange24h").textContent = t("last24h");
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
  el("btnViewTree").textContent = t("viewTree");
  el("btnViewPlain").textContent = t("viewPlain");
  el("clearWorkerFilterBtn").textContent = t("clearFilter");
  el("scopeSearchInput").placeholder = t("scopeSearchPlaceholder");

  const stOpts = el("scopeStatusFilter").options;
  stOpts[0].textContent = t("filterAll");
  stOpts[1].textContent = t("filterRunning");
  stOpts[2].textContent = t("filterActiveInRange");
  stOpts[3].textContent = t("filterSelected");

  const rRoleOpts = el("scopeRoleFilter").options;
  rRoleOpts[0].textContent = t("roleAll");
  rRoleOpts[1].textContent = t("roleLabels").coordinator;
  rRoleOpts[2].textContent = t("roleLabels").swarm_worker;
  rRoleOpts[3].textContent = t("roleLabels").subagent;

  const sOpts = el("scopeSortBy").options;
  sOpts[0].textContent = t("sortUpdated");
  sOpts[1].textContent = t("sortCreated");
  sOpts[2].textContent = t("sortTokens");
  sOpts[3].textContent = t("sortCalls");
  sOpts[4].textContent = t("sortLlmTime");
  sOpts[5].textContent = t("sortSize");
  sOpts[6].textContent = t("sortSteps");
  sOpts[7].textContent = t("sortName");
  el("scopeSortDirBtn").innerHTML = scopeSortDir === "asc" ? "&#8593;" : "&#8595;";
  el("scopeSortDirBtn").title = scopeSortDir === "asc" ? t("sortDirAsc") : t("sortDirDesc");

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
  updateScopeHeaderSortIndicators();

  el("lblCallsTitle").textContent = t("callsTitle");
  el("lblCallsNote").textContent = t("callsNote");
  el("thCallStart").textContent = t("thCallStart");
  el("thCallWorker").textContent = t("thCallWorker");
  el("thCallStep").textContent = t("thCallStep");
  el("thCallModel").textContent = t("thCallModel");
  el("thCallStatus").textContent = t("thCallStatus");
  el("thCallInput").textContent = t("thCallInput");
  el("thCallCache").textContent = t("thCallCache");
  el("thCallOutput").textContent = t("thCallOutput");
  el("thCallTtft").textContent = t("thCallTtft");
  el("thCallDuration").textContent = t("thCallDuration");
  el("thCallSpeed").textContent = t("thCallSpeed");

  el("emptyBanner").textContent = t("emptySelectionBanner");

  updateSegmentedControls();
  updateLiveBadgeText();
  updateScopeSummaryIndicators();
  renderScopeTable();
  renderTimeToolbar(lastData);
}

function updateScopeHeaderSortIndicators() {
  const arrow = (col) =>
    scopeSortBy === col ? (scopeSortDir === "asc" ? " \u2191" : " \u2193") : "";
  el("thScopeName").textContent = t("thScopeName") + arrow("name");
  el("thScopeCalls").textContent = t("thScopeCalls") + arrow("calls");
  el("thScopeTotal").textContent = t("thScopeTotal") + arrow("tokens");
  el("thScopeLlmTime").textContent = t("thScopeLlmTime") + arrow("llmTime");
  const timeKey = scopeSortBy === "created" ? "created" : "updated";
  el("thScopeTime").textContent =
    (scopeSortBy === "created" ? t("sortCreated").replace(/^按/, "") : t("thScopeTime")) +
    arrow(timeKey);

  document.querySelectorAll("#scopeTable th.sort-th").forEach((th) => {
    const col = th.getAttribute("data-sort");
    const isSorted =
      col === scopeSortBy || (col === "updated" && scopeSortBy === "created");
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

function updateScopeSummaryIndicators() {
  const selSess = selectedSessionIds.size;
  const totSess = lastSessions.length;
  let selMembers = 0;
  for (const s of lastSessions) {
    if (selectedSessionIds.has(s.id)) {
      selMembers += countSelectedMembersForSession(s);
    }
  }
  el("scopeJumpCount").textContent = `${selSess}/${totSess}`;
  el("scopeSelectionBadge").textContent = t("scopeBadge", selSess, totSess, selMembers);
  el("btnScopePickCurrent").style.display = activeRootSessionId ? "inline-block" : "none";
  el("btnToggleExpandAll").style.display = scopeViewMode === "tree" ? "inline-block" : "none";
  el("scopeRoleFilter").style.display = scopeViewMode === "tree" ? "inline-block" : "none";

  const hasExpanded = lastSessions.some((s) => expandedSessionIds.has(s.id));
  el("btnToggleExpandAll").textContent = hasExpanded ? t("collapseAll") : t("expandAll");
}

function sessionMatchesSearch(s, q) {
  if (!q) return true;
  if (s.id.toLowerCase().includes(q) || (s.title || "").toLowerCase().includes(q)) {
    return true;
  }
  if ((s.modelsUsed || []).some((m) => m.toLowerCase().includes(q))) {
    return true;
  }
  if (scopeViewMode === "tree") {
    return getVisibleMembersForSession(s).some((m) => memberMatchesSearch(m, q));
  }
  return false;
}

function memberMatchesSearch(m, q) {
  if (!q) return true;
  return (
    m.id.toLowerCase().includes(q) ||
    (m.name || "").toLowerCase().includes(q) ||
    (m.roleType || "").toLowerCase().includes(q) ||
    (m.modelsUsed || []).some((mod) => mod.toLowerCase().includes(q))
  );
}

function getFilteredAndSortedSessions() {
  const q = scopeSearch.trim().toLowerCase();
  const list = lastSessions.filter((s) => {
    if (scopeStatusFilter === "selected" && !selectedSessionIds.has(s.id)) return false;
    if (scopeStatusFilter === "running") {
      const isRun = (s.activeCount || 0) > 0 || s.status === "CASCADE_RUN_STATUS_RUNNING" || (s.inFlight || 0) > 0;
      if (!isRun) return false;
    }
    if (scopeStatusFilter === "activeInRange") {
      if ((s.calls || 0) <= 0 && (s.inFlight || 0) <= 0) return false;
    }
    return sessionMatchesSearch(s, q);
  });

  const dir = scopeSortDir === "asc" ? 1 : -1;
  list.sort((a, b) => {
    if (scopeSortBy === "name") return dir * (a.title || a.id).localeCompare(b.title || b.id);
    if (scopeSortBy === "created") return dir * ((a.createdTs || 0) - (b.createdTs || 0));
    if (scopeSortBy === "tokens") return dir * ((a.familyTokens || 0) - (b.familyTokens || 0));
    if (scopeSortBy === "calls") return dir * ((a.calls || 0) - (b.calls || 0));
    if (scopeSortBy === "llmTime") return dir * ((a.sumLlmSec || 0) - (b.sumLlmSec || 0));
    if (scopeSortBy === "size") return dir * ((a.dbBytes || 0) - (b.dbBytes || 0));
    if (scopeSortBy === "steps") return dir * ((a.familySteps || a.stepCount || 0) - (b.familySteps || b.stepCount || 0));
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

function renderScopeTable() {
  const tbody = el("scopeTable")?.querySelector("tbody");
  if (!tbody) return;

  const list = getFilteredAndSortedSessions();
  const qRaw = scopeSearch.trim();
  const qLower = qRaw.toLowerCase();
  const showAddCustom =
    ID_RE.test(qRaw) && !lastSessions.some((s) => s.id.toLowerCase() === qLower);
  el("btnAddCustomId").style.display = showAddCustom ? "inline-block" : "none";
  if (showAddCustom) {
    el("btnAddCustomId").textContent = t("addCustomId", qRaw);
  }

  el("clearWorkerFilterBtn").style.display = focusedCallFilter ? "inline-block" : "none";
  updateScopeSummaryIndicators();
  updateScopeHeaderSortIndicators();

  const masterCb = el("chkScopeMaster");
  if (masterCb) {
    const visibleSel = list.filter((s) => selectedSessionIds.has(s.id)).length;
    masterCb.checked = list.length > 0 && visibleSel === list.length;
    masterCb.indeterminate = visibleSel > 0 && visibleSel < list.length;
  }

  tbody.innerHTML = "";
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="13" style="text-align:center;color:var(--tud-muted);padding:20px;">${esc(t("emptySessionsList"))}</td></tr>`;
    return;
  }

  const timeActive = timeState.mode !== "full";
  const roles = t("roleLabels");

  for (const s of list) {
    const isParentSelected = selectedSessionIds.has(s.id);
    const visMembers = getVisibleMembersForSession(s);
    const includedChildren = visMembers.filter((m) => !excludedMemberIds.has(m.id));
    const hasExcluded = isParentSelected && visMembers.length > 0 && includedChildren.length < visMembers.length;
    const isParentChecked = isParentSelected && !hasExcluded;
    const isParentIndet = isParentSelected && hasExcluded && includedChildren.length > 0;
    const isDimmed = timeActive && (s.calls || 0) === 0 && (s.inFlight || 0) === 0;
    const isCur = activeRootSessionId && s.id === activeRootSessionId;
    const isFocused = focusedCallFilter?.type === "session" && focusedCallFilter.sessionId === s.id;

    // Auto-expand matching sessions when filtering by search/role in tree mode
    const matchingChildren = visMembers.filter((m) => {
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
      (isFocused ? " row-focused" : "") +
      (isDimmed ? " row-dimmed" : "");

    const chevronHtml =
      scopeViewMode === "tree" && visMembers.length > 0
        ? `<button type="button" class="tree-toggle-btn" aria-label="Expand">${isExpanded ? "&#9662;" : "&#9656;"}</button>`
        : scopeViewMode === "tree"
          ? `<span class="tree-spacer"></span>`
          : "";

    const timeVal = scopeSortBy === "created" ? s.createdTs : s.updatedTs;

    tr.innerHTML = `
      <td style="text-align:center;"><input type="checkbox" class="scope-cb row-cb" /></td>
      <td class="text-cell">
        <div class="scope-name-cell">
          ${chevronHtml}
          <strong class="scope-row-label" title="${esc((s.title || s.id) + " (" + s.id + ")")}">${esc(s.title || s.id.slice(0, 12))}</strong>
          ${isCur ? `<span class="tag-pill tag-current">${esc(t("currentBadge"))}</span>` : ""}
          <span class="tag-pill tag-count">${visMembers.length || s.memberCount || 1}</span>
          <button type="button" class="mini-btn scope-only-btn">${esc(t("onlyThis"))}</button>
        </div>
      </td>
      <td>${formatStatusCell(s.status, false, s.inFlightCall)}</td>
      <td>${formatModelHistoryBadges(s.modelBreakdown)}</td>
      <td class="num">${s.calls || 0}${s.inFlight ? ` <span style="color:var(--tud-accent)">(+${s.inFlight})</span>` : ""}</td>
      <td class="num">${fmtNum(s.inputTokens || 0)}</td>
      <td class="num">${fmtNum(s.cacheReadTokens || 0)} <span style="color:var(--tud-muted)">(${((s.cacheHitRate || 0) * 100).toFixed(0)}%)</span></td>
      <td class="num">${fmtNum(s.outputTokens || 0)}</td>
      <td class="num"><strong>${fmtNum(s.totalTokens || s.familyTokens || 0)}</strong></td>
      <td class="num">${fmtDur(s.sumLlmSec || 0)}</td>
      <td class="num">${(s.avgCallSec || 0).toFixed(1)}s / ${(s.avgTtftSec || 0).toFixed(1)}s</td>
      <td class="num"><strong>${(s.effectiveOutTokPerSec || 0).toFixed(1)}</strong></td>
      <td class="num" style="color:var(--tud-muted)">${fmtShortDateTime(timeVal)}</td>
    `;

    const cb = tr.querySelector(".row-cb");
    cb.checked = isParentChecked;
    cb.indeterminate = isParentIndet;

    cb.addEventListener("click", (e) => e.stopPropagation());
    cb.addEventListener("change", () => {
      if (isParentSelected && !hasExcluded) {
        selectedSessionIds.delete(s.id);
        for (const m of s.members || []) excludedMemberIds.delete(m.id);
      } else {
        selectedSessionIds.add(s.id);
        for (const m of s.members || []) excludedMemberIds.delete(m.id);
      }
      onScopeSelectionChanged(true);
    });

    const toggleBtn = tr.querySelector(".tree-toggle-btn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (expandedSessionIds.has(s.id)) expandedSessionIds.delete(s.id);
        else expandedSessionIds.add(s.id);
        renderScopeTable();
      });
    }

    const onlyBtn = tr.querySelector(".scope-only-btn");
    onlyBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectedSessionIds = new Set([s.id]);
      excludedMemberIds.clear();
      expandedSessionIds.add(s.id);
      onScopeSelectionChanged(true);
    });

    tr.addEventListener("click", () => {
      if (!selectedSessionIds.has(s.id)) {
        selectedSessionIds.add(s.id);
        for (const m of s.members || []) excludedMemberIds.delete(m.id);
        focusedCallFilter = { type: "session", sessionId: s.id, label: s.title || s.id.slice(0, 8) };
        onScopeSelectionChanged(true);
        return;
      }
      if (isFocused) {
        focusedCallFilter = null;
      } else {
        focusedCallFilter = { type: "session", sessionId: s.id, label: s.title || s.id.slice(0, 8) };
      }
      renderScopeTable();
      if (lastData) renderCallsTable(lastData);
    });

    tbody.appendChild(tr);

    // Render Tier-2 Child Rows when expanded in Tree mode
    if (isExpanded && matchingChildren.length > 0) {
      const sortedKids = [...matchingChildren].sort((a, b) => {
        const order = { coordinator: 0, swarm_worker: 1, subagent: 2 };
        const rd = (order[a.roleType] ?? 9) - (order[b.roleType] ?? 9);
        return rd !== 0 ? rd : (b.totalTokens || 0) - (a.totalTokens || 0);
      });

      for (const m of sortedKids) {
        const isChildChecked = isParentSelected && !excludedMemberIds.has(m.id);
        const childDimmed = timeActive && (m.calls || 0) === 0 && (m.inFlight || 0) === 0;
        const mKey = m.workerKey || `${s.id}:${m.id}`;
        const isChildFocused = focusedCallFilter?.type === "member" && focusedCallFilter.key === mKey;

        const mTr = document.createElement("tr");
        mTr.className =
          "clickable tree-row-child" +
          (isChildChecked ? " row-in-scope" : "") +
          (isChildFocused ? " row-focused" : "") +
          (childDimmed ? " row-dimmed" : "");

        mTr.innerHTML = `
          <td style="text-align:center;"><input type="checkbox" class="scope-cb child-cb" /></td>
          <td class="text-cell">
            <div class="scope-name-cell">
              <span class="tree-indent"></span>
              <span class="scope-row-label" title="${esc(m.name)}">${esc(m.name)}</span>
              <span class="tag-pill tag-role">${esc(roles[m.roleType] || m.roleType)}</span>
              <button type="button" class="mini-btn scope-only-btn">${esc(t("onlyThis"))}</button>
            </div>
          </td>
          <td>${formatStatusCell(m.status, m.killed, m.inFlightCall)}</td>
          <td>${formatModelHistoryBadges(m.modelBreakdown)}</td>
          <td class="num">${m.calls || 0}${m.inFlight ? ` <span style="color:var(--tud-accent)">(+${m.inFlight})</span>` : ""}</td>
          <td class="num">${fmtNum(m.inputTokens || 0)}</td>
          <td class="num">${fmtNum(m.cacheReadTokens || 0)} <span style="color:var(--tud-muted)">(${((m.cacheHitRate || 0) * 100).toFixed(0)}%)</span></td>
          <td class="num">${fmtNum(m.outputTokens || 0)}</td>
          <td class="num"><strong>${fmtNum(m.totalTokens || 0)}</strong></td>
          <td class="num">${fmtDur(m.sumLlmSec || 0)}</td>
          <td class="num">${(m.avgCallSec || 0).toFixed(1)}s / ${(m.avgTtftSec || 0).toFixed(1)}s</td>
          <td class="num"><strong>${(m.effectiveOutTokPerSec || 0).toFixed(1)}</strong></td>
          <td class="num" style="color:var(--tud-muted)">-</td>
        `;

        const childCb = mTr.querySelector(".child-cb");
        childCb.checked = isChildChecked;
        childCb.addEventListener("click", (e) => e.stopPropagation());
        childCb.addEventListener("change", () => {
          if (childCb.checked) {
            if (!selectedSessionIds.has(s.id)) {
              selectedSessionIds.add(s.id);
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
              for (const sib of s.members || []) excludedMemberIds.delete(sib.id);
            }
          }
          onScopeSelectionChanged(true);
        });

        const childOnlyBtn = mTr.querySelector(".scope-only-btn");
        childOnlyBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          selectedSessionIds = new Set([s.id]);
          excludedMemberIds.clear();
          for (const sib of s.members || []) {
            if (sib.id !== m.id) excludedMemberIds.add(sib.id);
          }
          expandedSessionIds.add(s.id);
          onScopeSelectionChanged(true);
        });

        mTr.addEventListener("click", () => {
          if (!selectedSessionIds.has(s.id) || excludedMemberIds.has(m.id)) {
            selectedSessionIds.add(s.id);
            excludedMemberIds.delete(m.id);
          }
          const label = selectedSessionIds.size > 1 ? `${s.title || s.id.slice(0, 8)} / ${m.name}` : m.name;
          if (isChildFocused) {
            focusedCallFilter = null;
          } else {
            focusedCallFilter = { type: "member", key: mKey, memberId: m.id, label };
          }
          renderScopeTable();
          if (lastData) renderCallsTable(lastData);
        });

        tbody.appendChild(mTr);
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
  focusedCallFilter = null;
  updateScopeSummaryIndicators();
  renderScopeTable();

  if (fetchDebounceId) clearTimeout(fetchDebounceId);
  if (immediate) {
    fetchAndRender();
  } else {
    fetchDebounceId = setTimeout(fetchAndRender, 120);
  }
}

async function loadSessionList() {
  try {
    const includeSubagents = el("includeSubagents").checked;
    const res = await callServer("list_sessions", {
      includeSubagents,
      ...getTimeQueryParams(),
    });
    lastSessions = res.sessions || [];
    if (!activeRootSessionId && res.defaultSession) {
      activeRootSessionId = res.defaultSession;
    }
    updateScopeSummaryIndicators();
    renderScopeTable();
    return res;
  } catch {
    return null;
  }
}

async function fetchAndRender() {
  if (!initialized) return;

  if (selectedSessionIds.size === 0) {
    lastData = null;
    hideError();
    el("emptyBanner").style.display = "block";
    el("metricsSections").style.display = "none";
    el("callsCard").style.display = "none";
    el("sessionTitle").textContent = t("pickerNone");
    el("sessionSubtitle").textContent = "-";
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
  el("callsCard").style.display = "block";

  const includeSubagents = el("includeSubagents").checked;
  const excludeIds = getExcludedMemberIdsArray();
  const idsArr = [...selectedSessionIds];
  const isAll =
    excludeIds.length === 0 &&
    lastSessions.length > 1 &&
    idsArr.length >= lastSessions.length &&
    lastSessions.every((s) => selectedSessionIds.has(s.id));

  try {
    const data = await callServer("get_session_metrics", {
      ids: isAll ? "all" : idsArr,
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
  renderCallsTable(data);
}

function renderChartsAndToolbar(data) {
  renderTimeToolbar(data);
  renderTimelineChart(data);
  renderLatencyChart(data);
}

function renderTimeToolbar(data) {
  el("btnRangeAll").classList.toggle("active", timeState.mode === "full");
  el("btnRange15m").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 900);
  el("btnRange1h").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 3600);
  el("btnRange6h").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 21600);
  el("btnRange24h").classList.toggle("active", timeState.mode === "preset" && timeState.presetSec === 86400);
  el("btnRangeCustom").classList.toggle("active", timeState.customOpen || timeState.mode === "custom");

  const burstBox = el("burstChips");
  burstBox.innerHTML = "";
  const customPanel = el("customRangePanel");
  const subRow = el("timeSubRow");

  const eff = getEffectiveRange(data);
  const bounds = getDataBounds(data);

  if (!data || !eff) {
    el("rangeSummary").textContent = "";
    customPanel.style.display = timeState.customOpen ? "flex" : "none";
    subRow.style.display = timeState.customOpen ? "flex" : "none";
    if (timeState.customOpen) {
      const nowSec = Math.floor(Date.now() / 1000);
      const startIn = el("rangeStartInput");
      const endIn = el("rangeEndInput");
      if (!startIn.value) startIn.value = tsToLocalInputValue(nowSec - 3600);
      if (!endIn.value) endIn.value = tsToLocalInputValue(nowSec);
    }
    return;
  }

  const pts = data.callSeries || [];
  const totalCalls = data.fullCallCount ?? pts.length;
  const effSpan = Math.max(1, eff.end - eff.start);
  const bucketSec = chooseBucketSec(effSpan);
  const shownCount = pts.filter((p) => p.ts >= eff.start && p.ts <= eff.end).length;

  el("lblTimelineNote").textContent = t("timelineNote", fmtBucketLabel(bucketSec));
  el("rangeSummary").textContent = t("callsInRange", shownCount, totalCalls, fmtBucketLabel(bucketSec));

  const clusters = Array.isArray(data.fullBursts) ? data.fullBursts : detectClusters(pts);
  if (clusters.length > 1) {
    const multi = bounds ? isMultiDaySpan(bounds.minTs, bounds.maxTs) : false;
    clusters.forEach((cl, idx) => {
      const pad = Math.max(30, (cl.end - cl.start) * 0.05);
      const cs = cl.start - pad;
      const ce = cl.end + pad;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn burst";
      const isAct =
        timeState.mode === "custom" &&
        Math.abs(eff.start - cs) < 2 &&
        Math.abs(eff.end - ce) < 2;
      btn.classList.toggle("active", isAct);
      const sLabel = fmtAxisTime(cl.start, cl.end - cl.start, multi);
      const eLabel = fmtAxisTime(cl.end, cl.end - cl.start, multi);
      btn.textContent = `${t("burstLabel", idx + 1, sLabel, eLabel)} · ${cl.count}`;
      btn.onclick = () => setCustomRange(cs, ce);
      burstBox.appendChild(btn);
    });
  }

  customPanel.style.display = timeState.customOpen ? "flex" : "none";
  subRow.style.display = timeState.customOpen || clusters.length > 1 ? "flex" : "none";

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
    resetTimeRange(true);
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
    box.innerHTML = `<div style="color:var(--tud-muted);padding:40px;text-align:center;">${esc(t("noTimelineData"))}</div>`;
    return;
  }

  const viewStart = eff.start;
  const viewEnd = eff.end;
  const span = Math.max(1, viewEnd - viewStart);
  const bucketSec = chooseBucketSec(span);
  const multi = isMultiDaySpan(viewStart, viewEnd);
  const pts = allPts.filter((p) => p.ts >= viewStart && p.ts <= viewEnd);

  const W = 680;
  const H = 220;
  const pad = { top: 14, right: 16, bottom: 28, left: 54 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  if (pts.length === 0) {
    box.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--tud-muted)" font-size="12">${esc(t("noTimelineData"))}</text></svg>`;
    attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
    return;
  }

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

  const buckets = [...bucketMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([ts, byModel]) => ({ ts, byModel }));

  const totals = buckets.map((b) => models.reduce((acc, m) => acc + (b.byModel[m] || 0), 0));
  const maxVal = Math.max(10, ...totals);
  const barW = Math.max(3, Math.min(28, (bucketSec / span) * cw - 1.5));

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="overflow:visible;">`;
  for (let g = 0; g <= 4; g++) {
    const y = pad.top + (ch * g) / 4;
    const val = maxVal * (1 - g / 4);
    svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--tud-border)" stroke-dasharray="3 3" />`;
    svg += `<text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="var(--tud-muted)" font-size="10" font-family="monospace">${fmtCompact(val)}</text>`;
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
    svg += `<text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--tud-muted)" font-size="10" font-family="monospace">${esc(fmtAxisTime(ts, span, multi))}</text>`;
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
    box.innerHTML = `<div style="color:var(--tud-muted);padding:40px;text-align:center;">${esc(t("noLatencyData"))}</div>`;
    return;
  }

  const viewStart = eff.start;
  const viewEnd = eff.end;
  const span = Math.max(1, viewEnd - viewStart);
  const multi = isMultiDaySpan(viewStart, viewEnd);
  const pts = allPts.filter((p) => p.ts >= viewStart && p.ts <= viewEnd);

  const W = 680;
  const H = 220;
  const pad = { top: 14, right: 16, bottom: 28, left: 46 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  if (pts.length === 0) {
    box.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--tud-muted)" font-size="12">${esc(t("noLatencyData"))}</text></svg>`;
    attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
    return;
  }

  const maxDur = Math.max(10, ...pts.map((p) => p.dur));

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}">`;
  for (let g = 0; g <= 4; g++) {
    const y = pad.top + (ch * g) / 4;
    const val = maxDur * (1 - g / 4);
    svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--tud-border)" stroke-dasharray="3 3" />`;
    svg += `<text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="var(--tud-muted)" font-size="10" font-family="monospace">${val.toFixed(0)}s</text>`;
  }

  for (const p of pts) {
    const x = pad.left + ((p.ts - viewStart) / span) * cw;
    const y = pad.top + ch - (p.dur / maxDur) * ch;
    const tip = t("tipDot", p, fmtTooltipTime(p.ts, multi), data.isMulti);
    svg += `<circle class="cdot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${modelColor(p.model)}" fill-opacity="0.82" stroke="var(--tud-bg)" stroke-width="0.8" data-tip="${esc(tip)}"></circle>`;
  }

  for (let i = 0; i <= 4; i++) {
    const ts = viewStart + (span * i) / 4;
    const x = pad.left + (cw * i) / 4;
    svg += `<text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--tud-muted)" font-size="10" font-family="monospace">${esc(fmtAxisTime(ts, span, multi))}</text>`;
  }

  svg += `</svg>`;
  box.innerHTML = svg;

  box.querySelectorAll(".cdot").forEach((node) => {
    node.addEventListener("mousemove", (e) => showTip(e, node.getAttribute("data-tip").replace(/\n/g, "<br>")));
    node.addEventListener("mouseleave", hideTip);
  });
  attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch);
}

function renderCallsTable(data) {
  const tbody = el("callsTable").querySelector("tbody");
  tbody.innerHTML = "";
  el("callsFilterTag").textContent = focusedCallFilter ? t("callsFilterPrefix", focusedCallFilter.label) : "";

  let calls = data.recentCalls || [];
  if (focusedCallFilter) {
    if (focusedCallFilter.type === "session") {
      calls = calls.filter((c) => c.rootSessionId === focusedCallFilter.sessionId);
    } else if (focusedCallFilter.type === "member") {
      calls = calls.filter((c) => {
        const key1 = c.workerKey || "";
        const key2 = `${c.rootSessionId || data.sessionId}:${c.conversationId || c.worker}`;
        return key1 === focusedCallFilter.key || key2 === focusedCallFilter.key || c.conversationId === focusedCallFilter.memberId;
      });
    }
  }

  for (const c of calls.slice(0, 60)) {
    const tr = document.createElement("tr");
    const stHtml = c.inFlight
      ? `<span class="badge st-inflight">${esc(t("callRunning"))}</span>`
      : `<span class="badge st-idle">${esc(t("callDone"))}</span>`;
    const durText = c.inFlight
      ? `<span style="color:var(--tud-accent)">${c.elapsedSec != null ? c.elapsedSec.toFixed(1) + "s..." : "-"}</span>`
      : c.dur != null
        ? c.dur.toFixed(2) + "s"
        : "-";
    const sessPill = data.isMulti
      ? `<span class="badge badge-sess" title="${esc(c.sessionTitle)}">${esc(c.sessionTitle)}</span>`
      : "";

    tr.innerHTML = `
      <td>${fmtTime(c.created)}</td>
      <td class="text-cell"><strong>${esc(c.worker)}</strong>${sessPill}</td>
      <td class="num">#${c.step}</td>
      <td><span class="badge ${modelBadgeClass(c.model)}">${esc(c.model)}</span></td>
      <td>${stHtml}</td>
      <td class="num">${fmtNum(c.input)}</td>
      <td class="num">${fmtNum(c.cacheRead)}</td>
      <td class="num">${fmtNum(c.output)}${c.thinking ? ` <span style="color:var(--tud-muted)">(${c.thinking})</span>` : ""}</td>
      <td class="num">${c.ttft != null ? c.ttft.toFixed(2) + "s" : "-"}</td>
      <td class="num">${durText}</td>
      <td class="num">${c.outPerSec != null ? c.outPerSec.toFixed(1) : "-"}</td>
    `;
    tbody.appendChild(tr);
  }
}

function showTip(e, html) {
  const tip = el("tooltip");
  tip.innerHTML = html;
  tip.style.display = "block";
  tip.style.left = Math.min(window.innerWidth - 350, e.clientX + 12) + "px";
  tip.style.top = Math.min(window.innerHeight - 100, e.clientY + 12) + "px";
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
  onScopeSelectionChanged(true);
});

el("scopeStatusFilter").addEventListener("change", (e) => {
  scopeStatusFilter = e.target.value;
  renderScopeTable();
});

el("scopeRoleFilter").addEventListener("change", (e) => {
  scopeRoleFilter = e.target.value;
  renderScopeTable();
});

function setSort(col) {
  if (scopeSortBy === col) {
    scopeSortDir = scopeSortDir === "asc" ? "desc" : "asc";
  } else {
    scopeSortBy = col;
    scopeSortDir = col === "name" ? "asc" : "desc";
  }
  el("scopeSortBy").value = scopeSortBy;
  el("scopeSortDirBtn").innerHTML = scopeSortDir === "asc" ? "&#8593;" : "&#8595;";
  el("scopeSortDirBtn").title = scopeSortDir === "asc" ? t("sortDirAsc") : t("sortDirDesc");
  renderScopeTable();
}

el("scopeSortBy").addEventListener("change", (e) => {
  scopeSortBy = e.target.value;
  scopeSortDir = scopeSortBy === "name" ? "asc" : "desc";
  el("scopeSortDirBtn").innerHTML = scopeSortDir === "asc" ? "&#8593;" : "&#8595;";
  el("scopeSortDirBtn").title = scopeSortDir === "asc" ? t("sortDirAsc") : t("sortDirDesc");
  renderScopeTable();
});

el("scopeSortDirBtn").addEventListener("click", () => {
  scopeSortDir = scopeSortDir === "asc" ? "desc" : "asc";
  el("scopeSortDirBtn").innerHTML = scopeSortDir === "asc" ? "&#8593;" : "&#8595;";
  el("scopeSortDirBtn").title = scopeSortDir === "asc" ? t("sortDirAsc") : t("sortDirDesc");
  renderScopeTable();
});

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
      for (const m of s.members || []) excludedMemberIds.delete(m.id);
    }
  } else {
    for (const s of visible) {
      selectedSessionIds.delete(s.id);
      for (const m of s.members || []) excludedMemberIds.delete(m.id);
    }
  }
  onScopeSelectionChanged(true);
});

el("btnScopePickAll").addEventListener("click", () => {
  const visible = getFilteredAndSortedSessions();
  for (const s of visible) {
    selectedSessionIds.add(s.id);
    for (const m of s.members || []) excludedMemberIds.delete(m.id);
  }
  onScopeSelectionChanged(true);
});

el("btnScopePickCurrent").addEventListener("click", () => {
  if (!activeRootSessionId) return;
  selectedSessionIds = new Set([activeRootSessionId]);
  excludedMemberIds.clear();
  expandedSessionIds.add(activeRootSessionId);
  onScopeSelectionChanged(true);
});

el("btnScopePickClear").addEventListener("click", () => {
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

el("btnRangeAll").addEventListener("click", () => resetTimeRange(true));
el("btnRange15m").addEventListener("click", () => setPresetRange(900));
el("btnRange1h").addEventListener("click", () => setPresetRange(3600));
el("btnRange6h").addEventListener("click", () => setPresetRange(21600));
el("btnRange24h").addEventListener("click", () => setPresetRange(86400));
el("btnRangeCustom").addEventListener("click", () => {
  timeState.customOpen = !timeState.customOpen;
  renderTimeToolbar(lastData);
});
el("btnZoomIn").addEventListener("click", () => zoomRange(0.5));
el("btnZoomOut").addEventListener("click", () => zoomRange(2.0));
el("btnZoomReset").addEventListener("click", () => resetTimeRange(true));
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
});
el("clearWorkerFilterBtn").addEventListener("click", () => {
  focusedCallFilter = null;
  renderScopeTable();
  if (lastData) renderCallsTable(lastData);
});

function applyHostContext(ctx) {
  if (!ctx) return;
  if (ctx.theme === "light" || ctx.theme === "dark") {
    hostTheme = ctx.theme;
  }
  if (typeof ctx.locale === "string" && ctx.locale) {
    hostLocale = ctx.locale;
  }
  syncTheme();
  if (initialized) {
    applyStaticTranslations();
    if (lastData) renderAll(lastData);
  }
}

function applyToolOpenArgs(payload) {
  if (!payload || payload.mode !== "open") return false;
  toolSelectionApplied = true;
  if (typeof payload.includeSubagents === "boolean") {
    el("includeSubagents").checked = payload.includeSubagents;
  }
  excludedMemberIds.clear();
  if (payload.all && lastSessions.length > 0) {
    selectedSessionIds = new Set(lastSessions.map((s) => s.id));
  } else if (Array.isArray(payload.selectedSessionIds) && payload.selectedSessionIds.length > 0) {
    selectedSessionIds = new Set(payload.selectedSessionIds);
    activeRootSessionId = payload.selectedSessionIds[0];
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
  if (sc && applyToolOpenArgs(sc) && initialized) {
    resetTimeRange(false);
    loadSessionList().then(() => fetchAndRender());
  }
};

async function init() {
  syncTheme();
  applyStaticTranslations();

  await app.connect();
  applyHostContext(app.getHostContext());

  try {
    const prefs = await callServer("get_prefs", {});
    if (prefs?.lang && ["auto", "zh", "en"].includes(prefs.lang)) {
      langPref = prefs.lang;
    }
    if (prefs?.theme && ["auto", "dark", "light"].includes(prefs.theme)) {
      themePref = prefs.theme;
    }
    if (prefs?.scopeView && ["tree", "plain"].includes(prefs.scopeView)) {
      scopeViewMode = prefs.scopeView;
    }
  } catch {
    // ignore preference load errors
  }

  syncTheme();
  await loadSessionList();

  if (!toolSelectionApplied && selectedSessionIds.size === 0 && lastSessions[0]?.id) {
    selectedSessionIds = new Set([lastSessions[0].id]);
    activeRootSessionId = lastSessions[0].id;
    expandedSessionIds.add(lastSessions[0].id);
  }

  initialized = true;
  applyStaticTranslations();
  await fetchAndRender();
  resetTimer();
}

init();
