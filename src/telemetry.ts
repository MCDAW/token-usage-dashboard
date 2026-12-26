import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_HIDDEN_SCOPE_COLS,
  ID_RE,
  VALID_LANGS,
  VALID_SCOPE_COLS,
  VALID_SCOPE_VIEWS,
  VALID_THEMES,
  type AppliedRange,
  type CallSeriesPoint,
  type CallStatsSummary,
  type CompactModelBreakdown,
  type DashboardPrefs,
  type DetailedCallRecord,
  type FullBounds,
  type LangPref,
  type MemberCallRow,
  type MemberCallsError,
  type MemberCallsResult,
  type MemberSummary,
  type ModelMetricsRow,
  type MultiSessionMetrics,
  type OpusBreakdown,
  type PrefsPatch,
  type RoleType,
  type ScopeColKey,
  type ScopeViewMode,
  type SelectedSessionMeta,
  type SessionSummary,
  type ThemePref,
  type TimeWindowOptions,
  type TimelineBucket,
  type TranscriptEvent,
} from "./types.ts";

export {
  DEFAULT_HIDDEN_SCOPE_COLS,
  ID_RE,
  VALID_LANGS,
  VALID_SCOPE_COLS,
  VALID_SCOPE_VIEWS,
  VALID_THEMES,
};

const SUBAGENT_NAMES: ReadonlySet<string> = new Set(["browser", "research"]);
const discoveredModelEnumMap = new Map<number, string>();
const convCallCache = new Map<string, CachedConversationData>();

type ProtoField =
  | { f: number; w: 0; v: number }
  | { f: number; w: 2; buf: Buffer }
  | { f: number; w: 1 }
  | { f: number; w: 5 };

interface UsageProto {
  modelEnum: number;
  input: number;
  output: number;
  cacheRead: number;
  thinking: number;
  nonThinking: number;
}

interface StepMetadata {
  created: number | null;
  firstToken: number | null;
  completed: number | null;
  usage: UsageProto | null;
  modelEnum: number | null;
}

interface TranscriptEntry {
  step_index?: number;
  type?: string;
  model?: string;
  created_at?: string;
  content?: unknown;
  input_tokens?: number;
  cache_read_tokens?: number;
  output_tokens?: number;
}

interface StepRow {
  idx: number;
  step_type: number;
  status: number;
  metadata: Uint8Array | Buffer | null;
}

interface CheckpointInfo {
  step: number;
  ts: number | null;
  summaryTokens: number;
}

interface CachedConversationData {
  sig: string;
  hasInFlight: boolean;
  calls: DetailedCallRecord[];
  events: TranscriptEvent[];
  dbBytes: number;
  totalTokens: number;
  stepRows: number;
  firstCreatedTs: number | null;
  firstCallInputTokens: number;
  checkpoints: CheckpointInfo[];
}

interface SummaryRow {
  conversation_id: string;
  title?: string | null;
  agent_name?: string | null;
  parent_conversation_id?: string | null;
  nesting_depth?: number | null;
  status?: string | null;
  step_count?: number | null;
  last_modified_time?: string | null;
  not_fully_idle?: number | boolean | null;
  killed?: number | boolean | null;
  raw_summary?: Uint8Array | Buffer | null;
}

interface ParentEdgeRow {
  conversation_id: string;
  parent_id: string;
}

interface FamilyMember {
  id: string;
  depth: number;
  parentId: string | null;
  row: Partial<SummaryRow>;
}

interface MemberWithCalls {
  id: string;
  rootSessionId: string;
  sessionTitle: string;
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
  lastModifiedTime: string | null;
  excluded: boolean;
  calls: DetailedCallRecord[];
}

export interface ListSessionsOptions extends TimeWindowOptions {
  includeSubagents?: boolean;
  onlyActiveInWindow?: boolean;
}

export interface CollectMetricsOptions extends TimeWindowOptions {
  includeSubagents?: boolean;
  excludeMemberIds?: readonly unknown[];
}

export interface GetMemberCallsOptions extends TimeWindowOptions {
  conversationId?: unknown;
  rootSessionId?: unknown;
  limit?: unknown;
}

export interface ResolveSessionArgs {
  all?: unknown;
  ids?: unknown;
  sessionIds?: unknown;
  sessionId?: unknown;
  id?: unknown;
}

export interface TelemetryContextOptions {
  antigravityDir?: string;
  dataDir?: string;
}

export interface TelemetryContext {
  readonly antigravityDir: string;
  readonly dataDir: string;
  readPrefs(): DashboardPrefs;
  writePrefs(patch?: PrefsPatch | null): DashboardPrefs;
  listRootSessions(options?: ListSessionsOptions): SessionSummary[];
  collectMultiSessionMetrics(
    rootIds: string[],
    options?: boolean | CollectMetricsOptions
  ): MultiSessionMetrics;
  getMemberCalls(options?: GetMemberCallsOptions): MemberCallsResult | MemberCallsError;
  resolveRootSessionId(convId: string): string;
  resolveRequestedSessionIds(
    args?: ResolveSessionArgs
  ): { ids: string[]; error?: undefined } | { error: string; ids?: undefined };
  formatTextSummary(metrics: MultiSessionMetrics): string;
}

function asLangPref(v: unknown): LangPref {
  return typeof v === "string" && VALID_LANGS.has(v) ? (v as LangPref) : "auto";
}

function asThemePref(v: unknown): ThemePref {
  return typeof v === "string" && VALID_THEMES.has(v) ? (v as ThemePref) : "auto";
}

function asScopeViewMode(v: unknown): ScopeViewMode {
  return typeof v === "string" && VALID_SCOPE_VIEWS.has(v) ? (v as ScopeViewMode) : "tree";
}

function defaultPrefs(): DashboardPrefs {
  return {
    lang: "auto",
    theme: "auto",
    scopeView: "tree",
    autoAddNew: true,
    hideKilled: false,
    scopeHiddenCols: [...DEFAULT_HIDDEN_SCOPE_COLS],
  };
}

export function createTelemetryContext(
  { antigravityDir, dataDir }: TelemetryContextOptions = {}
): TelemetryContext {
  const resolvedAntigravityDir =
    antigravityDir ||
    process.env.ANTIGRAVITY_DIR ||
    path.join(os.homedir(), ".gemini", "antigravity");
  const resolvedDataDir =
    dataDir || process.env.ANTIGRAVITY_PLUGIN_DATA || os.tmpdir();
  const prefsPath = path.join(resolvedDataDir, "prefs.json");

  function normalizeHiddenCols(raw: unknown): ScopeColKey[] {
    if (!Array.isArray(raw)) return [...DEFAULT_HIDDEN_SCOPE_COLS];
    const out: ScopeColKey[] = [];
    const seen = new Set<string>();
    for (const k of raw) {
      if (typeof k === "string" && VALID_SCOPE_COLS.has(k) && !seen.has(k)) {
        seen.add(k);
        out.push(k as ScopeColKey);
      }
    }
    return out;
  }

  function readPrefs(): DashboardPrefs {
    try {
      if (!fs.existsSync(prefsPath)) return defaultPrefs();
      const parsed = JSON.parse(fs.readFileSync(prefsPath, "utf8")) as Partial<
        Record<keyof DashboardPrefs, unknown>
      > | null;
      return {
        lang: asLangPref(parsed?.lang),
        theme: asThemePref(parsed?.theme),
        scopeView: asScopeViewMode(parsed?.scopeView),
        autoAddNew: typeof parsed?.autoAddNew === "boolean" ? parsed.autoAddNew : true,
        hideKilled: typeof parsed?.hideKilled === "boolean" ? parsed.hideKilled : false,
        scopeHiddenCols: normalizeHiddenCols(parsed?.scopeHiddenCols),
      };
    } catch {
      return defaultPrefs();
    }
  }

  function writePrefs(patch?: PrefsPatch | null): DashboardPrefs {
    const next: DashboardPrefs = { ...readPrefs() };
    if (patch && patch.lang && VALID_LANGS.has(patch.lang)) {
      next.lang = patch.lang;
    }
    if (patch && patch.theme && VALID_THEMES.has(patch.theme)) {
      next.theme = patch.theme;
    }
    if (patch && patch.scopeView && VALID_SCOPE_VIEWS.has(patch.scopeView)) {
      next.scopeView = patch.scopeView;
    }
    if (patch && typeof patch.autoAddNew === "boolean") {
      next.autoAddNew = patch.autoAddNew;
    }
    if (patch && typeof patch.hideKilled === "boolean") {
      next.hideKilled = patch.hideKilled;
    }
    if (patch && Array.isArray(patch.scopeHiddenCols)) {
      next.scopeHiddenCols = normalizeHiddenCols(patch.scopeHiddenCols);
    }
    try {
      fs.mkdirSync(path.dirname(prefsPath), { recursive: true });
      fs.writeFileSync(prefsPath, JSON.stringify(next, null, 2), "utf8");
    } catch {
      // ignore preference write failure
    }
    return next;
  }

  function sleepSync(ms: number): void {
    const sab = new SharedArrayBuffer(4);
    const ia = new Int32Array(sab);
    Atomics.wait(ia, 0, 0, ms);
  }

  function withReadOnlyDb<T>(dbPath: string, fn: (db: DatabaseSync) => T): T {
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      let db: DatabaseSync | null = null;
      try {
        db = new DatabaseSync(dbPath, { readOnly: true });
        return fn(db);
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          attempt < 3 &&
          (msg.includes("SQLITE_BUSY") ||
            msg.includes("database is locked") ||
            msg.includes("busy"))
        ) {
          sleepSync(60);
          continue;
        }
        throw err;
      } finally {
        if (db) {
          try {
            db.close();
          } catch {
            // ignore close errors
          }
        }
      }
    }
    throw lastErr;
  }

  function safeStat(filePath: string): fs.Stats | null {
    try {
      return fs.statSync(filePath);
    } catch {
      return null;
    }
  }

  function statSig(st: fs.Stats | null): string {
    if (!st) return "0:0";
    return `${st.mtimeMs}:${st.size}`;
  }

  function decodeProto(buf: Buffer): ProtoField[] {
    const out: ProtoField[] = [];
    let i = 0;
    while (i < buf.length) {
      let tag = 0;
      let shift = 0;
      while (i < buf.length) {
        const b = buf[i++] ?? 0;
        tag |= (b & 0x7f) << shift;
        if (!(b & 0x80)) break;
        shift += 7;
      }
      const field = tag >>> 3;
      const wire = tag & 7;
      if (wire === 0) {
        let val = 0n;
        let s = 0n;
        while (i < buf.length) {
          const b = buf[i++] ?? 0;
          val |= BigInt(b & 0x7f) << s;
          if (!(b & 0x80)) break;
          s += 7n;
        }
        out.push({ f: field, w: 0, v: Number(val) });
      } else if (wire === 2) {
        let len = 0;
        let s = 0;
        while (i < buf.length) {
          const b = buf[i++] ?? 0;
          len |= (b & 0x7f) << s;
          if (!(b & 0x80)) break;
          s += 7;
        }
        if (i + len > buf.length) break;
        const sub = buf.subarray(i, i + len);
        i += len;
        out.push({ f: field, w: 2, buf: sub });
      } else if (wire === 1) {
        i += 8;
        out.push({ f: field, w: 1 });
      } else if (wire === 5) {
        i += 4;
        out.push({ f: field, w: 5 });
      } else {
        break;
      }
    }
    return out;
  }

  function parseTimestamp(buf: Buffer | undefined): number | null {
    if (!buf || buf.length === 0) return null;
    let sec = 0;
    let nanos = 0;
    for (const field of decodeProto(buf)) {
      if (field.f === 1 && field.w === 0) sec = field.v;
      if (field.f === 2 && field.w === 0) nanos = field.v;
    }
    if (!sec) return null;
    return sec + nanos / 1e9;
  }

  function parseStepMetadata(buf: Buffer | undefined): StepMetadata {
    if (!buf || buf.length === 0) {
      return {
        created: null,
        firstToken: null,
        completed: null,
        usage: null,
        modelEnum: null,
      };
    }
    let created: number | null = null;
    let firstToken: number | null = null;
    let completed: number | null = null;
    let usage: UsageProto | null = null;
    let modelEnum: number | null = null;

    for (const x of decodeProto(buf)) {
      if (x.f === 1 && x.w === 2) created = parseTimestamp(x.buf);
      else if (x.f === 6 && x.w === 2) firstToken = parseTimestamp(x.buf);
      else if (x.f === 7 && x.w === 2) completed = parseTimestamp(x.buf);
      else if (x.f === 11 && x.w === 0) modelEnum = x.v;
      else if (x.f === 9 && x.w === 2) {
        usage = {
          modelEnum: 0,
          input: 0,
          output: 0,
          cacheRead: 0,
          thinking: 0,
          nonThinking: 0,
        };
        for (const u of decodeProto(x.buf)) {
          if (u.f === 1 && u.w === 0) usage.modelEnum = u.v;
          else if (u.f === 2 && u.w === 0) usage.input = u.v;
          else if (u.f === 3 && u.w === 0) usage.output = u.v;
          else if (u.f === 5 && u.w === 0) usage.cacheRead = u.v;
          else if (u.f === 9 && u.w === 0) usage.thinking = u.v;
          else if (u.f === 10 && u.w === 0) usage.nonThinking = u.v;
        }
      }
    }
    return { created, firstToken, completed, usage, modelEnum };
  }

  function readTranscriptInfo(
    tpath: string,
    isRoot: boolean
  ): { stepMap: Map<number, TranscriptEntry>; events: TranscriptEvent[] } {
    const stepMap = new Map<number, TranscriptEntry>();
    const events: TranscriptEvent[] = [];
    if (!fs.existsSync(tpath)) return { stepMap, events };

    const raw = fs.readFileSync(tpath, "utf8");
    const lines = raw.split("\n");
    let prevModel: string | null = null;

    for (const line of lines) {
      if (!line) continue;
      if (!isRoot && !line.includes('"model"') && !line.includes('"PLANNER_RESPONSE"')) {
        continue;
      }
      let obj: TranscriptEntry;
      try {
        obj = JSON.parse(line) as TranscriptEntry;
      } catch {
        continue;
      }
      if (obj.step_index != null && (obj.model || obj.type === "PLANNER_RESPONSE")) {
        stepMap.set(obj.step_index, obj);
      }
      if (isRoot) {
        if (obj.model && obj.model !== prevModel) {
          events.push({
            step: obj.step_index ?? 0,
            time: obj.created_at,
            kind: "model_switch",
            model: obj.model,
            label: prevModel ? `${prevModel} -> ${obj.model}` : `Start: ${obj.model}`,
          });
          prevModel = obj.model;
        }
        if (obj.type === "USER_INPUT" && (obj.step_index ?? 0) > 0) {
          const clean = String(obj.content || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 140);
          if (clean) {
            events.push({
              step: obj.step_index ?? 0,
              time: obj.created_at,
              kind: "user_input",
              label: clean,
            });
          }
        }
      }
    }
    return { stepMap, events };
  }

  function loadConversationData(
    convId: string,
    isRoot: boolean,
    modelEnumMap: Map<number, string> = discoveredModelEnumMap
  ): CachedConversationData {
    const dbPath = path.join(resolvedAntigravityDir, "conversations", `${convId}.db`);
    const walPath = `${dbPath}-wal`;
    const tpath = path.join(
      resolvedAntigravityDir,
      "brain",
      convId,
      ".system_generated",
      "logs",
      "transcript.jsonl"
    );

    const dbStat = safeStat(dbPath);
    const walStat = safeStat(walPath);
    const trStat = safeStat(tpath);
    const dbBytes = (dbStat?.size || 0) + (walStat?.size || 0);
    const sig = `${isRoot ? 1 : 0}|${statSig(dbStat)}|${statSig(walStat)}|${statSig(trStat)}`;

    const nowSec = Date.now() / 1000;
    const cached = convCallCache.get(convId);
    if (cached && cached.sig === sig && !cached.hasInFlight) {
      return cached;
    }

    const { stepMap, events } = readTranscriptInfo(tpath, isRoot);
    let steps: StepRow[] = [];
    if (dbStat) {
      steps = withReadOnlyDb(dbPath, (db) =>
        db
          .prepare(
            "SELECT idx, step_type, status, metadata FROM steps WHERE step_type IN (15, 23) ORDER BY idx"
          )
          .all() as unknown as StepRow[]
      );
    }

    const calls: DetailedCallRecord[] = [];
    const checkpoints: CheckpointInfo[] = [];
    let hasInFlight = false;
    let totalTokens = 0;
    let stepRows = 0;
    let firstCreatedTs: number | null = null;
    let firstCallInputTokens = 0;

    for (const s of steps) {
      if (!s.metadata) continue;
      const meta = parseStepMetadata(Buffer.from(s.metadata));
      if (s.step_type === 23) {
        if (s.status === 3) {
          const summaryTokens = meta.usage
            ? meta.usage.nonThinking || Math.max(0, meta.usage.output - meta.usage.thinking)
            : 0;
          checkpoints.push({
            step: s.idx,
            ts: meta.completed ?? meta.created,
            summaryTokens,
          });
        }
        continue;
      }
      stepRows++;
      const tr = stepMap.get(s.idx);
      const enumId = meta.usage?.modelEnum || meta.modelEnum || null;
      if (enumId && tr?.model) {
        modelEnumMap.set(enumId, tr.model);
      }
      const modelName =
        tr?.model ||
        (enumId ? modelEnumMap.get(enumId) || `model_${enumId}` : "unknown");
      const inFlight = s.status === 8;
      if (inFlight) hasInFlight = true;

      if (!meta.usage && !tr && !inFlight) continue;

      const input = meta.usage ? meta.usage.input : tr?.input_tokens || 0;
      const cacheRead = meta.usage
        ? meta.usage.cacheRead
        : tr?.cache_read_tokens || 0;
      const output = meta.usage ? meta.usage.output : tr?.output_tokens || 0;
      const thinking = meta.usage ? meta.usage.thinking : 0;
      const nonThinking = meta.usage ? meta.usage.nonThinking : 0;
      if (!inFlight && firstCallInputTokens === 0 && input + cacheRead > 0) {
        firstCallInputTokens = input + cacheRead;
      }

      const created = meta.created;
      if (created && (!firstCreatedTs || created < firstCreatedTs)) {
        firstCreatedTs = created;
      }
      const firstToken = meta.firstToken;
      const completed = meta.completed;
      const dur =
        !inFlight && created && completed && completed >= created
          ? completed - created
          : null;
      const ttft =
        created && firstToken && firstToken >= created
          ? firstToken - created
          : null;
      const streamDur =
        !inFlight && firstToken && completed && completed >= firstToken
          ? completed - firstToken
          : null;
      const elapsedSec =
        inFlight && created ? Math.max(0, nowSec - created) : null;
      const tokSum = input + cacheRead + output;
      if (!inFlight) totalTokens += tokSum;

      calls.push({
        conversationId: convId,
        step: s.idx,
        statusCode: s.status,
        inFlight,
        model: modelName,
        modelEnum: enumId,
        created,
        firstToken,
        completed,
        dur,
        ttft,
        streamDur,
        elapsedSec,
        input,
        cacheRead,
        output,
        thinking,
        nonThinking,
        totalTokens: tokSum,
        outPerSec: dur && dur > 0 ? output / dur : null,
      });
    }

    if (!firstCreatedTs && dbStat?.birthtimeMs) {
      firstCreatedTs = dbStat.birthtimeMs / 1000;
    }

    const entry: CachedConversationData = {
      sig,
      hasInFlight,
      calls,
      events,
      dbBytes,
      totalTokens,
      stepRows,
      firstCreatedTs,
      firstCallInputTokens,
      checkpoints,
    };
    convCallCache.set(convId, entry);
    return entry;
  }

  function readSummaryGraph(): { allRows: SummaryRow[]; parentEdges: ParentEdgeRow[] } {
    const summaryDbPath = path.join(resolvedAntigravityDir, "conversation_summaries.db");
    if (!fs.existsSync(summaryDbPath)) {
      return { allRows: [], parentEdges: [] };
    }
    return withReadOnlyDb(summaryDbPath, (db) => {
      const allRows = db
        .prepare(
          `SELECT conversation_id, title, agent_name, parent_conversation_id,
                  nesting_depth, status, step_count, last_modified_time,
                  not_fully_idle, killed, raw_summary
           FROM conversation_summaries`
        )
        .all() as unknown as SummaryRow[];
      const parentEdges = db
        .prepare("SELECT conversation_id, parent_id FROM conversation_parents")
        .all() as unknown as ParentEdgeRow[];
      return { allRows, parentEdges };
    });
  }

  function buildGraphIndexes(
    allRows: SummaryRow[],
    parentEdges: ParentEdgeRow[]
  ): {
    byId: Map<string, SummaryRow>;
    childrenOf: Map<string, Set<string>>;
    parentOf: Map<string, string>;
  } {
    const byId = new Map<string, SummaryRow>(allRows.map((r) => [r.conversation_id, r]));
    const childrenOf = new Map<string, Set<string>>();
    const parentOf = new Map<string, string>();

    for (const e of parentEdges) {
      if (e.conversation_id && e.parent_id) {
        parentOf.set(e.conversation_id, e.parent_id);
        let kids = childrenOf.get(e.parent_id);
        if (!kids) {
          kids = new Set();
          childrenOf.set(e.parent_id, kids);
        }
        kids.add(e.conversation_id);
      }
    }
    for (const r of allRows) {
      if (r.parent_conversation_id) {
        parentOf.set(r.conversation_id, r.parent_conversation_id);
        let kids = childrenOf.get(r.parent_conversation_id);
        if (!kids) {
          kids = new Set();
          childrenOf.set(r.parent_conversation_id, kids);
        }
        kids.add(r.conversation_id);
      }
    }
    return { byId, childrenOf, parentOf };
  }

  function traverseFamily(
    rootId: string,
    byId: Map<string, SummaryRow>,
    childrenOf: Map<string, Set<string>>
  ): FamilyMember[] {
    const family: FamilyMember[] = [];
    const seen = new Set<string>([rootId]);
    const queue: Array<{ id: string; depth: number; parentId: string | null }> = [
      { id: rootId, depth: 0, parentId: null },
    ];

    while (queue.length > 0) {
      const cur = queue.shift();
      if (!cur) break;
      family.push({
        id: cur.id,
        depth: cur.depth,
        parentId: cur.parentId,
        row: byId.get(cur.id) || {},
      });
      const kids = childrenOf.get(cur.id);
      if (kids) {
        for (const kidId of kids) {
          if (!seen.has(kidId)) {
            seen.add(kidId);
            queue.push({ id: kidId, depth: cur.depth + 1, parentId: cur.id });
          }
        }
      }
    }
    return family;
  }

  function resolveRootSessionId(convId: string): string {
    if (!convId || !ID_RE.test(convId)) return "";
    const { allRows, parentEdges } = readSummaryGraph();
    const { parentOf } = buildGraphIndexes(allRows, parentEdges);

    let cur = convId;
    const seen = new Set<string>([cur]);
    while (parentOf.has(cur)) {
      const next = parentOf.get(cur);
      if (!next || seen.has(next)) break;
      seen.add(next);
      cur = next;
    }
    return cur;
  }

  function parseSqliteTimeSec(str: string | null | undefined): number | null {
    if (!str) return null;
    const ms = Date.parse(String(str).replace(" ", "T"));
    return Number.isFinite(ms) ? ms / 1000 : null;
  }

  function resolveTimeWindow(
    options: TimeWindowOptions = {},
    nowSec: number = Date.now() / 1000
  ): AppliedRange | null {
    if (!options || typeof options !== "object") return null;
    const windowSec = Number(options.windowSec);
    if (Number.isFinite(windowSec) && windowSec > 0) {
      return { startTs: nowSec - windowSec, endTs: nowSec, windowSec, isLive: true };
    }
    const hasStart =
      options.startTs !== undefined && options.startTs !== null && options.startTs !== "";
    const hasEnd =
      options.endTs !== undefined && options.endTs !== null && options.endTs !== "";
    const startTs = hasStart ? Number(options.startTs) : NaN;
    const endTs = hasEnd ? Number(options.endTs) : NaN;
    if (Number.isFinite(startTs) && Number.isFinite(endTs) && endTs > startTs) {
      return { startTs, endTs, windowSec: null, isLive: false };
    }
    if (Number.isFinite(startTs) && !hasEnd) {
      return { startTs, endTs: nowSec, windowSec: null, isLive: true };
    }
    return null;
  }

  function filterCallsByWindow<
    T extends { inFlight: boolean; created: number | null; completed: number | null },
  >(calls: T[], win: AppliedRange | null, nowSec: number): T[] {
    if (!win) return calls;
    return calls.filter((c) => {
      if (c.inFlight) {
        const start = c.created || nowSec;
        return start <= win.endTs && nowSec >= win.startTs;
      }
      const ts = c.created || c.completed;
      return ts != null && ts >= win.startTs && ts <= win.endTs;
    });
  }

  function extractSubagentRole(rawSummary: Uint8Array | Buffer | null | undefined): string {
    if (!rawSummary) return "";
    try {
      const f17 = decodeProto(Buffer.from(rawSummary)).find(
        (x): x is Extract<ProtoField, { w: 2 }> => x.f === 17 && x.w === 2
      );
      if (!f17) return "";
      const f8 = decodeProto(f17.buf).find(
        (x): x is Extract<ProtoField, { w: 2 }> => x.f === 8 && x.w === 2
      );
      if (!f8) return "";
      const f2 = decodeProto(f8.buf).find(
        (x): x is Extract<ProtoField, { w: 2 }> => x.f === 2 && x.w === 2
      );
      if (!f2) return "";
      return f2.buf.toString("utf8").trim();
    } catch {
      return "";
    }
  }

  function classifyMember(member: FamilyMember): {
    isRoot: boolean;
    name: string;
    agentType: string;
    roleType: RoleType;
  } {
    const isRoot = member.depth === 0;
    const rawName = member.row?.agent_name || "";
    const rawRole = isRoot ? "" : extractSubagentRole(member.row?.raw_summary);
    const roleLabel =
      rawRole && /^Swarm Worker \(.+\)$/.test(rawRole) && rawName ? rawName : rawRole;
    const name = isRoot ? "coordinator" : roleLabel || rawName || member.id.slice(0, 8);
    const roleType: RoleType = isRoot
      ? "coordinator"
      : SUBAGENT_NAMES.has(rawName)
        ? "subagent"
        : "swarm_worker";
    return { isRoot, name, agentType: isRoot ? "coordinator" : rawName, roleType };
  }

  function percentile(sortedArr: number[], p: number): number | null {
    if (sortedArr.length === 0) return null;
    const idx = Math.min(
      sortedArr.length - 1,
      Math.max(0, Math.floor((sortedArr.length - 1) * p))
    );
    return sortedArr[idx] ?? null;
  }

  function summarizeCalls(calls: DetailedCallRecord[], nowSec: number): CallStatsSummary {
    let callsCompleted = 0;
    let inFlightCount = 0;
    let inputTokens = 0;
    let cacheReadTokens = 0;
    let outputTokens = 0;
    let thinkingTokens = 0;
    let nonThinkingOutputTokens = 0;
    let sumLlmSec = 0;
    let durCount = 0;
    let ttftSum = 0;
    let ttftCount = 0;
    let streamDurSum = 0;
    let streamOutSum = 0;
    let minTs = Infinity;
    let maxTs = -Infinity;
    let lastCtxTs = -Infinity;
    let lastContextTokens = 0;
    let maxContextTokens = 0;
    const durations: number[] = [];
    const ttfts: number[] = [];

    for (const c of calls) {
      if (c.created && c.created < minTs) minTs = c.created;
      const endTs = c.completed || (c.inFlight ? nowSec : c.created);
      if (endTs && endTs > maxTs) maxTs = endTs;

      if (c.inFlight) {
        inFlightCount++;
        continue;
      }

      callsCompleted++;
      const ctxSize = (c.input || 0) + (c.cacheRead || 0);
      if (ctxSize > maxContextTokens) maxContextTokens = ctxSize;
      if (endTs && endTs >= lastCtxTs) {
        lastCtxTs = endTs;
        lastContextTokens = ctxSize;
      }
      inputTokens += c.input;
      cacheReadTokens += c.cacheRead;
      outputTokens += c.output;
      thinkingTokens += c.thinking;
      nonThinkingOutputTokens += c.nonThinking;

      if (c.dur != null && c.dur >= 0) {
        sumLlmSec += c.dur;
        durCount++;
        durations.push(c.dur);
      }
      if (c.ttft != null && c.ttft >= 0) {
        ttftSum += c.ttft;
        ttftCount++;
        ttfts.push(c.ttft);
      }
      if (c.streamDur != null && c.streamDur > 0) {
        streamDurSum += c.streamDur;
        streamOutSum += c.output;
      }
    }

    durations.sort((a, b) => a - b);
    ttfts.sort((a, b) => a - b);

    const totalInputAll = inputTokens + cacheReadTokens;
    const totalTokens = inputTokens + cacheReadTokens + outputTokens;
    const nonCachedTokens = inputTokens + outputTokens;
    const cacheHitRate = totalInputAll > 0 ? cacheReadTokens / totalInputAll : 0;
    const wallSec =
      Number.isFinite(minTs) && Number.isFinite(maxTs) && maxTs >= minTs ? maxTs - minTs : 0;

    return {
      calls: callsCompleted,
      inFlight: inFlightCount,
      inputTokens,
      cacheReadTokens,
      outputTokens,
      thinkingTokens,
      nonThinkingOutputTokens,
      totalTokens,
      nonCachedTokens,
      cacheHitRate,
      lastContextTokens,
      maxContextTokens,
      firstTs: Number.isFinite(minTs) ? minTs : null,
      lastTs: Number.isFinite(maxTs) ? maxTs : null,
      wallSec,
      sumLlmSec,
      avgCallSec: durCount > 0 ? sumLlmSec / durCount : 0,
      medianCallSec: percentile(durations, 0.5) || 0,
      p90CallSec: percentile(durations, 0.9) || 0,
      avgTtftSec: ttftCount > 0 ? ttftSum / ttftCount : 0,
      medianTtftSec: percentile(ttfts, 0.5) || 0,
      effectiveOutTokPerSec: sumLlmSec > 0 ? outputTokens / sumLlmSec : 0,
      streamOutTokPerSec: streamDurSum > 0 ? streamOutSum / streamDurSum : 0,
      avgOutPerCall: callsCompleted > 0 ? outputTokens / callsCompleted : 0,
      callsPerWallMin: wallSec > 0 ? callsCompleted / (wallSec / 60) : 0,
      outTokPerWallMin: wallSec > 0 ? outputTokens / (wallSec / 60) : 0,
    };
  }

  function summarizeCompactModels(
    calls: DetailedCallRecord[],
    nowSec: number
  ): CompactModelBreakdown[] {
    const byM = new Map<string, DetailedCallRecord[]>();
    for (const c of calls) {
      let list = byM.get(c.model);
      if (!list) {
        list = [];
        byM.set(c.model, list);
      }
      list.push(c);
    }
    return [...byM.entries()]
      .map(([model, list]) => {
        const s = summarizeCalls(list, nowSec);
        return {
          model,
          calls: s.calls,
          inFlight: s.inFlight,
          firstTs: s.firstTs,
          effectiveOutTokPerSec: s.effectiveOutTokPerSec,
        };
      })
      .sort((a, b) => (a.firstTs || 0) - (b.firstTs || 0));
  }

  function applyPostCompactEstimate(
    stats: CallStatsSummary,
    filteredCalls: DetailedCallRecord[],
    convData: CachedConversationData,
    win: AppliedRange | null
  ): CallStatsSummary {
    if (convData.checkpoints.length === 0) return stats;
    let latestCp: CheckpointInfo | null = null;
    for (const cp of convData.checkpoints) {
      if (win && cp.ts != null && (cp.ts < win.startTs || cp.ts > win.endTs)) continue;
      if (!latestCp || cp.step > latestCp.step) latestCp = cp;
    }
    if (!latestCp) return stats;
    let lastCompletedStep = -1;
    for (const c of filteredCalls) {
      if (!c.inFlight && c.step > lastCompletedStep) lastCompletedStep = c.step;
    }
    if (latestCp.step <= lastCompletedStep) return stats;
    const estTokens = convData.firstCallInputTokens + latestCp.summaryTokens;
    if (estTokens <= 0) return stats;
    return {
      ...stats,
      lastContextTokens: estTokens,
      contextEstimated: true,
    };
  }

  function listRootSessions(options: ListSessionsOptions = {}): SessionSummary[] {
    const nowSec = Date.now() / 1000;
    const includeSubagents = options?.includeSubagents !== false;
    const onlyActiveInWindow = options?.onlyActiveInWindow === true;
    const win = resolveTimeWindow(options, nowSec);
    const { allRows, parentEdges } = readSummaryGraph();
    if (allRows.length === 0) return [];

    const { byId, childrenOf } = buildGraphIndexes(allRows, parentEdges);
    const roots = allRows
      .filter((r) => !r.parent_conversation_id)
      .sort((a, b) =>
        String(b.last_modified_time || "").localeCompare(String(a.last_modified_time || ""))
      )
      .slice(0, 100);

    const sessions: SessionSummary[] = roots.map((r) => {
      const rootId = r.conversation_id;
      const family = traverseFamily(rootId, byId, childrenOf);
      let familySteps = 0;
      let allTimeTokens = 0;
      let dbBytes = 0;
      let activeCount = 0;
      let createdTs: number | null = null;
      let updatedTs = parseSqliteTimeSec(r.last_modified_time);

      const members: MemberSummary[] = [];
      const rootCallsInWin: DetailedCallRecord[] = [];

      for (const m of family) {
        const { isRoot, name, agentType, roleType } = classifyMember(m);
        const stepCount = m.row?.step_count || 0;
        familySteps += stepCount;
        const isRunningMember =
          m.row?.status === "CASCADE_RUN_STATUS_RUNNING" && !m.row?.killed;
        if (isRunningMember) activeCount++;

        const modTs = parseSqliteTimeSec(m.row?.last_modified_time);
        if (modTs && (!updatedTs || modTs > updatedTs)) {
          updatedTs = modTs;
        }

        const convData = loadConversationData(m.id, isRoot);
        dbBytes += convData.dbBytes;
        if (convData.firstCreatedTs && (!createdTs || convData.firstCreatedTs < createdTs)) {
          createdTs = convData.firstCreatedTs;
        }

        const memberAllCalls = convData.calls.map((c) => ({
          ...c,
          elapsedSec:
            c.inFlight && c.created ? Math.max(0, nowSec - c.created) : c.elapsedSec,
        }));
        const allStats = applyPostCompactEstimate(
          summarizeCalls(memberAllCalls, nowSec),
          memberAllCalls,
          convData,
          null
        );
        const filteredCalls = filterCallsByWindow(memberAllCalls, win, nowSec);
        const winStats = applyPostCompactEstimate(
          summarizeCalls(filteredCalls, nowSec),
          filteredCalls,
          convData,
          win
        );
        const inFlight = filteredCalls.find((c) => c.inFlight) || null;
        const modelBreakdown = summarizeCompactModels(filteredCalls, nowSec);

        const includedInScope = includeSubagents || roleType !== "subagent";
        if (includedInScope) {
          allTimeTokens += convData.totalTokens;
          rootCallsInWin.push(...filteredCalls);
        }

        if (onlyActiveInWindow && win && winStats.calls === 0 && winStats.inFlight === 0) {
          continue;
        }

        members.push({
          id: m.id,
          rootSessionId: rootId,
          name,
          agentType,
          workerKey: `${rootId}:${m.id}`,
          roleType,
          depth: m.depth,
          parentId: m.parentId,
          status: m.row?.status || "UNKNOWN",
          killed: Boolean(m.row?.killed),
          notFullyIdle: Boolean(m.row?.not_fully_idle),
          stepCount: stepCount || convData.stepRows,
          lastCallTs: winStats.lastTs || null,
          inFlightCall: inFlight
            ? {
                step: inFlight.step,
                model: inFlight.model,
                created: inFlight.created,
                elapsedSec: inFlight.elapsedSec,
              }
            : null,
          ...winStats,
          allTimeTokens: allStats.totalTokens,
          allTimeCalls: allStats.calls,
          modelsUsed: modelBreakdown.map((x) => x.model),
          modelBreakdown,
        });
      }

      if (!createdTs) createdTs = updatedTs;
      const rootWinStats = summarizeCalls(rootCallsInWin, nowSec);
      const rootModelBreakdown = summarizeCompactModels(rootCallsInWin, nowSec);
      const rootInFlight = rootCallsInWin.find((c) => c.inFlight) || null;
      let maxMemberContextTokens = 0;
      let contextEstimated = false;
      for (const mem of members) {
        if (includeSubagents || mem.roleType !== "subagent") {
          if ((mem.lastContextTokens || 0) > maxMemberContextTokens) {
            maxMemberContextTokens = mem.lastContextTokens || 0;
            contextEstimated = Boolean(mem.contextEstimated);
          }
        }
      }
      const contextTokens = maxMemberContextTokens || rootWinStats.lastContextTokens || 0;

      return {
        id: rootId,
        title: r.title || "",
        status: r.status || "UNKNOWN",
        killed: Boolean(r.killed),
        stepCount: r.step_count || 0,
        childCount: Math.max(0, family.length - 1),
        memberCount: family.length,
        activeCount,
        familySteps,
        familyTokens: rootWinStats.totalTokens,
        allTimeTokens,
        contextTokens,
        contextEstimated,
        dbBytes,
        createdTs,
        createdTime: createdTs ? new Date(createdTs * 1000).toISOString() : null,
        updatedTs,
        lastModifiedTime: r.last_modified_time || null,
        lastCallTs: rootWinStats.lastTs || null,
        inFlightCall: rootInFlight
          ? {
              step: rootInFlight.step,
              model: rootInFlight.model,
              created: rootInFlight.created,
              elapsedSec: rootInFlight.elapsedSec,
            }
          : null,
        ...rootWinStats,
        modelsUsed: rootModelBreakdown.map((x) => x.model),
        modelBreakdown: rootModelBreakdown,
        members,
      };
    });

    if (onlyActiveInWindow && win) {
      return sessions.filter((s) => (s.calls || 0) > 0 || (s.inFlight || 0) > 0);
    }
    return sessions;
  }

  function collectMultiSessionMetrics(
    rootIds: string[],
    options: boolean | CollectMetricsOptions = true
  ): MultiSessionMetrics {
    const opts: CollectMetricsOptions =
      typeof options === "boolean"
        ? { includeSubagents: options }
        : options && typeof options === "object"
          ? options
          : {};
    const includeSubagents = opts.includeSubagents !== false;
    const excludeSet = new Set(
      Array.isArray(opts.excludeMemberIds)
        ? opts.excludeMemberIds.map((x) => String(x || "").trim()).filter(Boolean)
        : []
    );

    const nowSec = Date.now() / 1000;
    const win = resolveTimeWindow(opts, nowSec);
    const { allRows, parentEdges } = readSummaryGraph();
    const { byId, childrenOf } = buildGraphIndexes(allRows, parentEdges);
    const modelEnumMap = discoveredModelEnumMap;

    const rawMembers: MemberWithCalls[] = [];
    const unfilteredCalls: DetailedCallRecord[] = [];
    const allCalls: DetailedCallRecord[] = [];
    const seenConvIds = new Set<string>();
    const selectedSessions: SelectedSessionMeta[] = [];
    const firstWorkerSpawnByRoot = new Map<string, number>();
    let rootEvents: TranscriptEvent[] = [];

    for (const rootId of rootIds) {
      const family: FamilyMember[] =
        allRows.length > 0
          ? traverseFamily(rootId, byId, childrenOf)
          : [{ id: rootId, depth: 0, parentId: null, row: {} }];

      const rootRow: Partial<SummaryRow> = byId.get(rootId) || {};
      const sessionTitle = rootRow.title || rootId.slice(0, 8);
      let sessionTokens = 0;
      let sessionMembers = 0;

      for (const member of family) {
        if (seenConvIds.has(member.id)) continue;
        seenConvIds.add(member.id);
        sessionMembers++;

        const id = member.id;
        const { isRoot, name, agentType, roleType } = classifyMember(member);
        const workerKey = `${rootId}:${id}`;

        const convData = loadConversationData(id, isRoot, modelEnumMap);
        if (rootIds.length === 1 && isRoot) {
          rootEvents = convData.events;
        }

        const rawMemberCalls: DetailedCallRecord[] = convData.calls.map((c) => {
          const elapsedSec =
            c.inFlight && c.created ? Math.max(0, nowSec - c.created) : c.elapsedSec;
          return {
            ...c,
            elapsedSec,
            rootSessionId: rootId,
            sessionTitle,
            worker: name,
            workerKey,
            roleType,
          };
        });

        const winMemberCalls = filterCallsByWindow(rawMemberCalls, win, nowSec);
        const isIncluded = (includeSubagents || roleType !== "subagent") && !excludeSet.has(id);

        if (isIncluded) {
          unfilteredCalls.push(...rawMemberCalls);
          allCalls.push(...winMemberCalls);
          for (const c of winMemberCalls) {
            if (!c.inFlight) sessionTokens += c.totalTokens;
          }
          if (roleType === "swarm_worker") {
            for (const c of winMemberCalls) {
              if (c.created) {
                const prev = firstWorkerSpawnByRoot.get(rootId);
                if (!prev || c.created < prev) {
                  firstWorkerSpawnByRoot.set(rootId, c.created);
                }
              }
            }
          }
        }

        rawMembers.push({
          id,
          rootSessionId: rootId,
          sessionTitle,
          name,
          agentType,
          workerKey,
          roleType,
          depth: member.depth,
          parentId: member.parentId,
          status: member.row?.status || "UNKNOWN",
          killed: Boolean(member.row?.killed),
          notFullyIdle: Boolean(member.row?.not_fully_idle),
          stepCount: member.row?.step_count || convData.stepRows,
          lastModifiedTime: member.row?.last_modified_time || null,
          excluded: excludeSet.has(id),
          calls: winMemberCalls,
        });
      }

      selectedSessions.push({
        id: rootId,
        title: sessionTitle,
        status: rootRow.status || "UNKNOWN",
        memberCount: sessionMembers,
        totalTokens: sessionTokens,
      });
    }

    const filteredMembers = rawMembers.filter(
      (m) => (includeSubagents || m.roleType !== "subagent") && !m.excluded
    );

    const fullCompletedTimes: number[] = [];
    for (const c of unfilteredCalls) {
      if (c.inFlight) continue;
      const ts = c.created || c.completed;
      if (ts != null) fullCompletedTimes.push(ts);
    }
    fullCompletedTimes.sort((a, b) => a - b);
    let fullBounds: FullBounds | null = null;
    if (fullCompletedTimes.length > 0) {
      let minTs = fullCompletedTimes[0] ?? 0;
      let maxTs = fullCompletedTimes[fullCompletedTimes.length - 1] ?? minTs;
      if (maxTs <= minTs) {
        minTs -= 30;
        maxTs += 30;
      }
      fullBounds = { minTs, maxTs };
    }
    const fullCallCount = fullCompletedTimes.length;

    const summaryAll = summarizeCalls(allCalls, nowSec);
    const swarmCalls = allCalls.filter((c) => c.roleType !== "subagent");
    const summarySwarmOnly = summarizeCalls(swarmCalls, nowSec);

    const burnRefSec = win ? Math.min(nowSec, win.endTs) : nowSec;
    const windowSec = 180;
    const cutoff = burnRefSec - windowSec;
    let recentTotalTokens = 0;
    let recentNonCachedTokens = 0;
    let recentOutputTokens = 0;
    let recentCalls = 0;
    for (const c of allCalls) {
      if (!c.inFlight && c.completed && c.completed >= cutoff && c.completed <= burnRefSec) {
        recentTotalTokens += c.totalTokens;
        recentNonCachedTokens += c.input + c.output;
        recentOutputTokens += c.output;
        recentCalls++;
      }
    }

    const activeWorkers = filteredMembers.filter(
      (m) => m.status === "CASCADE_RUN_STATUS_RUNNING" && !m.killed
    ).length;
    const inFlightCalls = allCalls
      .filter((c) => c.inFlight)
      .sort((a, b) => (b.elapsedSec || 0) - (a.elapsedSec || 0));

    const modelGroups = new Map<string, DetailedCallRecord[]>();
    for (const c of allCalls) {
      let list = modelGroups.get(c.model);
      if (!list) {
        list = [];
        modelGroups.set(c.model, list);
      }
      list.push(c);
    }
    const byModel: ModelMetricsRow[] = [...modelGroups.entries()]
      .map(([model, list]) => ({
        model,
        ...summarizeCalls(list, nowSec),
      }))
      .sort((a, b) => (a.firstTs || 0) - (b.firstTs || 0));

    let opusBreakdown: OpusBreakdown | null = null;
    if (rootIds.length === 1) {
      const opusCalls = allCalls.filter((c) => c.model.includes("opus"));
      if (opusCalls.length > 0) {
        const splitTs = firstWorkerSpawnByRoot.get(rootIds[0] ?? "") ?? null;
        const preSwarm = splitTs
          ? opusCalls.filter((c) => (c.created || 0) < splitTs)
          : opusCalls;
        const swarmBurst = splitTs
          ? opusCalls.filter((c) => (c.created || 0) >= splitTs)
          : [];
        opusBreakdown = {
          splitTs,
          preSwarm: summarizeCalls(preSwarm, nowSec),
          swarmBurst: summarizeCalls(swarmBurst, nowSec),
        };
      }
    }

    const sortedCalls = [...allCalls].sort((a, b) => {
      if (a.inFlight !== b.inFlight) return a.inFlight ? -1 : 1;
      const ta = a.completed || a.created || 0;
      const tb = b.completed || b.created || 0;
      return tb - ta;
    });

    const isMulti = rootIds.length > 1;
    const callSeries: CallSeriesPoint[] = allCalls
      .filter(
        (c): c is DetailedCallRecord & { created: number; dur: number } =>
          !c.inFlight && c.created != null && c.dur != null
      )
      .sort((a, b) => a.created - b.created)
      .map((c) => {
        const pt: CallSeriesPoint = {
          ts: Math.round(c.created),
          dur: Number(c.dur.toFixed(2)),
          out: c.output,
          input: c.input,
          cacheRead: c.cacheRead,
          outPerSec: c.outPerSec != null ? Number(c.outPerSec.toFixed(1)) : 0,
          model: c.model,
          worker: c.worker || "",
          step: c.step,
        };
        if (c.ttft != null) pt.ttft = Number(c.ttft.toFixed(2));
        if (isMulti && c.sessionTitle) pt.sessionTitle = c.sessionTitle.slice(0, 32);
        return pt;
      });

    // Build exact server-side timeline buckets (always tiny, exact across unlimited calls)
    const callSeriesTotal = callSeries.length;
    const tViewStart = win ? win.startTs : callSeriesTotal > 0 ? (callSeries[0]?.ts ?? 0) : 0;
    const tViewEnd = win
      ? win.endTs
      : callSeriesTotal > 0
        ? (callSeries[callSeriesTotal - 1]?.ts ?? 0)
        : 0;
    const tSpan = Math.max(1, tViewEnd - tViewStart);
    const chooseBucketSec = (spanSec: number): number => {
      if (spanSec <= 600) return 15;
      if (spanSec <= 1800) return 30;
      if (spanSec <= 7200) return 60;
      if (spanSec <= 28800) return 300;
      if (spanSec <= 86400) return 900;
      if (spanSec <= 259200) return 3600;
      if (spanSec <= 604800) return 21600;
      return 86400;
    };
    const timelineBucketSec = chooseBucketSec(tSpan);
    const tbMap = new Map<number, Record<string, [number, number, number]>>();
    for (const p of callSeries) {
      const bTs = Math.floor(p.ts / timelineBucketSec) * timelineBucketSec;
      let slot = tbMap.get(bTs);
      if (!slot) {
        slot = {};
        tbMap.set(bTs, slot);
      }
      let arr = slot[p.model];
      if (!arr) {
        arr = [0, 0, 0];
        slot[p.model] = arr;
      }
      arr[0] += p.input + p.cacheRead + p.out;
      arr[1] += p.input + p.out;
      arr[2] += p.out;
    }
    const timelineBuckets: TimelineBucket[] = [...tbMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([ts, byModel]) => ({ ts, byModel }));

    // Peak-preserving cap for callSeries so get_session_metrics always stays << 1 MiB
    const MAX_CALL_SERIES = 1500;
    let boundedCallSeries = callSeries;
    let callSeriesSampled = false;
    if (callSeries.length > MAX_CALL_SERIES) {
      callSeriesSampled = true;
      boundedCallSeries = [];
      const stride = callSeries.length / MAX_CALL_SERIES;
      for (let i = 0; i < MAX_CALL_SERIES; i++) {
        const sIdx = Math.floor(i * stride);
        const eIdx = Math.min(callSeries.length, Math.floor((i + 1) * stride));
        let best = callSeries[sIdx]!;
        for (let j = sIdx + 1; j < eIdx; j++) {
          const candidate = callSeries[j]!;
          if (candidate.dur > best.dur) best = candidate;
        }
        boundedCallSeries.push(best);
      }
    }

    const singleMeta = selectedSessions[0];
    const anyRunning =
      activeWorkers > 0 ||
      selectedSessions.some((s) => s.status === "CASCADE_RUN_STATUS_RUNNING");

    return {
      generatedAt: new Date().toISOString(),
      nowSec,
      sessionId: rootIds[0] || "",
      sessionIds: rootIds,
      isMulti,
      selectedSessions,
      title: isMulti ? "" : singleMeta?.title || rootIds[0] || "",
      status: isMulti
        ? anyRunning
          ? "CASCADE_RUN_STATUS_RUNNING"
          : "CASCADE_RUN_STATUS_IDLE"
        : singleMeta?.status || "UNKNOWN",
      includeSubagents,
      memberCounts: {
        total: filteredMembers.length,
        allFamily: rawMembers.length,
        swarmWorkers: rawMembers.filter((m) => m.roleType === "swarm_worker").length,
        subagents: rawMembers.filter((m) => m.roleType === "subagent").length,
        activeWorkers,
      },
      summary: {
        ...summaryAll,
        swarmOnly: summarySwarmOnly,
        recentBurn3m: {
          windowSec,
          calls: recentCalls,
          totalTokensPerMin: (recentTotalTokens / windowSec) * 60,
          nonCachedTokensPerMin: (recentNonCachedTokens / windowSec) * 60,
          outputTokensPerMin: (recentOutputTokens / windowSec) * 60,
        },
      },
      byModel,
      opusBreakdown,
      inFlightCalls,
      callSeries: boundedCallSeries,
      callSeriesTotal,
      callSeriesSampled,
      timelineBucketSec,
      timelineBuckets,
      recentCalls: sortedCalls.slice(0, 15),
      events: rootEvents,
      fullBounds,
      fullCallCount,
      appliedRange: win,
    };
  }

  function getMemberCalls(
    options: GetMemberCallsOptions = {}
  ): MemberCallsResult | MemberCallsError {
    const conversationId = String(options?.conversationId || "").trim();
    if (!conversationId || !ID_RE.test(conversationId)) {
      return { error: "Invalid conversationId format" };
    }
    const rootSessionId = String(options?.rootSessionId || "").trim();
    const isRoot = rootSessionId ? conversationId === rootSessionId : false;
    const nowSec = Date.now() / 1000;
    const win = resolveTimeWindow(options, nowSec);
    const rawLimit = Number(options?.limit);
    const limit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(250, Math.floor(rawLimit)))
      : 30;

    const convData = loadConversationData(conversationId, isRoot);
    const mapped: MemberCallRow[] = convData.calls.map((c) => ({
      step: c.step,
      model: c.model,
      inFlight: c.inFlight,
      created: c.created,
      completed: c.completed,
      elapsedSec: c.inFlight && c.created ? Math.max(0, nowSec - c.created) : c.elapsedSec,
      dur: c.dur != null ? Number(c.dur.toFixed(2)) : null,
      ttft: c.ttft != null ? Number(c.ttft.toFixed(2)) : null,
      input: c.input,
      cacheRead: c.cacheRead,
      output: c.output,
      thinking: c.thinking,
      totalTokens: c.totalTokens,
      outPerSec: c.outPerSec != null ? Number(c.outPerSec.toFixed(1)) : null,
    }));

    const filtered = filterCallsByWindow(mapped, win, nowSec);
    filtered.sort((a, b) => {
      if (a.inFlight !== b.inFlight) return a.inFlight ? -1 : 1;
      const ta = a.completed || a.created || 0;
      const tb = b.completed || b.created || 0;
      return tb - ta;
    });

    return {
      conversationId,
      totalInWindow: filtered.length,
      calls: filtered.slice(0, limit),
    };
  }

  function resolveRequestedSessionIds(
    args: ResolveSessionArgs = {}
  ): { ids: string[]; error?: undefined } | { error: string; ids?: undefined } {
    if (args.all === true || args.ids === "all") {
      const all = listRootSessions().map((s) => s.id);
      if (all.length === 0) return { error: "No sessions available" };
      return { ids: all };
    }

    const rawList: unknown[] | null = Array.isArray(args.sessionIds)
      ? args.sessionIds
      : Array.isArray(args.ids)
        ? args.ids
        : typeof args.ids === "string" && args.ids.trim()
          ? args.ids.split(",")
          : null;

    if (rawList) {
      const unique: string[] = [];
      const seen = new Set<string>();
      for (const item of rawList) {
        const p = String(item || "").trim();
        if (!p) continue;
        if (!ID_RE.test(p)) return { error: `Invalid session ID format: ${p}` };
        const root = resolveRootSessionId(p) || p;
        if (!seen.has(root)) {
          seen.add(root);
          unique.push(root);
        }
      }
      if (unique.length === 0) return { error: "No session IDs provided" };
      return { ids: unique };
    }

    const singleRaw = args.sessionId || args.id || "";
    const single = typeof singleRaw === "string" ? singleRaw : "";
    if (single) {
      if (!ID_RE.test(single)) return { error: "Invalid session ID format" };
      return { ids: [resolveRootSessionId(single) || single] };
    }

    const sessions = listRootSessions();
    if (sessions[0]?.id) return { ids: [sessions[0].id] };
    return { error: "No sessions available" };
  }

  function formatTextSummary(metrics: MultiSessionMetrics): string {
    const s = metrics.summary;
    const header = metrics.isMulti
      ? `Token Usage Summary (${metrics.sessionIds.length} sessions, ${metrics.memberCounts.total} members)`
      : `Token Usage Summary: ${metrics.title || metrics.sessionId} (${metrics.memberCounts.total} members)`;
    const lines: string[] = [
      header,
      `- Total Tokens: ${Math.round(s.totalTokens).toLocaleString("en-US")} (Non-Cached: ${Math.round(s.nonCachedTokens).toLocaleString("en-US")}, Cache Hit: ${(s.cacheHitRate * 100).toFixed(1)}%)`,
      `- Output Tokens: ${Math.round(s.outputTokens).toLocaleString("en-US")} (Thinking: ${Math.round(s.thinkingTokens).toLocaleString("en-US")})`,
      `- Calls: ${s.calls} completed, ${s.inFlight} in-flight | Active Workers: ${metrics.memberCounts.activeWorkers}/${metrics.memberCounts.total}`,
      `- Wall Time: ${s.wallSec.toFixed(1)}s | Cumulative LLM Time: ${s.sumLlmSec.toFixed(1)}s`,
    ];

    if (metrics.byModel.length > 0) {
      lines.push(
        "",
        "| Model | Calls | Total Tokens | Cache Hit | Avg Dur | Avg TTFT | Eff tok/s |"
      );
      lines.push("| :--- | ---: | ---: | ---: | ---: | ---: | ---: |");
      for (const m of metrics.byModel) {
        lines.push(
          `| ${m.model} | ${m.calls} | ${Math.round(m.totalTokens).toLocaleString("en-US")} | ${(m.cacheHitRate * 100).toFixed(1)}% | ${m.avgCallSec.toFixed(2)}s | ${m.avgTtftSec.toFixed(2)}s | ${m.effectiveOutTokPerSec.toFixed(1)} |`
        );
      }
    }
    return lines.join("\n");
  }

  return {
    antigravityDir: resolvedAntigravityDir,
    dataDir: resolvedDataDir,
    readPrefs,
    writePrefs,
    listRootSessions,
    collectMultiSessionMetrics,
    getMemberCalls,
    resolveRootSessionId,
    resolveRequestedSessionIds,
    formatTextSummary,
  };
}
