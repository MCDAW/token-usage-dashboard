export type LangPref = "auto" | "zh" | "en";
export type ResolvedLang = "zh" | "en";
export type ThemePref = "auto" | "dark" | "light";
export type ResolvedTheme = "dark" | "light";
export type ScopeViewMode = "tree" | "plain";
export type RoleType = "coordinator" | "swarm_worker" | "subagent";
export type ScopeStatusFilter = "all" | "running" | "selected";
export type ScopeRoleFilter = "all" | RoleType;
export type ScopeSortKey =
  | "name"
  | "calls"
  | "tokens"
  | "context"
  | "llmTime"
  | "created"
  | "updated";
export type SortDir = "asc" | "desc";
export type TimeMode = "today" | "preset" | "custom" | "full";
export type TimelineMetric = "totalTokens" | "nonCachedTokens" | "outputTokens";

export type ScopeColKey =
  | "status"
  | "models"
  | "calls"
  | "input"
  | "cache"
  | "output"
  | "total"
  | "context"
  | "llmTime"
  | "avgTtft"
  | "speed"
  | "time";

export const VALID_LANGS: ReadonlySet<string> = new Set<LangPref>(["auto", "zh", "en"]);
export const VALID_THEMES: ReadonlySet<string> = new Set<ThemePref>(["auto", "dark", "light"]);
export const VALID_SCOPE_VIEWS: ReadonlySet<string> = new Set<ScopeViewMode>(["tree", "plain"]);
export const VALID_SCOPE_COLS: ReadonlySet<string> = new Set<ScopeColKey>([
  "status",
  "models",
  "calls",
  "input",
  "cache",
  "output",
  "total",
  "context",
  "llmTime",
  "avgTtft",
  "speed",
  "time",
]);
export const DEFAULT_HIDDEN_SCOPE_COLS: readonly ScopeColKey[] = [
  "input",
  "output",
  "avgTtft",
];
export const ID_RE = /^[a-zA-Z0-9_-]{8,80}$/;

export interface DashboardPrefs {
  lang: LangPref;
  theme: ThemePref;
  scopeView: ScopeViewMode;
  autoAddNew: boolean;
  hideKilled: boolean;
  scopeHiddenCols: ScopeColKey[];
}

export interface PrefsPatch {
  lang?: LangPref;
  theme?: ThemePref;
  scopeView?: ScopeViewMode;
  autoAddNew?: boolean;
  hideKilled?: boolean;
  scopeHiddenCols?: ScopeColKey[];
}

export interface TimeWindowOptions {
  windowSec?: number | string | null;
  startTs?: number | string | null;
  endTs?: number | string | null;
}

export interface AppliedRange {
  startTs: number;
  endTs: number;
  windowSec: number | null;
  isLive: boolean;
}

export interface FullBounds {
  minTs: number;
  maxTs: number;
}

export interface InFlightCallSummary {
  step: number;
  model: string;
  created: number | null;
  elapsedSec: number | null;
}

export interface CompactModelBreakdown {
  model: string;
  calls: number;
  inFlight: number;
  firstTs: number | null;
  effectiveOutTokPerSec: number;
}

export interface CallStatsSummary {
  calls: number;
  inFlight: number;
  inputTokens: number;
  cacheReadTokens: number;
  outputTokens: number;
  thinkingTokens: number;
  nonThinkingOutputTokens: number;
  totalTokens: number;
  nonCachedTokens: number;
  cacheHitRate: number;
  lastContextTokens: number;
  maxContextTokens: number;
  contextEstimated?: boolean;
  firstTs: number | null;
  lastTs: number | null;
  wallSec: number;
  sumLlmSec: number;
  avgCallSec: number;
  medianCallSec: number;
  p90CallSec: number;
  avgTtftSec: number;
  medianTtftSec: number;
  effectiveOutTokPerSec: number;
  streamOutTokPerSec: number;
  avgOutPerCall: number;
  callsPerWallMin: number;
  outTokPerWallMin: number;
}

export interface MemberSummary extends CallStatsSummary {
  id: string;
  rootSessionId: string;
  name: string;
  agentType: string;
  workerKey: string;
  roleType: RoleType;
  depth: number;
  parentId: string | null;
  status: string;
  killed: boolean;
  notFullyIdle: boolean;
  stepCount: number;
  lastCallTs: number | null;
  inFlightCall: InFlightCallSummary | null;
  allTimeTokens: number;
  allTimeCalls: number;
  modelsUsed: string[];
  modelBreakdown: CompactModelBreakdown[];
}

export interface SessionSummary extends CallStatsSummary {
  id: string;
  title: string;
  status: string;
  killed: boolean;
  stepCount: number;
  childCount: number;
  memberCount: number;
  activeCount: number;
  familySteps: number;
  familyTokens: number;
  allTimeTokens: number;
  contextTokens: number;
  contextEstimated?: boolean;
  dbBytes: number;
  createdTs: number | null;
  createdTime: string | null;
  updatedTs: number | null;
  lastModifiedTime: string | null;
  lastCallTs: number | null;
  inFlightCall: InFlightCallSummary | null;
  modelsUsed: string[];
  modelBreakdown: CompactModelBreakdown[];
  members: MemberSummary[];
}

export interface ListSessionsPayload {
  sessions: SessionSummary[];
  defaultSession: string;
  prefs: DashboardPrefs;
}

export interface MemberCallRow {
  step: number;
  model: string;
  inFlight: boolean;
  created: number | null;
  completed: number | null;
  elapsedSec: number | null;
  dur: number | null;
  ttft: number | null;
  input: number;
  cacheRead: number;
  output: number;
  thinking: number;
  totalTokens: number;
  outPerSec: number | null;
}

export interface MemberCallsResult {
  conversationId: string;
  totalInWindow: number;
  calls: MemberCallRow[];
}

export interface MemberCallsError {
  error: string;
}

export interface ModelMetricsRow extends CallStatsSummary {
  model: string;
}

export interface WorkerMetricsRow extends CallStatsSummary {
  id: string;
  rootSessionId: string;
  sessionTitle: string;
  name: string;
  workerKey: string;
  roleType: RoleType;
  status: string;
  killed: boolean;
  notFullyIdle: boolean;
  stepCount: number;
  currentModel: string | null;
  modelsUsed: string[];
  inFlightCall: InFlightCallSummary | null;
  modelBreakdown: ModelMetricsRow[];
}

export interface SelectedSessionMeta {
  id: string;
  title: string;
  status: string;
  memberCount: number;
  totalTokens: number;
}

export interface OpusBreakdown {
  splitTs: number | null;
  preSwarm: CallStatsSummary;
  swarmBurst: CallStatsSummary;
}

export interface RecentBurnSummary {
  windowSec: number;
  calls: number;
  totalTokensPerMin: number;
  nonCachedTokensPerMin: number;
  outputTokensPerMin: number;
}

export interface CallSeriesPoint {
  ts: number;
  dur: number;
  out: number;
  input: number;
  cacheRead: number;
  outPerSec: number;
  model: string;
  worker: string;
  step: number;
  ttft?: number;
  sessionTitle?: string;
}

export interface TimelineBucket {
  ts: number;
  byModel: Record<string, [number, number, number]>;
}

export interface TranscriptEvent {
  step: number;
  time?: string;
  kind: "model_switch" | "user_input";
  model?: string;
  label: string;
}

export interface DetailedCallRecord {
  conversationId: string;
  step: number;
  statusCode: number;
  inFlight: boolean;
  model: string;
  modelEnum: number | null;
  created: number | null;
  firstToken: number | null;
  completed: number | null;
  dur: number | null;
  ttft: number | null;
  streamDur: number | null;
  elapsedSec: number | null;
  input: number;
  cacheRead: number;
  output: number;
  thinking: number;
  nonThinking: number;
  totalTokens: number;
  outPerSec: number | null;
  rootSessionId?: string;
  sessionTitle?: string;
  worker?: string;
  workerKey?: string;
  roleType?: RoleType;
}

export interface MultiSessionMetrics {
  generatedAt: string;
  nowSec: number;
  sessionId: string;
  sessionIds: string[];
  isMulti: boolean;
  selectedSessions: SelectedSessionMeta[];
  title: string;
  status: string;
  includeSubagents: boolean;
  memberCounts: {
    total: number;
    allFamily: number;
    swarmWorkers: number;
    subagents: number;
    activeWorkers: number;
  };
  summary: CallStatsSummary & {
    swarmOnly: CallStatsSummary;
    recentBurn3m: RecentBurnSummary;
  };
  byModel: ModelMetricsRow[];
  opusBreakdown: OpusBreakdown | null;
  inFlightCalls: DetailedCallRecord[];
  callSeries: CallSeriesPoint[];
  callSeriesTotal: number;
  callSeriesSampled: boolean;
  timelineBucketSec: number;
  timelineBuckets: TimelineBucket[];
  recentCalls: DetailedCallRecord[];
  events: TranscriptEvent[];
  fullBounds: FullBounds | null;
  fullCallCount: number;
  appliedRange: AppliedRange | null;
}

export interface OpenDashboardPayload {
  mode: "open";
  selectedSessionIds: string[];
  all: boolean;
  includeSubagents: boolean;
  defaultSession: string;
}

export interface SavePrefsPayload {
  ok: true;
  prefs: DashboardPrefs;
}
