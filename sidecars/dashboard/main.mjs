import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return fallback;
}

/**
 * Resolve Antigravity app data dir dynamically from env or sidecar data dir.
 */
function resolveAntigravityDir() {
  if (process.env.ANTIGRAVITY_DIR) {
    return process.env.ANTIGRAVITY_DIR;
  }
  const argDir = getArg("--dir", "");
  if (argDir) return argDir;

  const dataDir = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR;
  if (dataDir) {
    for (let d = dataDir; d !== path.dirname(d); d = path.dirname(d)) {
      if (path.basename(d) === "sidecar_data") {
        return path.dirname(d);
      }
    }
  }
  return path.join(os.homedir(), ".gemini", "antigravity");
}

const ANTIGRAVITY_DIR = resolveAntigravityDir();
const PREFS_DIR = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR || __dirname;
const PREFS_PATH = path.join(PREFS_DIR, "prefs.json");
const INDEX_HTML_PATH = path.join(__dirname, "index.html");
const STANDALONE_PORT = Number(process.env.PORT || getArg("--port", "3848"));
const HOST = "127.0.0.1";
const VALID_LANGS = new Set(["auto", "zh", "en"]);
const VALID_THEMES = new Set(["auto", "dark", "light"]);
const ID_RE = /^[a-zA-Z0-9_-]{8,80}$/;

const discoveredModelEnumMap = new Map();

const SUBAGENT_NAMES = new Set(["browser", "research"]);

// Per-conversation parsed telemetry cache keyed by stat signature of db/wal/transcript.
const convCallCache = new Map();

function readPrefs() {
  try {
    if (!fs.existsSync(PREFS_PATH)) return { lang: "auto", theme: "auto" };
    const parsed = JSON.parse(fs.readFileSync(PREFS_PATH, "utf8"));
    return {
      lang: VALID_LANGS.has(parsed?.lang) ? parsed.lang : "auto",
      theme: VALID_THEMES.has(parsed?.theme) ? parsed.theme : "auto",
    };
  } catch {
    return { lang: "auto", theme: "auto" };
  }
}

function writePrefs(patch) {
  const next = { ...readPrefs() };
  if (patch && VALID_LANGS.has(patch.lang)) {
    next.lang = patch.lang;
  }
  if (patch && VALID_THEMES.has(patch.theme)) {
    next.theme = patch.theme;
  }
  try {
    fs.mkdirSync(path.dirname(PREFS_PATH), { recursive: true });
    fs.writeFileSync(PREFS_PATH, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // ignore preference write failure
  }
  return next;
}

/**
 * Sleep synchronously for a brief backoff when SQLite WAL locks occur.
 */
function sleepSync(ms) {
  const sab = new SharedArrayBuffer(4);
  const ia = new Int32Array(sab);
  Atomics.wait(ia, 0, 0, ms);
}

/**
 * Execute a read-only SQLite query function with retry + guaranteed close.
 */
function withReadOnlyDb(dbPath, fn) {
  let lastErr = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    let db = null;
    try {
      db = new DatabaseSync(dbPath, { readOnly: true });
      return fn(db);
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || err);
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

function safeStat(filePath) {
  try {
    return fs.statSync(filePath);
  } catch {
    return null;
  }
}

function statSig(st) {
  if (!st) return "0:0";
  return `${st.mtimeMs}:${st.size}`;
}

/**
 * Minimal protobuf wire decoder supporting wire types 0, 1, 2, 5.
 */
function decodeProto(buf) {
  const out = [];
  let i = 0;
  while (i < buf.length) {
    let tag = 0;
    let shift = 0;
    while (i < buf.length) {
      const b = buf[i++];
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
        const b = buf[i++];
        val |= BigInt(b & 0x7f) << s;
        if (!(b & 0x80)) break;
        s += 7n;
      }
      out.push({ f: field, w: 0, v: Number(val) });
    } else if (wire === 2) {
      let len = 0;
      let s = 0;
      while (i < buf.length) {
        const b = buf[i++];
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

function parseTimestamp(buf) {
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

function parseStepMetadata(buf) {
  if (!buf || buf.length === 0) {
    return {
      created: null,
      firstToken: null,
      completed: null,
      usage: null,
      modelEnum: null,
    };
  }
  let created = null;
  let firstToken = null;
  let completed = null;
  let usage = null;
  let modelEnum = null;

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

function readTranscriptInfo(tpath, isRoot) {
  const stepMap = new Map();
  const events = [];
  if (!fs.existsSync(tpath)) return { stepMap, events };

  const raw = fs.readFileSync(tpath, "utf8");
  const lines = raw.split("\n");
  let prevModel = null;

  for (const line of lines) {
    if (!line) continue;
    if (!isRoot && !line.includes('"model"') && !line.includes('"PLANNER_RESPONSE"')) {
      continue;
    }
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }
    if (obj.step_index != null && (obj.model || obj.type === "PLANNER_RESPONSE")) {
      stepMap.set(obj.step_index, obj);
    }
    if (isRoot) {
      if (obj.model && obj.model !== prevModel) {
        events.push({
          step: obj.step_index,
          time: obj.created_at,
          kind: "model_switch",
          model: obj.model,
          label: prevModel ? `${prevModel} -> ${obj.model}` : `Start: ${obj.model}`,
        });
        prevModel = obj.model;
      }
      if (obj.type === "USER_INPUT" && obj.step_index > 0) {
        const clean = String(obj.content || "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 140);
        if (clean) {
          events.push({
            step: obj.step_index,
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

/**
 * Load parsed calls/events/size for one conversation with mtime+size caching.
 */
function loadConversationData(convId, isRoot, modelEnumMap = discoveredModelEnumMap) {
  const dbPath = path.join(ANTIGRAVITY_DIR, "conversations", `${convId}.db`);
  const walPath = `${dbPath}-wal`;
  const tpath = path.join(
    ANTIGRAVITY_DIR,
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
  let steps = [];
  if (dbStat) {
    steps = withReadOnlyDb(dbPath, (db) =>
      db
        .prepare(
          "SELECT idx, step_type, status, metadata FROM steps WHERE step_type = 15 ORDER BY idx"
        )
        .all()
    );
  }

  const calls = [];
  let hasInFlight = false;
  let totalTokens = 0;
  let firstCreatedTs = null;

  for (const s of steps) {
    if (!s.metadata) continue;
    const meta = parseStepMetadata(Buffer.from(s.metadata));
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

  const entry = {
    sig,
    hasInFlight,
    calls,
    events,
    dbBytes,
    totalTokens,
    stepRows: steps.length,
    firstCreatedTs,
  };
  convCallCache.set(convId, entry);
  return entry;
}

function readSummaryGraph() {
  const summaryDbPath = path.join(ANTIGRAVITY_DIR, "conversation_summaries.db");
  if (!fs.existsSync(summaryDbPath)) {
    return { allRows: [], parentEdges: [] };
  }
  return withReadOnlyDb(summaryDbPath, (db) => {
    const allRows = db
      .prepare(
        `SELECT conversation_id, title, agent_name, parent_conversation_id,
                nesting_depth, status, step_count, last_modified_time,
                not_fully_idle, killed
         FROM conversation_summaries`
      )
      .all();
    const parentEdges = db
      .prepare("SELECT conversation_id, parent_id FROM conversation_parents")
      .all();
    return { allRows, parentEdges };
  });
}

function buildGraphIndexes(allRows, parentEdges) {
  const byId = new Map(allRows.map((r) => [r.conversation_id, r]));
  const childrenOf = new Map();
  const parentOf = new Map();

  for (const e of parentEdges) {
    if (e.conversation_id && e.parent_id) {
      parentOf.set(e.conversation_id, e.parent_id);
      if (!childrenOf.has(e.parent_id)) childrenOf.set(e.parent_id, new Set());
      childrenOf.get(e.parent_id).add(e.conversation_id);
    }
  }
  for (const r of allRows) {
    if (r.parent_conversation_id) {
      parentOf.set(r.conversation_id, r.parent_conversation_id);
      if (!childrenOf.has(r.parent_conversation_id)) {
        childrenOf.set(r.parent_conversation_id, new Set());
      }
      childrenOf.get(r.parent_conversation_id).add(r.conversation_id);
    }
  }
  return { byId, childrenOf, parentOf };
}

function traverseFamily(rootId, byId, childrenOf) {
  const family = [];
  const seen = new Set([rootId]);
  const queue = [{ id: rootId, depth: 0, parentId: null }];

  while (queue.length > 0) {
    const cur = queue.shift();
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

/**
 * Walk parent pointers from any conversation ID up to its root session ID.
 */
function resolveRootSessionId(convId) {
  if (!convId || !ID_RE.test(convId)) return "";
  const { allRows, parentEdges } = readSummaryGraph();
  const { parentOf } = buildGraphIndexes(allRows, parentEdges);

  let cur = convId;
  const seen = new Set([cur]);
  while (parentOf.has(cur)) {
    const next = parentOf.get(cur);
    if (!next || seen.has(next)) break;
    seen.add(next);
    cur = next;
  }
  return cur;
}

function parseSqliteTimeSec(str) {
  if (!str) return null;
  const ms = Date.parse(String(str).replace(" ", "T"));
  return Number.isFinite(ms) ? ms / 1000 : null;
}

/**
 * List root sessions with family metrics (tokens, db size, steps, created/updated time).
 */
function listRootSessions() {
  const { allRows, parentEdges } = readSummaryGraph();
  if (allRows.length === 0) return [];

  const { byId, childrenOf } = buildGraphIndexes(allRows, parentEdges);
  const roots = allRows
    .filter((r) => !r.parent_conversation_id)
    .sort((a, b) =>
      String(b.last_modified_time || "").localeCompare(String(a.last_modified_time || ""))
    )
    .slice(0, 100);

  return roots.map((r) => {
    const family = traverseFamily(r.conversation_id, byId, childrenOf);
    let familySteps = 0;
    let familyTokens = 0;
    let dbBytes = 0;
    let activeCount = 0;
    let createdTs = null;
    let updatedTs = parseSqliteTimeSec(r.last_modified_time);

    for (const m of family) {
      familySteps += m.row?.step_count || 0;
      if (m.row?.status === "CASCADE_RUN_STATUS_RUNNING" && !m.row?.killed) {
        activeCount++;
      }
      const modTs = parseSqliteTimeSec(m.row?.last_modified_time);
      if (modTs && (!updatedTs || modTs > updatedTs)) {
        updatedTs = modTs;
      }
      const convData = loadConversationData(m.id, m.depth === 0);
      familyTokens += convData.totalTokens;
      dbBytes += convData.dbBytes;
      if (convData.firstCreatedTs && (!createdTs || convData.firstCreatedTs < createdTs)) {
        createdTs = convData.firstCreatedTs;
      }
    }

    if (!createdTs) createdTs = updatedTs;

    return {
      id: r.conversation_id,
      title: r.title || "",
      status: r.status || "UNKNOWN",
      stepCount: r.step_count || 0,
      childCount: Math.max(0, family.length - 1),
      memberCount: family.length,
      activeCount,
      familySteps,
      familyTokens,
      dbBytes,
      createdTs,
      createdTime: createdTs ? new Date(createdTs * 1000).toISOString() : null,
      updatedTs,
      lastModifiedTime: r.last_modified_time || null,
    };
  });
}

function percentile(sortedArr, p) {
  if (sortedArr.length === 0) return null;
  const idx = Math.min(
    sortedArr.length - 1,
    Math.max(0, Math.floor((sortedArr.length - 1) * p))
  );
  return sortedArr[idx];
}

function summarizeCalls(calls, nowSec) {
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
  const durations = [];
  const ttfts = [];

  for (const c of calls) {
    if (c.created && c.created < minTs) minTs = c.created;
    const endTs = c.completed || (c.inFlight ? nowSec : c.created);
    if (endTs && endTs > maxTs) maxTs = endTs;

    if (c.inFlight) {
      inFlightCount++;
      continue;
    }

    callsCompleted++;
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
    isFinite(minTs) && isFinite(maxTs) && maxTs >= minTs ? maxTs - minTs : 0;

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
    firstTs: isFinite(minTs) ? minTs : null,
    lastTs: isFinite(maxTs) ? maxTs : null,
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

/**
 * Collect and aggregate live telemetry across one or more root sessions.
 */
function collectMultiSessionMetrics(rootIds, includeSubagents = true) {
  const nowSec = Date.now() / 1000;
  const { allRows, parentEdges } = readSummaryGraph();
  const { byId, childrenOf } = buildGraphIndexes(allRows, parentEdges);
  const modelEnumMap = discoveredModelEnumMap;

  const rawMembers = [];
  const allCalls = [];
  const seenConvIds = new Set();
  const selectedSessions = [];
  const firstWorkerSpawnByRoot = new Map();
  let rootEvents = [];

  for (const rootId of rootIds) {
    const family =
      allRows.length > 0
        ? traverseFamily(rootId, byId, childrenOf)
        : [{ id: rootId, depth: 0, parentId: null, row: {} }];

    const rootRow = byId.get(rootId) || {};
    const sessionTitle = rootRow.title || rootId.slice(0, 8);
    let sessionTokens = 0;
    let sessionMembers = 0;

    for (const member of family) {
      if (seenConvIds.has(member.id)) continue;
      seenConvIds.add(member.id);
      sessionMembers++;

      const id = member.id;
      const isRoot = member.depth === 0;
      const rawName = member.row?.agent_name || "";
      const name = isRoot ? "coordinator" : rawName || id.slice(0, 8);
      const workerKey = `${rootId}:${name}`;
      const roleType = isRoot
        ? "coordinator"
        : SUBAGENT_NAMES.has(name)
          ? "subagent"
          : "swarm_worker";

      const convData = loadConversationData(id, isRoot, modelEnumMap);
      if (rootIds.length === 1 && isRoot) {
        rootEvents = convData.events;
      }

      const memberCalls = convData.calls.map((c) => {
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

      if (roleType === "swarm_worker") {
        for (const c of memberCalls) {
          if (c.created) {
            const prev = firstWorkerSpawnByRoot.get(rootId);
            if (!prev || c.created < prev) {
              firstWorkerSpawnByRoot.set(rootId, c.created);
            }
          }
        }
      }

      if (includeSubagents || roleType !== "subagent") {
        sessionTokens += convData.totalTokens;
        allCalls.push(...memberCalls);
      }

      rawMembers.push({
        id,
        rootSessionId: rootId,
        sessionTitle,
        name,
        workerKey,
        roleType,
        depth: member.depth,
        parentId: member.parentId,
        status: member.row?.status || "UNKNOWN",
        killed: Boolean(member.row?.killed),
        notFullyIdle: Boolean(member.row?.not_fully_idle),
        stepCount: member.row?.step_count || convData.stepRows,
        lastModifiedTime: member.row?.last_modified_time || null,
        calls: memberCalls,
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
    (m) => includeSubagents || m.roleType !== "subagent"
  );

  const summaryAll = summarizeCalls(allCalls, nowSec);
  const swarmCalls = allCalls.filter((c) => c.roleType !== "subagent");
  const summarySwarmOnly = summarizeCalls(swarmCalls, nowSec);

  const windowSec = 180;
  const cutoff = nowSec - windowSec;
  let recentTotalTokens = 0;
  let recentNonCachedTokens = 0;
  let recentOutputTokens = 0;
  let recentCalls = 0;
  for (const c of allCalls) {
    if (!c.inFlight && c.completed && c.completed >= cutoff) {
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

  const modelGroups = new Map();
  for (const c of allCalls) {
    if (!modelGroups.has(c.model)) modelGroups.set(c.model, []);
    modelGroups.get(c.model).push(c);
  }
  const byModel = [...modelGroups.entries()]
    .map(([model, list]) => ({
      model,
      ...summarizeCalls(list, nowSec),
    }))
    .sort((a, b) => (a.firstTs || 0) - (b.firstTs || 0));

  let opusBreakdown = null;
  if (rootIds.length === 1) {
    const opusCalls = allCalls.filter((c) => c.model.includes("opus"));
    if (opusCalls.length > 0) {
      const splitTs = firstWorkerSpawnByRoot.get(rootIds[0]) ?? null;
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

  const workers = filteredMembers.map((m) => {
    const stats = summarizeCalls(m.calls, nowSec);
    const inFlight = m.calls.find((c) => c.inFlight) || null;
    const lastCall = m.calls.length > 0 ? m.calls[m.calls.length - 1] : null;
    const byM = new Map();
    for (const c of m.calls) {
      if (!byM.has(c.model)) byM.set(c.model, []);
      byM.get(c.model).push(c);
    }
    const modelBreakdown = [...byM.entries()]
      .map(([model, list]) => ({
        model,
        ...summarizeCalls(list, nowSec),
      }))
      .sort((a, b) => (a.firstTs || 0) - (b.firstTs || 0));

    return {
      id: m.id,
      rootSessionId: m.rootSessionId,
      sessionTitle: m.sessionTitle,
      name: m.name,
      workerKey: m.workerKey,
      roleType: m.roleType,
      status: m.status,
      killed: m.killed,
      notFullyIdle: m.notFullyIdle,
      stepCount: m.stepCount,
      currentModel: lastCall ? lastCall.model : null,
      modelsUsed: modelBreakdown.map((x) => x.model),
      inFlightCall: inFlight
        ? {
            step: inFlight.step,
            model: inFlight.model,
            created: inFlight.created,
            elapsedSec: inFlight.elapsedSec,
          }
        : null,
      ...stats,
      modelBreakdown,
    };
  });

  const roleOrder = { coordinator: 0, swarm_worker: 1, subagent: 2 };
  workers.sort((a, b) => {
    if (rootIds.length > 1) {
      return b.totalTokens - a.totalTokens;
    }
    const rd = (roleOrder[a.roleType] ?? 9) - (roleOrder[b.roleType] ?? 9);
    if (rd !== 0) return rd;
    return b.totalTokens - a.totalTokens;
  });

  const buckets = new Map();
  for (const c of allCalls) {
    if (c.inFlight) continue;
    const ts = c.completed || c.created;
    if (!ts) continue;
    const bucketTs = Math.floor(ts / 60) * 60;
    if (!buckets.has(bucketTs)) buckets.set(bucketTs, {});
    const b = buckets.get(bucketTs);
    if (!b[c.model]) {
      b[c.model] = {
        totalTokens: 0,
        nonCachedTokens: 0,
        outputTokens: 0,
        calls: 0,
        sumDur: 0,
      };
    }
    b[c.model].totalTokens += c.totalTokens;
    b[c.model].nonCachedTokens += c.input + c.output;
    b[c.model].outputTokens += c.output;
    b[c.model].calls += 1;
    b[c.model].sumDur += c.dur || 0;
  }

  const bucketKeys = [...buckets.keys()].sort((a, b) => a - b);
  const timeline = [];
  if (bucketKeys.length > 0) {
    const startB = bucketKeys[0];
    const endB = bucketKeys[bucketKeys.length - 1];
    if (endB - startB <= 240 * 60) {
      for (let t = startB; t <= endB; t += 60) {
        timeline.push({ ts: t, byModel: buckets.get(t) || {} });
      }
    } else {
      for (const t of bucketKeys) {
        timeline.push({ ts: t, byModel: buckets.get(t) });
      }
    }
  }

  const sortedCalls = [...allCalls].sort((a, b) => {
    if (a.inFlight !== b.inFlight) return a.inFlight ? -1 : 1;
    const ta = a.completed || a.created || 0;
    const tb = b.completed || b.created || 0;
    return tb - ta;
  });

  const callSeries = allCalls
    .filter((c) => !c.inFlight && c.created && c.dur != null)
    .sort((a, b) => a.created - b.created)
    .map((c) => ({
      rootSessionId: c.rootSessionId,
      sessionTitle: c.sessionTitle,
      worker: c.worker,
      workerKey: c.workerKey,
      step: c.step,
      model: c.model,
      ts: c.created,
      dur: Number(c.dur.toFixed(2)),
      ttft: c.ttft != null ? Number(c.ttft.toFixed(2)) : null,
      out: c.output,
      input: c.input,
      cacheRead: c.cacheRead,
      outPerSec: c.outPerSec != null ? Number(c.outPerSec.toFixed(1)) : 0,
    }));

  const isMulti = rootIds.length > 1;
  const singleMeta = selectedSessions[0] || {};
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
    title: isMulti ? "" : singleMeta.title || rootIds[0] || "",
    status: isMulti
      ? anyRunning
        ? "CASCADE_RUN_STATUS_RUNNING"
        : "CASCADE_RUN_STATUS_IDLE"
      : singleMeta.status || "UNKNOWN",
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
    workers,
    inFlightCalls,
    timeline,
    callSeries,
    recentCalls: sortedCalls.slice(0, 80),
    events: rootEvents,
  };
}

function buildConfigPayload(activeConvId) {
  const activeRoot = activeConvId ? resolveRootSessionId(activeConvId) : "";
  const sessions = listRootSessions();
  const defaultSession = activeRoot || (sessions[0]?.id ?? "");
  return {
    defaultSession,
    activeConversationId: activeConvId || "",
    activeRootSessionId: activeRoot || "",
    antigravityDir: ANTIGRAVITY_DIR,
    prefs: readPrefs(),
  };
}

function resolveRequestedSessionIds(data, fallbackConvId) {
  const rawIds = typeof data.ids === "string" ? data.ids.trim() : "";
  if (rawIds === "all") {
    const all = listRootSessions().map((s) => s.id);
    if (all.length === 0) return { error: "No sessions available" };
    return { ids: all };
  }
  if (rawIds) {
    const parts = rawIds
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const unique = [];
    const seen = new Set();
    for (const p of parts) {
      if (!ID_RE.test(p)) return { error: `Invalid session ID format: ${p}` };
      if (!seen.has(p)) {
        seen.add(p);
        unique.push(p);
      }
    }
    if (unique.length === 0) return { error: "No session IDs provided" };
    return { ids: unique };
  }

  const rawId = data.id || data.sessionId || "";
  if (rawId) {
    if (!ID_RE.test(rawId)) return { error: "Invalid session ID format" };
    return { ids: [rawId] };
  }
  const convId = data.conversationId || fallbackConvId || "";
  if (convId && ID_RE.test(convId)) {
    const rootId = resolveRootSessionId(convId);
    if (rootId) return { ids: [rootId] };
  }
  const sessions = listRootSessions();
  if (sessions[0]?.id) return { ids: [sessions[0].id] };
  return { error: "No session available" };
}

async function startSidecar() {
  const { SidecarApp, Response } = await import("sidecar_sdk");
  const app = new SidecarApp();

  const jsonRes = (obj, status = 200) =>
    new Response(JSON.stringify(obj), {
      status,
      contentType: "application/json; charset=utf-8",
      headers: { "Cache-Control": "no-store" },
    });

  app.page("/", () =>
    new Response(fs.readFileSync(INDEX_HTML_PATH, "utf8"), {
      contentType: "text/html; charset=utf-8",
      headers: { "Cache-Control": "no-store" },
    })
  );

  app.api(
    "/api/config",
    (data) => jsonRes(buildConfigPayload(data.conversationId || app.config.conversationId || "")),
    "GET"
  );

  app.api("/api/sessions", () => jsonRes({ sessions: listRootSessions() }), "GET");

  app.api(
    "/api/session",
    (data) => {
      const resolved = resolveRequestedSessionIds(data, app.config.conversationId || "");
      if (resolved.error) return jsonRes({ error: resolved.error }, 400);
      const includeSubagents = data.includeSubagents !== "0";
      return jsonRes(collectMultiSessionMetrics(resolved.ids, includeSubagents));
    },
    "GET"
  );

  app.api("/api/prefs", () => jsonRes(readPrefs()), "GET");

  app.api(
    "/api/prefs",
    (data) => {
      if (data.lang !== undefined && !VALID_LANGS.has(data.lang)) {
        return jsonRes({ error: "Invalid lang; expected auto, zh, or en" }, 400);
      }
      if (data.theme !== undefined && !VALID_THEMES.has(data.theme)) {
        return jsonRes({ error: "Invalid theme; expected auto, dark, or light" }, 400);
      }
      const prefs = writePrefs({ lang: data.lang, theme: data.theme });
      return jsonRes({ ok: true, prefs });
    },
    "POST"
  );

  await app.run();
}

function startStandalone() {
  const sendJson = (res, statusCode, data) => {
    res.writeHead(statusCode, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };

  const server = http.createServer((req, res) => {
    try {
      const urlObj = new URL(req.url || "/", `http://${HOST}:${STANDALONE_PORT}`);
      const pathname = urlObj.pathname;
      const query = Object.fromEntries(urlObj.searchParams.entries());

      if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(fs.readFileSync(INDEX_HTML_PATH, "utf8"));
        return;
      }
      if (req.method === "GET" && pathname === "/preload.js") {
        res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
        res.end("// standalone mode: no sidecar preload\n");
        return;
      }
      if (req.method === "GET" && pathname === "/api/config") {
        return sendJson(res, 200, buildConfigPayload(query.conversationId || ""));
      }
      if (req.method === "GET" && pathname === "/api/sessions") {
        return sendJson(res, 200, { sessions: listRootSessions() });
      }
      if (req.method === "GET" && pathname === "/api/session") {
        const resolved = resolveRequestedSessionIds(query, "");
        if (resolved.error) return sendJson(res, 400, { error: resolved.error });
        const includeSubagents = query.includeSubagents !== "0";
        return sendJson(res, 200, collectMultiSessionMetrics(resolved.ids, includeSubagents));
      }
      if (req.method === "GET" && pathname === "/api/prefs") {
        return sendJson(res, 200, readPrefs());
      }
      if (req.method === "POST" && pathname === "/api/prefs") {
        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
        });
        req.on("end", () => {
          try {
            const parsed = body ? JSON.parse(body) : {};
            if (parsed.lang !== undefined && !VALID_LANGS.has(parsed.lang)) {
              return sendJson(res, 400, { error: "Invalid lang; expected auto, zh, or en" });
            }
            if (parsed.theme !== undefined && !VALID_THEMES.has(parsed.theme)) {
              return sendJson(res, 400, { error: "Invalid theme; expected auto, dark, or light" });
            }
            const prefs = writePrefs({ lang: parsed.lang, theme: parsed.theme });
            return sendJson(res, 200, { ok: true, prefs });
          } catch (err) {
            return sendJson(res, 400, { error: String(err?.message || err) });
          }
        });
        return;
      }

      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
    } catch (err) {
      sendJson(res, 500, { error: String(err?.message || err) });
    }
  });

  server.listen(STANDALONE_PORT, HOST, () => {
    console.log(`Token Usage Dashboard running standalone at http://${HOST}:${STANDALONE_PORT}`);
    console.log(`Antigravity data dir: ${ANTIGRAVITY_DIR}`);
  });
}

if (process.env.ANTIGRAVITY_SIDECAR_WEB_PORT) {
  await startSidecar();
} else {
  startStandalone();
}
