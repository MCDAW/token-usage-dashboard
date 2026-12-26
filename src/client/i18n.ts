import type { CallSeriesPoint, ResolvedLang, RoleType } from "../types.ts";

export interface TranslationPack {
  pageTitle: string;
  defaultTitle: string;
  multiTitle: (n: number, total: number) => string;
  live: string;
  paused: string;
  refresh2s: string;
  refresh5s: string;
  refresh10s: string;
  refreshPause: string;
  refreshNowTitle: string;
  settingsTitle: string;
  themeSetting: string;
  themeAuto: string;
  themeDark: string;
  themeLight: string;
  langSetting: string;
  langAuto: (sysLang: ResolvedLang) => string;
  scopeSetting: string;
  includeSubagents: string;
  scopeJumpLabel: string;
  pickerNone: string;
  emptySelectionBanner: string;
  emptyWindowSessions: (label: string) => string;
  switch7dBtn: string;
  switchAllBtn: string;
  kpiTotal: string;
  kpiNonCached: string;
  kpiOutput: string;
  kpiWorkers: string;
  kpiBurn: string;
  kpiTotalSub: (swarmTok: string, cacheTok: string) => string;
  kpiCacheSub: (inp: string, hit: string) => string;
  kpiOutputSub: (think: string, calls: number, inflight: number) => string;
  kpiInFlightActive: (n: number) => string;
  kpiInFlightNone: (st: string) => string;
  kpiTimeSub: (wall: string, llm: string) => string;
  modelSectionTitle: string;
  modelSectionNote: string;
  thModel: string;
  thModelCalls: string;
  thModelWindow: string;
  thModelLlmTime: string;
  thModelInput: string;
  thModelCache: string;
  thModelOutput: string;
  thModelTotal: string;
  thModelLatency: string;
  thModelTtft: string;
  thModelEffSpeed: string;
  thModelStreamSpeed: string;
  opusInsightPrefix: string;
  opusPreSwarm: (wall: string, calls: number, tok: string) => string;
  opusSwarmBurst: (wall: string, llm: string, calls: number, tok: string, spd: string) => string;
  timelineTitle: string;
  timelineNote: (b: string) => string;
  metricTotal: string;
  metricNonCached: string;
  metricOutput: string;
  noTimelineData: string;
  latencyTitle: string;
  latencyNote: string;
  noLatencyData: string;
  timeRangeLabel: string;
  todayRange: string;
  last15m: string;
  last1h: string;
  last24h: string;
  last7d: string;
  allRange: string;
  customRange: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  startTime: string;
  endTime: string;
  applyTime: string;
  callsInRange: (shown: number, total: number, b: string) => string;
  invalidRangeErr: string;
  scopeTableTitle: string;
  scopeTableNote: string;
  autoAddNew: string;
  hideKilled: string;
  hideKilledCount: (n: number) => string;
  viewTree: string;
  viewPlain: string;
  expandAll: string;
  collapseAll: string;
  scopeBadge: (sel: number, tot: number, mem: number) => string;
  scopeSearchPlaceholder: string;
  addCustomId: (id: string) => string;
  filterAll: string;
  filterRunning: string;
  filterSelected: string;
  roleAll: string;
  roleCoord: string;
  roleSwarm: string;
  roleSub: string;
  sortByLabel: string;
  sortUpdated: string;
  sortTokens: string;
  sortCalls: string;
  sortLlmTime: string;
  sortCreated: string;
  sortName: string;
  pickAll: string;
  pickCurrent: string;
  pickClear: string;
  onlyThis: string;
  currentBadge: string;
  emptySessionsList: string;
  loadingCalls: string;
  noMemberCalls: string;
  loadMoreCalls: (shown: number, total: number) => string;
  thScopeName: string;
  thScopeStatus: string;
  thScopeModels: string;
  thScopeCalls: string;
  thScopeInput: string;
  thScopeCache: string;
  thScopeOutput: string;
  btnCols: string;
  colsReset: string;
  thScopeTotal: string;
  thScopeContext: string;
  ctxTooltip: (cur: string, max: string, estimated?: boolean) => string;
  thScopeLlmTime: string;
  thScopeAvgTtft: string;
  thScopeSpeed: string;
  thScopeTime: string;
  roleLabels: Record<RoleType, string>;
  stRunning: string;
  stIdle: string;
  stKilled: string;
  stInFlight: (sec: string) => string;
  callRunning: string;
  callDone: string;
  subMembers: (total: number, swarm: number, sub: number, upd: string) => string;
  subMulti: (cnt: number, members: number, upd: string) => string;
  tipDot: (p: CallSeriesPoint, timeStr: string, isMulti: boolean) => string;
  connectErr: (m: string) => string;
}

export type StringTranslationKey = {
  [K in keyof TranslationPack]: TranslationPack[K] extends string ? K : never;
}[keyof TranslationPack];

export const I18N: Record<ResolvedLang, TranslationPack> = {
  zh: {
    pageTitle: "Token 用量监控看板",
    defaultTitle: "Session & Swarm Token 监控看板",
    multiTitle: (n, total) =>
      n >= total && total > 1 ? `全部 ${n} 个活跃会话` : `已选 ${n} 个会话汇总`,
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
    emptySelectionBanner:
      "当前未选择任何会话，请在下方「会话与 Worker 作用域明细」表格中勾选需要统计的会话。",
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
    opusPreSwarm: (wall, calls, tok) =>
      `前期规划: <strong>${wall}</strong> · ${calls} 次 · <strong>${tok}</strong> tok`,
    opusSwarmBurst: (wall, llm, calls, tok, spd) =>
      `Swarm 并发: <strong>${wall}</strong> (计算 ${llm}) · ${calls} 次 · <strong>${tok}</strong> tok (${spd} tok/s)`,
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
    scopeTableNote:
      "仅列出当前时间窗内有调用的会话与成员；展开成员可直看实时 & 最近 LLM 调用流",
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
    ctxTooltip: (cur, max, estimated) => {
      const curLabel = estimated ? `~${cur}（已压缩估算，待下次调用确认）` : cur;
      return max ? `当前: ${curLabel} | 峰值: ${max}` : `当前: ${curLabel}`;
    },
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
    subMembers: (total, swarm, sub, upd) =>
      `${total} 成员 (Swarm ${swarm}, Sub ${sub}) | ${upd}`,
    subMulti: (cnt, members, upd) => `${cnt} 会话 · ${members} 成员 | ${upd}`,
    tipDot: (p, timeStr, isMulti) =>
      `${isMulti ? `[${p.sessionTitle}] ` : ""}${p.worker} #${p.step} (${p.model})\n开始: ${timeStr} | 耗时: ${p.dur}s (TTFT ${p.ttft ?? "-"}s)\nOutput: ${p.out} tok (${p.outPerSec} tok/s)`,
    connectErr: (m) => `获取数据失败: ${m}`,
  },
  en: {
    pageTitle: "Token Usage Dashboard",
    defaultTitle: "Session & Swarm Token Dashboard",
    multiTitle: (n, total) =>
      n >= total && total > 1 ? `All ${n} Active Sessions` : `${n} Sessions Combined`,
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
    emptySelectionBanner:
      "No sessions selected. Check one or more sessions in the Sessions & Workers Scope table below.",
    emptyWindowSessions: (label) =>
      `No sessions had LLM calls in the selected time frame (${label}).`,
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
    modelSectionNote:
      "Eff = Output / total dur (incl. TTFT); Stream = Output / post-TTFT dur",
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
    opusPreSwarm: (wall, calls, tok) =>
      `Pre-Swarm: <strong>${wall}</strong> · ${calls} calls · <strong>${tok}</strong> tok`,
    opusSwarmBurst: (wall, llm, calls, tok, spd) =>
      `Swarm Burst: <strong>${wall}</strong> (${llm} compute) · ${calls} calls · <strong>${tok}</strong> tok (${spd} tok/s)`,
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
    scopeTableNote:
      "Shows only sessions & members active in the selected time frame; click a member to expand live & recent LLM calls",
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
    ctxTooltip: (cur, max, estimated) => {
      const curLabel = estimated ? `~${cur} (compacted estimate; updates on next call)` : cur;
      return max ? `Latest: ${curLabel} | Peak: ${max}` : `Latest: ${curLabel}`;
    },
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
    subMembers: (total, swarm, sub, upd) =>
      `${total} members (Swarm ${swarm}, Sub ${sub}) | ${upd}`,
    subMulti: (cnt, members, upd) => `${cnt} sessions · ${members} members | ${upd}`,
    tipDot: (p, timeStr, isMulti) =>
      `${isMulti ? `[${p.sessionTitle}] ` : ""}${p.worker} #${p.step} (${p.model})\nStart: ${timeStr} | Dur: ${p.dur}s (TTFT ${p.ttft ?? "-"}s)\nOutput: ${p.out} tok (${p.outPerSec} tok/s)`,
    connectErr: (m) => `Failed to fetch telemetry: ${m}`,
  },
};
