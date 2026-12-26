import { App } from "@modelcontextprotocol/ext-apps";
import {
  DEFAULT_HIDDEN_SCOPE_COLS,
  ID_RE,
  VALID_LANGS,
  VALID_SCOPE_COLS,
  VALID_SCOPE_VIEWS,
  VALID_THEMES,
  type CompactModelBreakdown,
  type DashboardPrefs,
  type InFlightCallSummary,
  type LangPref,
  type ListSessionsPayload,
  type MemberCallRow,
  type MemberCallsResult,
  type MemberSummary,
  type MultiSessionMetrics,
  type OpenDashboardPayload,
  type ResolvedLang,
  type ResolvedTheme,
  type ScopeColKey,
  type ScopeRoleFilter,
  type ScopeSortKey,
  type ScopeStatusFilter,
  type ScopeViewMode,
  type SessionSummary,
  type SortDir,
  type ThemePref,
  type TimelineMetric,
  type TimeMode,
  type TimeWindowOptions,
} from "../types.ts";
import {
  renderLatencyChart,
  renderTimelineChart,
  type ChartCallbacks,
} from "./charts.ts";
import {
  chooseBucketSec,
  esc,
  fmtBucketLabel,
  fmtCompact,
  fmtDur,
  fmtNum,
  fmtShortDateTime,
  fmtTime,
  getLocalTodayStartSec,
  localInputValueToTs,
  modelBadgeClass,
  modelColor,
  tsToLocalInputValue,
} from "./format.ts";
import { I18N, type StringTranslationKey, type TranslationPack } from "./i18n.ts";

interface MemberCallsCacheEntry {
  loading: boolean;
  totalInWindow: number;
  calls: MemberCallRow[];
  showAll: boolean;
}

interface TimeState {
  mode: TimeMode;
  presetSec: number | null;
  start: number | null;
  end: number | null;
  customOpen: boolean;
}

interface ScopeColumnDef {
  key: ScopeColKey;
  labelKey: StringTranslationKey;
  width: number;
}

interface HostContextLike {
  theme?: string;
  locale?: string;
}

function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing DOM element #${id}`);
  return node as T;
}

function byIdOpt<T extends HTMLElement = HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

const app = new App({ name: "Token Usage Dashboard", version: "2.2.0" }, {});

let hostTheme: ResolvedTheme | null = null;
let hostLocale: string | null = null;
let langPref: LangPref = "auto";
let themePref: ThemePref = "auto";
let scopeViewMode: ScopeViewMode = "tree";
let autoAddNew = true;
let hideKilled = false;

let activeRootSessionId = "";
let selectedSessionIds = new Set<string>();
const manuallyDeselectedSessionIds = new Set<string>();
const excludedMemberIds = new Set<string>();
const expandedSessionIds = new Set<string>();
const expandedMemberIds = new Set<string>();
const memberCallsCache = new Map<string, MemberCallsCacheEntry>();

let lastData: MultiSessionMetrics | null = null;
let lastSessions: SessionSummary[] = [];
let timerId: ReturnType<typeof setInterval> | null = null;
let fetchDebounceId: ReturnType<typeof setTimeout> | null = null;
let timeRefreshDebounceId: ReturnType<typeof setTimeout> | null = null;
let initialized = false;
let isFetching = false;
let pendingRefetch = false;
let toolSelectionApplied = false;

let scopeSearch = "";
let scopeStatusFilter: ScopeStatusFilter = "all";
let scopeRoleFilter: ScopeRoleFilter = "all";
let scopeSortBy: ScopeSortKey = "updated";
let scopeSortDir: SortDir = "desc";

// Default top time frame = Today (local midnight -> live now)
const timeState: TimeState = {
  mode: "today",
  presetSec: null,
  start: null,
  end: null,
  customOpen: false,
};

const MIN_ZOOM_SPAN_SEC = 30;
const SCOPE_COLS_STORAGE_KEY = "tud_scope_hidden_cols_v1";

const SCOPE_TOGGLEABLE_COLS: readonly ScopeColumnDef[] = [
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

let scopeHiddenCols = new Set<ScopeColKey>(loadInitialHiddenCols());
let scopeColsMenuWired = false;

function loadInitialHiddenCols(): ScopeColKey[] {
  try {
    const raw = localStorage.getItem(SCOPE_COLS_STORAGE_KEY);
    if (raw) {
      const arr: unknown = JSON.parse(raw);
      if (Array.isArray(arr)) {
        return arr.filter(
          (k): k is ScopeColKey => typeof k === "string" && VALID_SCOPE_COLS.has(k)
        );
      }
    }
  } catch {
    // ignore storage errors
  }
  return [...DEFAULT_HIDDEN_SCOPE_COLS];
}

function detectSystemLang(): ResolvedLang {
  const langs = [
    hostLocale,
    ...(navigator.languages || []),
    navigator.language,
    Intl.DateTimeFormat().resolvedOptions().locale,
  ].filter((v): v is string => Boolean(v));
  for (const l of langs) {
    if (/^zh\b/i.test(l)) return "zh";
    if (l === hostLocale && /^[a-z]{2}/i.test(l)) return "en";
  }
  return "en";
}

function resolvedLang(): ResolvedLang {
  if (langPref === "zh" || langPref === "en") return langPref;
  return detectSystemLang();
}

function pack(): TranslationPack {
  return I18N[resolvedLang()];
}

function getActiveTimeLabel(): string {
  const tr = pack();
  if (timeState.mode === "today") return tr.todayRange;
  if (timeState.mode === "preset") {
    if (timeState.presetSec === 900) return tr.last15m;
    if (timeState.presetSec === 3600) return tr.last1h;
    if (timeState.presetSec === 86400) return tr.last24h;
    if (timeState.presetSec === 604800) return tr.last7d;
  }
  if (timeState.mode === "custom") return tr.customRange;
  return tr.allRange;
}

function detectHostOrSystemTheme(): ResolvedTheme {
  if (hostTheme === "light" || hostTheme === "dark") return hostTheme;
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

function syncTheme(): void {
  const next: ResolvedTheme =
    themePref === "light" || themePref === "dark" ? themePref : detectHostOrSystemTheme();
  document.documentElement.setAttribute("data-theme", next);
  updateSegmentedControls();
}

if (window.matchMedia) {
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (themePref === "auto") syncTheme();
  });
}

async function callServer<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await app.callServerTool({ name, arguments: args });
  if (res?.isError) {
    const first = res.content?.[0];
    const errText =
      first && "text" in first && typeof first.text === "string"
        ? first.text
        : `Tool ${name} failed`;
    throw new Error(errText);
  }
  if (res?.structuredContent !== undefined) {
    return res.structuredContent as T;
  }
  const first = res?.content?.[0];
  const txt = first && "text" in first && typeof first.text === "string" ? first.text : "";
  if (txt) {
    try {
      return JSON.parse(txt) as T;
    } catch {
      return { text: txt } as T;
    }
  }
  return {} as T;
}

function getTimeQueryParams(): TimeWindowOptions {
  if (timeState.mode === "today") {
    return { startTs: getLocalTodayStartSec() };
  }
  if (
    timeState.mode === "preset" &&
    timeState.presetSec != null &&
    Number.isFinite(timeState.presetSec) &&
    timeState.presetSec > 0
  ) {
    return { windowSec: timeState.presetSec };
  }
  if (
    timeState.mode === "custom" &&
    timeState.start != null &&
    timeState.end != null &&
    Number.isFinite(timeState.start) &&
    Number.isFinite(timeState.end) &&
    timeState.end > timeState.start
  ) {
    return { startTs: timeState.start, endTs: timeState.end };
  }
  return {};
}

function scheduleGlobalTimeRefresh(immediate = false): void {
  if (!initialized) return;
  if (timeRefreshDebounceId) clearTimeout(timeRefreshDebounceId);
  const run = async (): Promise<void> => {
    await loadSessionList();
    await fetchAndRender();
    await refreshExpandedMemberCalls();
  };
  if (immediate) void run();
  else timeRefreshDebounceId = setTimeout(() => void run(), 120);
}

function setTodayRange(refresh = true): void {
  timeState.mode = "today";
  timeState.presetSec = null;
  timeState.start = null;
  timeState.end = null;
  timeState.customOpen = false;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  if (refresh) scheduleGlobalTimeRefresh(true);
}

function resetTimeRange(refresh = true): void {
  timeState.mode = "full";
  timeState.presetSec = null;
  timeState.start = null;
  timeState.end = null;
  timeState.customOpen = false;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  if (refresh) scheduleGlobalTimeRefresh(true);
}

function setPresetRange(sec: number): void {
  timeState.mode = "preset";
  timeState.presetSec = sec;
  timeState.start = null;
  timeState.end = null;
  timeState.customOpen = false;
  if (lastData) renderChartsAndToolbar(lastData);
  else renderTimeToolbar(null);
  scheduleGlobalTimeRefresh(true);
}

function setCustomRange(
  start: number,
  end: number,
  { refresh = true, openPanel = false }: { refresh?: boolean; openPanel?: boolean } = {}
): void {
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

function getDataBounds(data: MultiSessionMetrics | null): { minTs: number; maxTs: number } | null {
  if (
    data?.fullBounds &&
    Number.isFinite(data.fullBounds.minTs) &&
    Number.isFinite(data.fullBounds.maxTs)
  ) {
    return data.fullBounds;
  }
  const pts = data?.callSeries || [];
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last) return null;
  let minTs = first.ts;
  let maxTs = last.ts;
  if (maxTs <= minTs) {
    minTs -= 30;
    maxTs += 30;
  }
  return { minTs, maxTs };
}

function getEffectiveRange(
  data: MultiSessionMetrics | null
): { start: number; end: number } | null {
  const nowSec = data?.nowSec || Date.now() / 1000;
  if (timeState.mode === "today") {
    return { start: getLocalTodayStartSec(), end: nowSec };
  }
  if (
    timeState.mode === "preset" &&
    timeState.presetSec != null &&
    Number.isFinite(timeState.presetSec) &&
    timeState.presetSec > 0
  ) {
    return { start: nowSec - timeState.presetSec, end: nowSec };
  }
  if (
    timeState.mode === "custom" &&
    timeState.start != null &&
    timeState.end != null &&
    Number.isFinite(timeState.start) &&
    Number.isFinite(timeState.end) &&
    timeState.end > timeState.start
  ) {
    return { start: timeState.start, end: timeState.end };
  }
  if (
    data?.appliedRange &&
    Number.isFinite(data.appliedRange.startTs) &&
    Number.isFinite(data.appliedRange.endTs)
  ) {
    return { start: data.appliedRange.startTs, end: data.appliedRange.endTs };
  }
  const bounds = getDataBounds(data);
  if (!bounds) return null;
  return { start: bounds.minTs, end: bounds.maxTs };
}

function zoomRange(factor: number, anchorTs: number | null = null): void {
  const bounds = getDataBounds(lastData);
  const eff = getEffectiveRange(lastData);
  if (!eff) return;

  const curSpan = eff.end - eff.start;
  const fullSpan = bounds
    ? Math.max(MIN_ZOOM_SPAN_SEC, bounds.maxTs - bounds.minTs)
    : Math.max(curSpan, 3600);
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

function updateSegmentedControls(): void {
  document.querySelectorAll("#themeSegmented .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-theme-val") === themePref);
  });
  document.querySelectorAll("#langSegmented .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang-val") === langPref);
  });
  document.querySelectorAll("#scopeViewToggle .seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-view") === scopeViewMode);
  });
  const autoBtn = byIdOpt("btnAutoAddNew");
  if (autoBtn) {
    autoBtn.classList.toggle("active", autoAddNew);
    autoBtn.setAttribute("aria-pressed", String(autoAddNew));
  }
}

function updateFilterAndSortPills(): void {
  document.querySelectorAll("#statusFilterPills .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-status") === scopeStatusFilter);
  });
  document.querySelectorAll("#roleFilterPills .pill-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-role") === scopeRoleFilter);
  });
  updateScopeHeaderSortIndicators();
}

function updateScopeHeaderSortIndicators(): void {
  const tr = pack();
  const arrow = (col: ScopeSortKey): string =>
    scopeSortBy === col ? (scopeSortDir === "asc" ? " \u2191" : " \u2193") : "";
  byId("thScopeName").textContent = tr.thScopeName + arrow("name");
  byId("thScopeCalls").textContent = tr.thScopeCalls + arrow("calls");
  byId("thScopeTotal").textContent = tr.thScopeTotal + arrow("tokens");
  byId("thScopeContext").textContent = tr.thScopeContext + arrow("context");
  byId("thScopeLlmTime").textContent = tr.thScopeLlmTime + arrow("llmTime");
  const timeKey: ScopeSortKey = scopeSortBy === "created" ? "created" : "updated";
  byId("thScopeTime").textContent =
    (scopeSortBy === "created" ? tr.sortCreated : tr.thScopeTime) + arrow(timeKey);

  document.querySelectorAll("#scopeTable th.sort-th").forEach((th) => {
    const col = th.getAttribute("data-sort");
    const isSorted = col === scopeSortBy || (col === "updated" && scopeSortBy === "created");
    th.classList.toggle("sorted", isSorted);
  });
}

function updateLiveBadgeText(): void {
  const tr = pack();
  const ms = Number(byId<HTMLSelectElement>("refreshRate").value);
  const pill = byId("livePill");
  if (ms > 0) {
    pill.classList.remove("paused");
    byId("liveText").textContent = `${tr.live} (${ms / 1000}s)`;
  } else {
    pill.classList.add("paused");
    byId("liveText").textContent = tr.paused;
  }
}

function applyStaticTranslations(): void {
  const tr = pack();
  const lang = resolvedLang();
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title = tr.pageTitle;

  const rOpts = byId<HTMLSelectElement>("refreshRate").options;
  if (rOpts[0]) rOpts[0].textContent = tr.refresh2s;
  if (rOpts[1]) rOpts[1].textContent = tr.refresh5s;
  if (rOpts[2]) rOpts[2].textContent = tr.refresh10s;
  if (rOpts[3]) rOpts[3].textContent = tr.refreshPause;
  byId("refreshNowBtn").title = tr.refreshNowTitle;
  byId("settingsBtn").title = tr.settingsTitle;
  byId("scopeJumpLabel").textContent = tr.scopeJumpLabel;

  byId("lblThemeSetting").textContent = tr.themeSetting;
  byId("btnThemeAuto").textContent = tr.themeAuto;
  byId("btnThemeDark").textContent = tr.themeDark;
  byId("btnThemeLight").textContent = tr.themeLight;

  byId("lblLangSetting").textContent = tr.langSetting;
  byId("btnLangAuto").textContent = tr.langAuto(detectSystemLang());

  byId("lblScopeSetting").textContent = tr.scopeSetting;
  byId("lblIncludeSubagents").textContent = tr.includeSubagents;

  byId("lblKpiTotal").textContent = tr.kpiTotal;
  byId("lblKpiNonCached").textContent = tr.kpiNonCached;
  byId("lblKpiOutput").textContent = tr.kpiOutput;
  byId("lblKpiWorkers").textContent = tr.kpiWorkers;
  byId("lblKpiBurn").textContent = tr.kpiBurn;

  byId("lblTimeRange").textContent = tr.timeRangeLabel;
  byId("btnRangeToday").textContent = tr.todayRange;
  byId("btnRange15m").textContent = tr.last15m;
  byId("btnRange1h").textContent = tr.last1h;
  byId("btnRange24h").textContent = tr.last24h;
  byId("btnRange7d").textContent = tr.last7d;
  byId("btnRangeAll").textContent = tr.allRange;
  byId("btnRangeCustom").textContent = tr.customRange;
  byId("btnZoomIn").textContent = tr.zoomIn;
  byId("btnZoomOut").textContent = tr.zoomOut;
  byId("btnZoomReset").textContent = tr.resetZoom;
  byId("lblStartTime").textContent = tr.startTime;
  byId("lblEndTime").textContent = tr.endTime;
  byId("btnApplyRange").textContent = tr.applyTime;

  byId("lblTimelineTitle").textContent = tr.timelineTitle;
  byId("lblTimelineNote").textContent = tr.timelineNote(fmtBucketLabel(60));
  const mOpts = byId<HTMLSelectElement>("timelineMetric").options;
  if (mOpts[0]) mOpts[0].textContent = tr.metricTotal;
  if (mOpts[1]) mOpts[1].textContent = tr.metricNonCached;
  if (mOpts[2]) mOpts[2].textContent = tr.metricOutput;

  byId("lblLatencyTitle").textContent = tr.latencyTitle;
  byId("lblLatencyNote").textContent = tr.latencyNote;

  byId("lblModelSectionTitle").textContent = tr.modelSectionTitle;
  byId("lblModelSectionNote").textContent = tr.modelSectionNote;
  byId("thModel").textContent = tr.thModel;
  byId("thModelCalls").textContent = tr.thModelCalls;
  byId("thModelWindow").textContent = tr.thModelWindow;
  byId("thModelLlmTime").textContent = tr.thModelLlmTime;
  byId("thModelInput").textContent = tr.thModelInput;
  byId("thModelCache").textContent = tr.thModelCache;
  byId("thModelOutput").textContent = tr.thModelOutput;
  byId("thModelTotal").textContent = tr.thModelTotal;
  byId("thModelLatency").textContent = tr.thModelLatency;
  byId("thModelTtft").textContent = tr.thModelTtft;
  byId("thModelEffSpeed").textContent = tr.thModelEffSpeed;
  byId("thModelStreamSpeed").textContent = tr.thModelStreamSpeed;

  byId("lblScopeTableTitle").textContent = tr.scopeTableTitle;
  byId("lblScopeTableNote").textContent = tr.scopeTableNote;
  byId("lblAutoAddNew").textContent = tr.autoAddNew;
  byId("btnViewTree").textContent = tr.viewTree;
  byId("btnViewPlain").textContent = tr.viewPlain;
  byId<HTMLInputElement>("scopeSearchInput").placeholder = tr.scopeSearchPlaceholder;

  byId("pillStatusAll").textContent = tr.filterAll;
  byId("pillStatusRunning").textContent = tr.filterRunning;
  byId("pillStatusSelected").textContent = tr.filterSelected;

  byId("pillRoleAll").textContent = tr.roleAll;
  byId("pillRoleCoord").textContent = tr.roleCoord;
  byId("pillRoleSwarm").textContent = tr.roleSwarm;
  byId("pillRoleSub").textContent = tr.roleSub;

  byId("btnScopePickAll").textContent = tr.pickAll;
  byId("btnScopePickCurrent").textContent = tr.pickCurrent;
  byId("btnScopePickClear").textContent = tr.pickClear;

  byId("thScopeStatus").textContent = tr.thScopeStatus;
  byId("thScopeModels").textContent = tr.thScopeModels;
  byId("thScopeInput").textContent = tr.thScopeInput;
  byId("thScopeCache").textContent = tr.thScopeCache;
  byId("thScopeOutput").textContent = tr.thScopeOutput;
  byId("thScopeAvgTtft").textContent = tr.thScopeAvgTtft;
  byId("thScopeSpeed").textContent = tr.thScopeSpeed;

  byId("emptyBanner").textContent = tr.emptySelectionBanner;

  updateSegmentedControls();
  updateFilterAndSortPills();
  updateLiveBadgeText();
  updateScopeSummaryIndicators();
  renderScopeTable();
  renderTimeToolbar(lastData);
  renderScopeColsPopover();
}

function getVisibleMembersForSession(session: SessionSummary): MemberSummary[] {
  const includeSubagents = byId<HTMLInputElement>("includeSubagents").checked;
  return (session.members || []).filter((m) => includeSubagents || m.roleType !== "subagent");
}

function countSelectedMembersForSession(session: SessionSummary): number {
  if (!selectedSessionIds.has(session.id)) return 0;
  const members = getVisibleMembersForSession(session);
  if (members.length === 0) return 1;
  return members.filter((m) => !excludedMemberIds.has(m.id)).length;
}

function getActiveSelectedIds(): string[] {
  const present = new Set(lastSessions.map((s) => s.id));
  const ids: string[] = [];
  for (const id of selectedSessionIds) {
    if (present.has(id) || (ID_RE.test(id) && lastSessions.length === 0)) {
      ids.push(id);
    }
  }
  return ids;
}

function reconcileAutoAdd(sessions: SessionSummary[]): void {
  if (!autoAddNew) return;
  for (const s of sessions) {
    if (!manuallyDeselectedSessionIds.has(s.id)) {
      selectedSessionIds.add(s.id);
    }
  }
}

function updateScopeSummaryIndicators(): void {
  const tr = pack();
  const activeSel = getActiveSelectedIds().length;
  const totSess = lastSessions.length;
  let selMembers = 0;
  for (const s of lastSessions) {
    if (selectedSessionIds.has(s.id)) selMembers += countSelectedMembersForSession(s);
  }
  byId("scopeJumpCount").textContent = `${activeSel}/${totSess}`;
  byId("scopeSelectionBadge").textContent = tr.scopeBadge(activeSel, totSess, selMembers);
  byId("btnScopePickCurrent").style.display = activeRootSessionId ? "inline-block" : "none";
  byId("btnToggleExpandAll").style.display = scopeViewMode === "tree" ? "inline-block" : "none";
  byId("roleFilterPills").style.display = scopeViewMode === "tree" ? "inline-flex" : "none";

  const hasExpanded = lastSessions.some((s) => expandedSessionIds.has(s.id));
  byId("btnToggleExpandAll").textContent = hasExpanded ? tr.collapseAll : tr.expandAll;
}

function memberMatchesSearch(m: MemberSummary, q: string): boolean {
  if (!q) return true;
  return (
    m.id.toLowerCase().includes(q) ||
    (m.name || "").toLowerCase().includes(q) ||
    (m.agentType || "").toLowerCase().includes(q) ||
    (m.roleType || "").toLowerCase().includes(q) ||
    (m.modelsUsed || []).some((mod) => mod.toLowerCase().includes(q))
  );
}

function sessionMatchesSearch(s: SessionSummary, q: string): boolean {
  if (!q) return true;
  if (s.id.toLowerCase().includes(q) || (s.title || "").toLowerCase().includes(q)) return true;
  if ((s.modelsUsed || []).some((m) => m.toLowerCase().includes(q))) return true;
  if (scopeViewMode === "tree") {
    return getVisibleMembersForSession(s).some((m) => memberMatchesSearch(m, q));
  }
  return false;
}

function updateHideKilledBtn(killedCount = 0): void {
  const btn = byIdOpt("btnHideKilled");
  if (!btn) return;
  const tr = pack();
  btn.classList.toggle("active", hideKilled);
  btn.setAttribute("aria-pressed", String(hideKilled));
  btn.textContent = killedCount > 0 ? tr.hideKilledCount(killedCount) : tr.hideKilled;
}

function getFilteredAndSortedSessions(): SessionSummary[] {
  const q = scopeSearch.trim().toLowerCase();
  const list = lastSessions.filter((s) => {
    if (hideKilled && s.killed) return false;
    if (scopeStatusFilter === "selected" && !selectedSessionIds.has(s.id)) return false;
    if (scopeStatusFilter === "running") {
      const isRun =
        (s.activeCount || 0) > 0 ||
        s.status === "CASCADE_RUN_STATUS_RUNNING" ||
        (s.inFlight || 0) > 0;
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
    if (scopeSortBy === "tokens") {
      return dir * ((a.familyTokens || 0) - (b.familyTokens || 0));
    }
    if (scopeSortBy === "context") {
      return dir * ((a.contextTokens || 0) - (b.contextTokens || 0));
    }
    if (scopeSortBy === "calls") return dir * ((a.calls || 0) - (b.calls || 0));
    if (scopeSortBy === "llmTime") return dir * ((a.sumLlmSec || 0) - (b.sumLlmSec || 0));
    return dir * ((a.updatedTs || 0) - (b.updatedTs || 0));
  });
  return list;
}

function formatStatusCell(
  status: string,
  killed: boolean,
  inFlightCall: InFlightCallSummary | null
): string {
  const tr = pack();
  let badge = `<span class="badge st-idle">${esc(tr.stIdle)}</span>`;
  if (killed) badge = `<span class="badge st-killed">${esc(tr.stKilled)}</span>`;
  else if (status === "CASCADE_RUN_STATUS_RUNNING") {
    badge = `<span class="badge st-running">${esc(tr.stRunning)}</span>`;
  }
  const inf = inFlightCall
    ? ` <span class="badge st-inflight">${esc(tr.stInFlight((inFlightCall.elapsedSec || 0).toFixed(0)))}</span>`
    : "";
  return badge + inf;
}

function formatModelHistoryBadges(modelBreakdown: CompactModelBreakdown[] | undefined): string {
  if (!modelBreakdown || modelBreakdown.length === 0) return "-";
  return modelBreakdown
    .map(
      (mb) =>
        `<span class="badge ${modelBadgeClass(mb.model)}" title="${esc(mb.model)}: ${mb.calls} calls, ${(mb.effectiveOutTokPerSec || 0).toFixed(1)} tok/s">${esc(mb.model.replace(/^(claude|gemini|gpt)-/i, ""))} (${mb.calls})</span>`
    )
    .join(" ");
}

async function fetchMemberCalls(
  memberId: string,
  rootSessionId: string,
  showAll = false
): Promise<void> {
  const prev = memberCallsCache.get(memberId);
  const effectiveShowAll = showAll || Boolean(prev?.showAll);
  if (!prev) {
    memberCallsCache.set(memberId, {
      loading: true,
      totalInWindow: 0,
      calls: [],
      showAll: effectiveShowAll,
    });
    renderScopeTable();
  }
  try {
    const res = await callServer<MemberCallsResult>("get_member_calls", {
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
    memberCallsCache.set(memberId, {
      loading: false,
      totalInWindow: 0,
      calls: [],
      showAll: effectiveShowAll,
    });
  }
  renderScopeTable();
}

async function refreshExpandedMemberCalls(): Promise<void> {
  if (expandedMemberIds.size === 0) return;
  const targets: Array<{ memberId: string; rootSessionId: string }> = [];
  for (const s of lastSessions) {
    for (const m of s.members || []) {
      if (expandedMemberIds.has(m.id)) {
        targets.push({ memberId: m.id, rootSessionId: s.id });
      }
    }
  }
  // Fetch sequentially in pairs to respect MCP max concurrent tools/call limits
  for (let i = 0; i < targets.length; i += 2) {
    const batch = targets.slice(i, i + 2);
    await Promise.all(batch.map((x) => fetchMemberCalls(x.memberId, x.rootSessionId)));
  }
}

function saveScopeHiddenCols(): void {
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

function getScopeVisibleColCount(): number {
  return 2 + SCOPE_TOGGLEABLE_COLS.filter((c) => !scopeHiddenCols.has(c.key)).length;
}

function applyScopeColumnVisibility(): void {
  const table = byIdOpt("scopeTable");
  if (!table) return;
  let totalWidth = 28 + 270;
  for (const col of SCOPE_TOGGLEABLE_COLS) {
    const hidden = scopeHiddenCols.has(col.key);
    table.classList.toggle(`hide-col-${col.key}`, hidden);
    if (!hidden) totalWidth += col.width;
  }
  table.style.minWidth = `${Math.max(480, totalWidth)}px`;
  const btn = byIdOpt("btnScopeCols");
  if (btn) {
    const shown = SCOPE_TOGGLEABLE_COLS.length - scopeHiddenCols.size;
    btn.textContent = `${pack().btnCols} (${shown}/${SCOPE_TOGGLEABLE_COLS.length})`;
  }
}

function renderScopeColsPopover(): void {
  const pop = byIdOpt("scopeColsPopover");
  const btn = byIdOpt("btnScopeCols");
  if (!pop) return;
  const tr = pack();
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
    span.textContent = tr[col.labelKey];
    lbl.appendChild(cb);
    lbl.appendChild(span);
    pop.appendChild(lbl);
  }
  const foot = document.createElement("div");
  foot.className = "cols-popover-footer";
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "mini-btn";
  resetBtn.textContent = tr.colsReset;
  resetBtn.addEventListener("click", () => {
    scopeHiddenCols = new Set<ScopeColKey>(DEFAULT_HIDDEN_SCOPE_COLS);
    saveScopeHiddenCols();
    applyScopeColumnVisibility();
    renderScopeColsPopover();
    renderScopeTable();
  });
  foot.appendChild(resetBtn);
  pop.appendChild(foot);
}

function fmtContextCell(tokens: number, maxTokens: number, estimated = false): string {
  const n = Number(tokens) || 0;
  if (n <= 0) return `<span style="color:var(--tud-muted)">-</span>`;
  const cls = n >= 150000 ? "ctx-red" : n >= 100000 ? "ctx-yellow" : "ctx-green";
  const tip = pack().ctxTooltip(
    fmtNum(n),
    Number(maxTokens) > 0 ? fmtNum(maxTokens) : "",
    estimated
  );
  const label = estimated ? `~${fmtNum(n)}` : fmtNum(n);
  return `<span class="ctx-pill ${cls}${estimated ? " ctx-est" : ""}" title="${esc(tip)}">${label}</span>`;
}

function renderScopeTable(): void {
  applyScopeColumnVisibility();
  const visColCount = getScopeVisibleColCount();
  const tbody = byIdOpt("scopeTable")?.querySelector("tbody");
  if (!tbody) return;

  const trPack = pack();
  const lang = resolvedLang();
  const list = getFilteredAndSortedSessions();
  const killedTotal = lastSessions.reduce((acc, s) => {
    const childKilled = (s.members || []).filter((m) => m.killed).length;
    return acc + (s.killed ? 1 : 0) + childKilled;
  }, 0);
  updateHideKilledBtn(killedTotal);

  const qRaw = scopeSearch.trim();
  const qLower = qRaw.toLowerCase();
  const showAddCustom =
    ID_RE.test(qRaw) && !lastSessions.some((s) => s.id.toLowerCase() === qLower);
  const addBtn = byId("btnAddCustomId");
  addBtn.style.display = showAddCustom ? "inline-block" : "none";
  if (showAddCustom) addBtn.textContent = trPack.addCustomId(qRaw);

  updateScopeSummaryIndicators();
  updateFilterAndSortPills();

  const masterCb = byIdOpt<HTMLInputElement>("chkScopeMaster");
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
          <div>${esc(trPack.emptyWindowSessions(getActiveTimeLabel()))}</div>
          <div class="empty-actions">
            <button type="button" class="mini-btn btn-primary" id="btnEmptySwitch7d">${esc(trPack.switch7dBtn)}</button>
            <button type="button" class="mini-btn" id="btnEmptySwitchAll">${esc(trPack.switchAllBtn)}</button>
          </div>
        </td>
      </tr>`;
    tbody
      .querySelector("#btnEmptySwitch7d")
      ?.addEventListener("click", () => setPresetRange(604800));
    tbody
      .querySelector("#btnEmptySwitchAll")
      ?.addEventListener("click", () => resetTimeRange(true));
    return;
  }

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${visColCount}" style="text-align:center;color:var(--tud-muted);padding:16px;">${esc(trPack.emptySessionsList)}</td></tr>`;
    return;
  }

  const roles = trPack.roleLabels;
  const roleOrder: Record<string, number> = {
    coordinator: 0,
    swarm_worker: 1,
    subagent: 2,
  };

  for (const s of list) {
    const isParentSelected = selectedSessionIds.has(s.id);
    const visMembers = getVisibleMembersForSession(s);
    const includedChildren = visMembers.filter((m) => !excludedMemberIds.has(m.id));
    const hasExcluded =
      isParentSelected && visMembers.length > 0 && includedChildren.length < visMembers.length;
    const isParentChecked = isParentSelected && !hasExcluded;
    const isParentIndet = isParentSelected && hasExcluded && includedChildren.length > 0;
    const isCur = Boolean(activeRootSessionId && s.id === activeRootSessionId);

    const matchingChildren = visMembers.filter((m) => {
      if (hideKilled && m.killed) return false;
      if (scopeRoleFilter !== "all" && m.roleType !== scopeRoleFilter) return false;
      if (
        qLower &&
        !(s.id.toLowerCase().includes(qLower) || (s.title || "").toLowerCase().includes(qLower))
      ) {
        return memberMatchesSearch(m, qLower);
      }
      return true;
    });
    const isExpanded =
      scopeViewMode === "tree" &&
      (expandedSessionIds.has(s.id) ||
        ((qLower || scopeRoleFilter !== "all") && matchingChildren.length > 0));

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
          <strong class="scope-row-label" title="${esc(`${s.title || s.id} (${s.id})`)}">${esc(s.title || s.id.slice(0, 12))}</strong>
          ${isCur ? `<span class="tag-pill tag-current">${esc(trPack.currentBadge)}</span>` : ""}
          <span class="tag-pill tag-count">${visMembers.length}</span>
          <button type="button" class="mini-btn scope-only-btn">${esc(trPack.onlyThis)}</button>
        </div>
      </td>
      <td data-col="status">${formatStatusCell(s.status, Boolean(s.killed), s.inFlightCall)}</td>
      <td data-col="models">${formatModelHistoryBadges(s.modelBreakdown)}</td>
      <td data-col="calls" class="num">${s.calls || 0}${s.inFlight ? ` <span style="color:var(--tud-accent)">(+${s.inFlight})</span>` : ""}</td>
      <td data-col="input" class="num">${fmtNum(s.inputTokens || 0)}</td>
      <td data-col="cache" class="num">${fmtNum(s.cacheReadTokens || 0)} <span style="color:var(--tud-muted)">(${((s.cacheHitRate || 0) * 100).toFixed(0)}%)</span></td>
      <td data-col="output" class="num">${fmtNum(s.outputTokens || 0)}</td>
      <td data-col="total" class="num"><strong>${fmtNum(s.totalTokens || s.familyTokens || 0)}</strong></td>
      <td data-col="context" class="num">${fmtContextCell(s.contextTokens || s.lastContextTokens || 0, s.maxContextTokens || 0, Boolean(s.contextEstimated))}</td>
      <td data-col="llmTime" class="num">${fmtDur(s.sumLlmSec || 0)}</td>
      <td data-col="avgTtft" class="num">${(s.avgCallSec || 0).toFixed(1)}s / ${(s.avgTtftSec || 0).toFixed(1)}s</td>
      <td data-col="speed" class="num"><strong>${(s.effectiveOutTokPerSec || 0).toFixed(1)}</strong></td>
      <td data-col="time" class="num" style="color:var(--tud-muted)">${fmtShortDateTime(timeVal)}</td>
    `;

    const cb = tr.querySelector<HTMLInputElement>(".row-cb");
    if (cb) {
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
    }

    const toggleExpandSession = (): void => {
      if (scopeViewMode !== "tree" || visMembers.length === 0) return;
      if (expandedSessionIds.has(s.id)) expandedSessionIds.delete(s.id);
      else expandedSessionIds.add(s.id);
      renderScopeTable();
    };

    tr.querySelector(".tree-toggle-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleExpandSession();
    });

    tr.querySelector(".scope-only-btn")?.addEventListener("click", (e) => {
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

    tr.addEventListener("click", toggleExpandSession);
    tbody.appendChild(tr);

    // Tier-2 Member rows
    if (isExpanded && matchingChildren.length > 0) {
      const sortedKids = [...matchingChildren].sort((a, b) => {
        const kd = (a.killed ? 1 : 0) - (b.killed ? 1 : 0);
        if (kd !== 0) return kd;
        const rd = (roleOrder[a.roleType] ?? 9) - (roleOrder[b.roleType] ?? 9);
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

        const nameTitle =
          m.agentType && m.agentType !== m.name ? `${m.name} (${m.agentType})` : m.name;

        mTr.innerHTML = `
          <td data-col="cb" style="text-align:center;"><input type="checkbox" class="scope-cb child-cb" /></td>
          <td data-col="name" class="text-cell">
            <div class="scope-name-cell">
              <span class="tree-indent"></span>
              <button type="button" class="tree-toggle-btn mem-toggle-btn" aria-label="Expand calls">${isMemberExp ? "&#9662;" : "&#9656;"}</button>
              <span class="scope-row-label" title="${esc(nameTitle)}">${esc(m.name)}</span>
              <span class="tag-pill tag-role">${esc(roles[m.roleType] || m.roleType)}</span>
              <button type="button" class="mini-btn scope-only-btn">${esc(trPack.onlyThis)}</button>
            </div>
          </td>
          <td data-col="status">${formatStatusCell(m.status, m.killed, m.inFlightCall)}</td>
          <td data-col="models">${formatModelHistoryBadges(m.modelBreakdown)}</td>
          <td data-col="calls" class="num">${m.calls || 0}${m.inFlight ? ` <span style="color:var(--tud-accent)">(+${m.inFlight})</span>` : ""}</td>
          <td data-col="input" class="num">${fmtNum(m.inputTokens || 0)}</td>
          <td data-col="cache" class="num">${fmtNum(m.cacheReadTokens || 0)} <span style="color:var(--tud-muted)">(${((m.cacheHitRate || 0) * 100).toFixed(0)}%)</span></td>
          <td data-col="output" class="num">${fmtNum(m.outputTokens || 0)}</td>
          <td data-col="total" class="num"><strong>${fmtNum(m.totalTokens || 0)}</strong></td>
          <td data-col="context" class="num">${fmtContextCell(m.lastContextTokens || 0, m.maxContextTokens || 0, Boolean(m.contextEstimated))}</td>
          <td data-col="llmTime" class="num">${fmtDur(m.sumLlmSec || 0)}</td>
          <td data-col="avgTtft" class="num">${(m.avgCallSec || 0).toFixed(1)}s / ${(m.avgTtftSec || 0).toFixed(1)}s</td>
          <td data-col="speed" class="num"><strong>${(m.effectiveOutTokPerSec || 0).toFixed(1)}</strong></td>
          <td data-col="time" class="num" style="color:var(--tud-muted)">${m.lastCallTs ? fmtTime(m.lastCallTs, lang) : "-"}</td>
        `;

        const childCb = mTr.querySelector<HTMLInputElement>(".child-cb");
        if (childCb) {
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
        }

        const toggleMemberCalls = (): void => {
          if (expandedMemberIds.has(m.id)) {
            expandedMemberIds.delete(m.id);
            renderScopeTable();
          } else {
            expandedMemberIds.add(m.id);
            void fetchMemberCalls(m.id, s.id, false);
          }
        };

        mTr.querySelector(".mem-toggle-btn")?.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleMemberCalls();
        });

        mTr.querySelector(".scope-only-btn")?.addEventListener("click", (e) => {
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
          void fetchMemberCalls(m.id, s.id, false);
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
            loadTr.innerHTML = `<td data-col="cb"></td><td colspan="${visColCount - 1}" style="color:var(--tud-muted);padding-left:38px;">${esc(trPack.loadingCalls)}</td>`;
            tbody.appendChild(loadTr);
          } else if (!cached.calls || cached.calls.length === 0) {
            const noneTr = document.createElement("tr");
            noneTr.className = "tree-row-call";
            noneTr.innerHTML = `<td data-col="cb"></td><td colspan="${visColCount - 1}" style="color:var(--tud-muted);padding-left:38px;">${esc(trPack.noMemberCalls)}</td>`;
            tbody.appendChild(noneTr);
          } else {
            for (const c of cached.calls) {
              const hitPct =
                c.input + c.cacheRead > 0
                  ? Math.round((c.cacheRead / (c.input + c.cacheRead)) * 100)
                  : 0;
              const stHtml = c.inFlight
                ? `<span class="badge st-inflight">${esc(trPack.callRunning)}</span>`
                : `<span class="badge st-idle">${esc(trPack.callDone)}</span>`;
              const durText = c.inFlight
                ? `<span style="color:var(--tud-accent)">${c.elapsedSec != null ? `${c.elapsedSec.toFixed(1)}s...` : "-"}</span>`
                : c.dur != null
                  ? `${c.dur.toFixed(2)}s`
                  : "-";
              const ctxTokens = c.inFlight ? 0 : (c.input || 0) + (c.cacheRead || 0);

              const cTr = document.createElement("tr");
              cTr.className = "tree-row-call";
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
                <td data-col="avgTtft" class="num">${c.ttft != null ? `${c.ttft.toFixed(2)}s` : "-"}</td>
                <td data-col="speed" class="num">${c.outPerSec != null ? c.outPerSec.toFixed(1) : "-"}</td>
                <td data-col="time" class="num" style="color:var(--tud-muted)">${fmtTime(c.created, lang)}</td>
              `;
              tbody.appendChild(cTr);
            }

            if (cached.totalInWindow > cached.calls.length) {
              const moreTr = document.createElement("tr");
              moreTr.className = "load-more-row";
              moreTr.innerHTML = `
                <td data-col="cb"></td>
                <td colspan="${visColCount - 1}" style="padding-left:38px;">
                  <button type="button" class="mini-btn btn-primary btn-load-more">${esc(trPack.loadMoreCalls(cached.calls.length, cached.totalInWindow))}</button>
                </td>`;
              moreTr.querySelector(".btn-load-more")?.addEventListener("click", (e) => {
                e.stopPropagation();
                void fetchMemberCalls(m.id, s.id, true);
              });
              tbody.appendChild(moreTr);
            }
          }
        }
      }
    }
  }
}

function getExcludedMemberIdsArray(): string[] {
  if (excludedMemberIds.size === 0) return [];
  const valid: string[] = [];
  for (const s of lastSessions) {
    if (!selectedSessionIds.has(s.id)) continue;
    for (const m of s.members || []) {
      if (excludedMemberIds.has(m.id)) valid.push(m.id);
    }
  }
  return valid;
}

function onScopeSelectionChanged(immediate: boolean): void {
  updateScopeSummaryIndicators();
  renderScopeTable();

  if (fetchDebounceId) clearTimeout(fetchDebounceId);
  if (immediate) void fetchAndRender();
  else fetchDebounceId = setTimeout(() => void fetchAndRender(), 120);
}

async function loadSessionList(): Promise<ListSessionsPayload | null> {
  try {
    const includeSubagents = byId<HTMLInputElement>("includeSubagents").checked;
    const res = await callServer<ListSessionsPayload>("list_sessions", {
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

async function fetchAndRender(): Promise<void> {
  if (!initialized) return;

  const activeIds = getActiveSelectedIds();
  if (activeIds.length === 0) {
    lastData = null;
    hideError();
    byId("emptyBanner").style.display = lastSessions.length > 0 ? "block" : "none";
    byId("metricsSections").style.display = "none";
    byId("sessionTitle").textContent =
      lastSessions.length === 0 ? pack().defaultTitle : pack().pickerNone;
    byId("sessionSubtitle").textContent =
      lastSessions.length === 0 ? getActiveTimeLabel() : "-";
    renderTimeToolbar(null);
    return;
  }

  if (isFetching) {
    pendingRefetch = true;
    return;
  }

  isFetching = true;
  pendingRefetch = false;
  byId("emptyBanner").style.display = "none";
  byId("metricsSections").style.display = "block";

  const includeSubagents = byId<HTMLInputElement>("includeSubagents").checked;
  const excludeIds = getExcludedMemberIdsArray();
  const isAll =
    excludeIds.length === 0 &&
    timeState.mode === "full" &&
    lastSessions.length > 1 &&
    activeIds.length >= lastSessions.length &&
    lastSessions.every((s) => selectedSessionIds.has(s.id));

  try {
    const data = await callServer<MultiSessionMetrics>("get_session_metrics", {
      ids: isAll ? "all" : activeIds,
      includeSubagents,
      excludeMemberIds: excludeIds,
      ...getTimeQueryParams(),
    });
    hideError();
    lastData = data;
    renderAll(data);
  } catch (err) {
    showError(pack().connectErr(err instanceof Error ? err.message : String(err)));
  } finally {
    isFetching = false;
    if (pendingRefetch) {
      pendingRefetch = false;
      void fetchAndRender();
    }
  }
}

function showError(msg: string): void {
  const b = byId("errorBanner");
  b.textContent = msg;
  b.style.display = "block";
}

function hideError(): void {
  byId("errorBanner").style.display = "none";
}

function showTip(e: MouseEvent, html: string): void {
  const tip = byId("tooltip");
  tip.innerHTML = html;
  tip.style.display = "block";
  tip.style.left = `${Math.min(window.innerWidth - 330, e.clientX + 12)}px`;
  tip.style.top = `${Math.min(window.innerHeight - 90, e.clientY + 12)}px`;
}

function hideTip(): void {
  byId("tooltip").style.display = "none";
}

const chartCallbacks: ChartCallbacks = {
  pack,
  getEffectiveRange,
  onResetToday: () => setTodayRange(true),
  onZoom: (factor, anchorTs) => zoomRange(factor, anchorTs),
  onBrushRange: (start, end) => setCustomRange(start, end),
  showTip,
  hideTip,
};

function renderAll(data: MultiSessionMetrics): void {
  const s = data.summary;
  const tr = pack();
  const locale = resolvedLang() === "zh" ? "zh-CN" : "en-US";
  const updStr = new Date(data.generatedAt).toLocaleTimeString(locale, { hour12: false });

  if (data.isMulti) {
    byId("sessionTitle").textContent = tr.multiTitle(data.sessionIds.length, lastSessions.length);
    byId("sessionSubtitle").textContent = tr.subMulti(
      data.sessionIds.length,
      data.memberCounts.total,
      updStr
    );
  } else {
    byId("sessionTitle").textContent = data.title || tr.defaultTitle;
    byId("sessionSubtitle").textContent = `${data.sessionId.slice(0, 8)}... | ${tr.subMembers(
      data.memberCounts.total,
      data.memberCounts.swarmWorkers,
      data.memberCounts.subagents,
      updStr
    )}`;
  }

  byId("kpiTotalTokens").textContent = fmtNum(s.totalTokens);
  byId("kpiTotalSub").textContent = tr.kpiTotalSub(
    fmtCompact(s.swarmOnly.totalTokens),
    fmtCompact(s.cacheReadTokens)
  );

  byId("kpiNonCached").textContent = fmtNum(s.nonCachedTokens);
  byId("kpiCacheSub").textContent = tr.kpiCacheSub(
    fmtCompact(s.inputTokens),
    (s.cacheHitRate * 100).toFixed(1)
  );

  byId("kpiOutput").textContent = fmtNum(s.outputTokens);
  byId("kpiOutputSub").textContent = tr.kpiOutputSub(
    fmtCompact(s.thinkingTokens),
    s.calls,
    s.inFlight
  );

  byId("kpiWorkers").textContent = `${data.memberCounts.activeWorkers} / ${data.memberCounts.total}`;
  byId("kpiWorkersSub").textContent =
    s.inFlight > 0
      ? tr.kpiInFlightActive(s.inFlight)
      : tr.kpiInFlightNone(data.status.replace("CASCADE_RUN_STATUS_", ""));

  byId("kpiBurnRate").textContent = `${fmtCompact(s.recentBurn3m.totalTokensPerMin)}/m`;
  byId("kpiTimeSub").textContent = tr.kpiTimeSub(fmtDur(s.wallSec), fmtDur(s.sumLlmSec));

  updateScopeSummaryIndicators();
  renderChartsAndToolbar(data);
  renderModelTable(data);
  renderScopeTable();
}

function renderChartsAndToolbar(data: MultiSessionMetrics): void {
  renderTimeToolbar(data);
  const metric = byId<HTMLSelectElement>("timelineMetric").value as TimelineMetric;
  renderTimelineChart(byId("timelineChart"), byId("chartLegend"), metric, data, chartCallbacks);
  renderLatencyChart(byId("latencyChart"), data, chartCallbacks);
}

function renderTimeToolbar(data: MultiSessionMetrics | null): void {
  byId("btnRangeToday").classList.toggle("active", timeState.mode === "today");
  byId("btnRange15m").classList.toggle(
    "active",
    timeState.mode === "preset" && timeState.presetSec === 900
  );
  byId("btnRange1h").classList.toggle(
    "active",
    timeState.mode === "preset" && timeState.presetSec === 3600
  );
  byId("btnRange24h").classList.toggle(
    "active",
    timeState.mode === "preset" && timeState.presetSec === 86400
  );
  byId("btnRange7d").classList.toggle(
    "active",
    timeState.mode === "preset" && timeState.presetSec === 604800
  );
  byId("btnRangeAll").classList.toggle("active", timeState.mode === "full");
  byId("btnRangeCustom").classList.toggle(
    "active",
    timeState.customOpen || timeState.mode === "custom"
  );

  byId("timeSubRow").style.display = timeState.customOpen ? "flex" : "none";

  const startIn = byId<HTMLInputElement>("rangeStartInput");
  const endIn = byId<HTMLInputElement>("rangeEndInput");
  const eff = getEffectiveRange(data);
  if (!data || !eff) {
    byId("rangeSummary").textContent = "";
    if (timeState.customOpen) {
      const nowSec = Math.floor(Date.now() / 1000);
      if (!startIn.value) startIn.value = tsToLocalInputValue(getLocalTodayStartSec());
      if (!endIn.value) endIn.value = tsToLocalInputValue(nowSec);
    }
    return;
  }

  const pts = data.callSeries || [];
  const totalCalls = data.fullCallCount ?? data.callSeriesTotal ?? pts.length;
  const effSpan = Math.max(1, eff.end - eff.start);
  const bucketSec = data.timelineBucketSec || chooseBucketSec(effSpan);
  const shownCount =
    data.callSeriesSampled &&
    data.appliedRange &&
    Math.abs(eff.start - data.appliedRange.startTs) < 2 &&
    Math.abs(eff.end - data.appliedRange.endTs) < 2
      ? (data.callSeriesTotal ?? pts.length)
      : pts.filter((p) => p.ts >= eff.start && p.ts <= eff.end).length;

  const tr = pack();
  byId("lblTimelineNote").textContent = tr.timelineNote(fmtBucketLabel(bucketSec));
  byId("rangeSummary").textContent = tr.callsInRange(
    shownCount,
    totalCalls,
    fmtBucketLabel(bucketSec)
  );

  if (document.activeElement !== startIn) startIn.value = tsToLocalInputValue(eff.start);
  if (document.activeElement !== endIn) endIn.value = tsToLocalInputValue(eff.end);
}

function renderModelTable(data: MultiSessionMetrics): void {
  const trPack = pack();
  const lang = resolvedLang();
  const tbody = byId("modelTable").querySelector("tbody");
  if (!tbody) return;
  tbody.innerHTML = "";
  const maxSpeed = Math.max(1, ...data.byModel.map((m) => m.effectiveOutTokPerSec || 0));

  for (const m of data.byModel) {
    const tr = document.createElement("tr");
    const color = modelColor(m.model);
    const barPct = Math.min(100, (m.effectiveOutTokPerSec / maxSpeed) * 100);
    tr.innerHTML = `
      <td><span class="badge ${modelBadgeClass(m.model)}">${esc(m.model)}</span></td>
      <td class="num">${m.calls}${m.inFlight ? ` <span style="color:var(--tud-accent)">(+${m.inFlight})</span>` : ""}</td>
      <td class="num">${fmtTime(m.firstTs, lang)} - ${fmtTime(m.lastTs, lang)} (${fmtDur(m.wallSec)})</td>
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

  const insight = byId("opusInsight");
  if (data.opusBreakdown && data.opusBreakdown.swarmBurst.calls > 0) {
    const pre = data.opusBreakdown.preSwarm;
    const burst = data.opusBreakdown.swarmBurst;
    insight.style.display = "flex";
    insight.innerHTML = `
      <div><strong>${esc(trPack.opusInsightPrefix)}</strong></div>
      <div>${trPack.opusPreSwarm(fmtDur(pre.wallSec), pre.calls, fmtCompact(pre.totalTokens))}</div>
      <div>${trPack.opusSwarmBurst(
        fmtDur(burst.wallSec),
        fmtDur(burst.sumLlmSec),
        burst.calls,
        fmtCompact(burst.totalTokens),
        burst.effectiveOutTokPerSec.toFixed(1)
      )}</div>
    `;
  } else {
    insight.style.display = "none";
  }
}

function resetTimer(): void {
  if (timerId) clearInterval(timerId);
  const ms = Number(byId<HTMLSelectElement>("refreshRate").value);
  updateLiveBadgeText();
  if (ms > 0) {
    timerId = setInterval(() => {
      void (async () => {
        await loadSessionList();
        await fetchAndRender();
        await refreshExpandedMemberCalls();
      })();
    }, ms);
  }
}

function closePopovers(): void {
  byId("settingsPopover").classList.remove("open");
  byId("settingsBtn").classList.remove("active");
  byId("settingsBtn").setAttribute("aria-expanded", "false");
}

function setSort(col: ScopeSortKey): void {
  if (scopeSortBy === col) {
    scopeSortDir = scopeSortDir === "asc" ? "desc" : "asc";
  } else {
    scopeSortBy = col;
    scopeSortDir = col === "name" ? "asc" : "desc";
  }
  updateFilterAndSortPills();
  renderScopeTable();
}

function applyManualTimeRange(): void {
  const s = localInputValueToTs(byId<HTMLInputElement>("rangeStartInput").value);
  const e = localInputValueToTs(byId<HTMLInputElement>("rangeEndInput").value);
  if (!Number.isFinite(s) || !Number.isFinite(e) || s >= e) {
    showError(pack().invalidRangeErr);
    return;
  }
  hideError();
  setCustomRange(s, e);
}

function wireEvents(): void {
  byId("settingsBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const pop = byId("settingsPopover");
    const willOpen = !pop.classList.contains("open");
    closePopovers();
    if (willOpen) {
      pop.classList.add("open");
      byId("settingsBtn").classList.add("active");
      byId("settingsBtn").setAttribute("aria-expanded", "true");
    }
  });

  byId("settingsPopover").addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => closePopovers());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopovers();
  });

  byId("scopeJumpPill").addEventListener("click", () => {
    byId("scopeTableCard").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  byId("btnHideKilled").addEventListener("click", async () => {
    hideKilled = !hideKilled;
    renderScopeTable();
    try {
      await callServer("save_prefs", { hideKilled });
    } catch {
      // ignore
    }
  });

  byId("btnAutoAddNew").addEventListener("click", async () => {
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

  document.querySelectorAll<HTMLButtonElement>("#scopeViewToggle .seg-btn").forEach((btn) => {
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

  byId("btnToggleExpandAll").addEventListener("click", () => {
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

  byId<HTMLInputElement>("scopeSearchInput").addEventListener("input", (e) => {
    const target = e.target as HTMLInputElement;
    scopeSearch = target.value;
    byId("scopeSearchClearBtn").style.display = scopeSearch ? "inline-block" : "none";
    renderScopeTable();
  });

  byId("scopeSearchClearBtn").addEventListener("click", () => {
    scopeSearch = "";
    const input = byId<HTMLInputElement>("scopeSearchInput");
    input.value = "";
    byId("scopeSearchClearBtn").style.display = "none";
    renderScopeTable();
    input.focus();
  });

  byId("btnAddCustomId").addEventListener("click", () => {
    const q = scopeSearch.trim();
    if (!ID_RE.test(q)) return;
    selectedSessionIds.add(q);
    manuallyDeselectedSessionIds.delete(q);
    onScopeSelectionChanged(true);
  });

  document.querySelectorAll<HTMLButtonElement>("#statusFilterPills .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-status");
      scopeStatusFilter =
        val === "running" || val === "selected" ? val : "all";
      updateFilterAndSortPills();
      renderScopeTable();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("#roleFilterPills .pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-role");
      scopeRoleFilter =
        val === "coordinator" || val === "swarm_worker" || val === "subagent" ? val : "all";
      updateFilterAndSortPills();
      renderScopeTable();
    });
  });

  document.querySelectorAll<HTMLTableCellElement>("#scopeTable th.sort-th").forEach((th) => {
    th.addEventListener("click", () => {
      const col = th.getAttribute("data-sort") as ScopeSortKey | null;
      if (col) setSort(col);
    });
  });

  byId<HTMLInputElement>("chkScopeMaster").addEventListener("change", (e) => {
    const checked = (e.target as HTMLInputElement).checked;
    const visible = getFilteredAndSortedSessions();
    if (checked) {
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

  byId("btnScopePickAll").addEventListener("click", () => {
    const visible = getFilteredAndSortedSessions();
    for (const s of visible) {
      selectedSessionIds.add(s.id);
      manuallyDeselectedSessionIds.delete(s.id);
      for (const m of s.members || []) excludedMemberIds.delete(m.id);
    }
    onScopeSelectionChanged(true);
  });

  byId("btnScopePickCurrent").addEventListener("click", () => {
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

  byId("btnScopePickClear").addEventListener("click", () => {
    for (const s of lastSessions) manuallyDeselectedSessionIds.add(s.id);
    selectedSessionIds.clear();
    excludedMemberIds.clear();
    onScopeSelectionChanged(true);
  });

  document.querySelectorAll<HTMLButtonElement>("#themeSegmented .seg-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-theme-val");
      if (val && VALID_THEMES.has(val)) themePref = val as ThemePref;
      syncTheme();
      try {
        await callServer("save_prefs", { theme: themePref });
      } catch {
        // ignore
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>("#langSegmented .seg-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-lang-val");
      if (val && VALID_LANGS.has(val)) langPref = val as LangPref;
      applyStaticTranslations();
      if (lastData) renderAll(lastData);
      try {
        await callServer("save_prefs", { lang: langPref });
      } catch {
        // ignore
      }
    });
  });

  byId("btnRangeToday").addEventListener("click", () => setTodayRange(true));
  byId("btnRange15m").addEventListener("click", () => setPresetRange(900));
  byId("btnRange1h").addEventListener("click", () => setPresetRange(3600));
  byId("btnRange24h").addEventListener("click", () => setPresetRange(86400));
  byId("btnRange7d").addEventListener("click", () => setPresetRange(604800));
  byId("btnRangeAll").addEventListener("click", () => resetTimeRange(true));
  byId("btnRangeCustom").addEventListener("click", () => {
    timeState.customOpen = !timeState.customOpen;
    renderTimeToolbar(lastData);
  });
  byId("btnZoomIn").addEventListener("click", () => zoomRange(0.5));
  byId("btnZoomOut").addEventListener("click", () => zoomRange(2.0));
  byId("btnZoomReset").addEventListener("click", () => setTodayRange(true));
  byId("btnApplyRange").addEventListener("click", applyManualTimeRange);
  byId("rangeStartInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyManualTimeRange();
  });
  byId("rangeEndInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyManualTimeRange();
  });

  byId("includeSubagents").addEventListener("change", () => {
    void (async () => {
      await loadSessionList();
      await fetchAndRender();
    })();
  });
  byId("timelineMetric").addEventListener("change", () => {
    if (lastData) {
      const metric = byId<HTMLSelectElement>("timelineMetric").value as TimelineMetric;
      renderTimelineChart(
        byId("timelineChart"),
        byId("chartLegend"),
        metric,
        lastData,
        chartCallbacks
      );
    }
  });
  byId("refreshRate").addEventListener("change", resetTimer);
  byId("refreshNowBtn").addEventListener("click", () => {
    void (async () => {
      await loadSessionList();
      await fetchAndRender();
      await refreshExpandedMemberCalls();
    })();
  });
}

function applyHostContext(ctx: HostContextLike | null | undefined): void {
  if (!ctx) return;
  if (ctx.theme === "light" || ctx.theme === "dark") hostTheme = ctx.theme;
  if (typeof ctx.locale === "string" && ctx.locale) hostLocale = ctx.locale;
  syncTheme();
  if (initialized) {
    applyStaticTranslations();
    if (lastData) renderAll(lastData);
  }
}

async function applyToolOpenArgs(payload: Partial<OpenDashboardPayload> | undefined): Promise<boolean> {
  if (!payload || payload.mode !== "open") return false;
  toolSelectionApplied = true;
  if (typeof payload.includeSubagents === "boolean") {
    byId<HTMLInputElement>("includeSubagents").checked = payload.includeSubagents;
  }
  excludedMemberIds.clear();
  if (payload.all) {
    timeState.mode = "full";
    await loadSessionList();
    selectedSessionIds = new Set(lastSessions.map((s) => s.id));
  } else if (Array.isArray(payload.selectedSessionIds) && payload.selectedSessionIds.length > 0) {
    const requested = payload.selectedSessionIds;
    activeRootSessionId = requested[0] ?? "";
    // If explicitly requested session is not active Today, switch to All Time so it is visible
    if (
      lastSessions.length === 0 ||
      !requested.every((id) => lastSessions.some((s) => s.id === id))
    ) {
      timeState.mode = "full";
      await loadSessionList();
    }
    selectedSessionIds = new Set(requested);
    if (activeRootSessionId) expandedSessionIds.add(activeRootSessionId);
  }
  updateScopeSummaryIndicators();
  renderScopeTable();
  return true;
}

// Register MCP Apps handlers BEFORE calling app.connect()
app.onhostcontextchanged = (ctx) => applyHostContext(ctx);

app.ontoolinput = ({ arguments: args }) => {
  if (args && typeof args.includeSubagents === "boolean") {
    byId<HTMLInputElement>("includeSubagents").checked = args.includeSubagents;
  }
};

app.ontoolresult = (result) => {
  const sc = result?.structuredContent as Partial<OpenDashboardPayload> | undefined;
  if (sc && initialized) {
    void applyToolOpenArgs(sc).then((applied) => {
      if (applied) void fetchAndRender();
    });
  }
};

async function init(): Promise<void> {
  wireEvents();
  syncTheme();
  applyStaticTranslations();

  await app.connect();
  applyHostContext(app.getHostContext());

  try {
    const prefs = await callServer<Partial<DashboardPrefs>>("get_prefs", {});
    if (prefs?.lang && VALID_LANGS.has(prefs.lang)) langPref = prefs.lang;
    if (prefs?.theme && VALID_THEMES.has(prefs.theme)) themePref = prefs.theme;
    if (prefs?.scopeView && VALID_SCOPE_VIEWS.has(prefs.scopeView)) {
      scopeViewMode = prefs.scopeView;
    }
    if (typeof prefs?.autoAddNew === "boolean") autoAddNew = prefs.autoAddNew;
    if (typeof prefs?.hideKilled === "boolean") hideKilled = prefs.hideKilled;
    if (Array.isArray(prefs?.scopeHiddenCols)) {
      scopeHiddenCols = new Set(
        prefs.scopeHiddenCols.filter(
          (k): k is ScopeColKey => typeof k === "string" && VALID_SCOPE_COLS.has(k)
        )
      );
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

void init();
