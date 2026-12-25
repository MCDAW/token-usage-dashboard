import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  type CallToolResult,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import {
  createTelemetryContext,
  VALID_LANGS,
  VALID_SCOPE_COLS,
  VALID_SCOPE_VIEWS,
  VALID_THEMES,
} from "./telemetry.ts";
import type {
  LangPref,
  OpenDashboardPayload,
  ScopeColKey,
  ScopeViewMode,
  ThemePref,
  TimeWindowOptions,
} from "./types.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getArgValue(name: string): string {
  const eqPrefix = `--${name}=`;
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (!arg) continue;
    if (arg.startsWith(eqPrefix)) {
      return arg.slice(eqPrefix.length);
    }
    if (arg === `--${name}` && i + 1 < process.argv.length) {
      return process.argv[i + 1] ?? "";
    }
  }
  return "";
}

const dataDirArg = getArgValue("data-dir") || getArgValue("data_dir");
const antigravityDirArg =
  getArgValue("antigravity-dir") || getArgValue("antigravity_dir");

const telemetry = createTelemetryContext({
  antigravityDir: antigravityDirArg || undefined,
  dataDir: dataDirArg || __dirname,
});

const APP_URI = "ui://token-usage-dashboard/app.html";
const APP_MIME_TYPE = "text/html;profile=mcp-app";

function resolveHtmlPath(): string {
  const candidates = [
    path.join(__dirname, "app.html"),
    path.resolve(__dirname, "..", "dist", "app.html"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0] ?? path.join(__dirname, "app.html");
}

function jsonToolResult(
  text: string,
  structuredContent: Record<string, unknown>
): CallToolResult {
  return {
    content: [{ type: "text", text }],
    structuredContent,
  };
}

function errorToolResult(message: string): CallToolResult {
  return {
    isError: true,
    content: [{ type: "text", text: message }],
  };
}

function asTimeWindowArg(args: Record<string, unknown>): TimeWindowOptions {
  return {
    windowSec: args.windowSec as TimeWindowOptions["windowSec"],
    startTs: args.startTs as TimeWindowOptions["startTs"],
    endTs: args.endTs as TimeWindowOptions["endTs"],
  };
}

const TOOLS: Tool[] = [
  {
    name: "open_token_dashboard",
    title: "Token Usage Dashboard",
    description:
      "Open the interactive real-time Token Usage Dashboard UI for Antigravity sessions and swarm workers (supports multi-session aggregation, adaptive charts, zoom/brush, light/dark themes, and Chinese/English i18n).",
    inputSchema: {
      type: "object",
      properties: {
        sessionId: {
          type: "string",
          description:
            "Optional session or worker conversation ID to inspect (defaults to latest session).",
        },
        sessionIds: {
          type: "array",
          items: { type: "string" },
          description: "Optional list of root session IDs to aggregate.",
        },
        all: {
          type: "boolean",
          description: "Set true to aggregate all discovered sessions.",
        },
        includeSubagents: {
          type: "boolean",
          description:
            "Whether to include pre-research subagents (browser/research). Defaults to true.",
        },
      },
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "Token Usage" },
          { type: "global", title: "Token Usage Dashboard" },
        ],
      },
    },
  },
  {
    name: "list_sessions",
    title: "List Sessions",
    description:
      "List discovered root Antigravity sessions (and nested member rollups) with optional global time-window filtering.",
    inputSchema: {
      type: "object",
      properties: {
        includeSubagents: {
          type: "boolean",
          description: "Whether to include subagents in session totals (default true).",
        },
        windowSec: {
          type: "number",
          description: "Optional trailing window in seconds (e.g. 900, 3600, 21600, 86400).",
        },
        startTs: {
          type: "number",
          description:
            "Optional Unix start timestamp in seconds (if endTs omitted, runs live through now).",
        },
        endTs: {
          type: "number",
          description: "Optional Unix end timestamp in seconds.",
        },
        onlyActiveInWindow: {
          type: "boolean",
          description:
            "When true and a time window is specified, return only sessions and members with calls in that window.",
        },
      },
    },
  },
  {
    name: "get_member_calls",
    title: "Get Member LLM Calls",
    description:
      "Fetch live and recent LLM calls for a single session member inside the active time window (for inline Tier-3 tree expansion).",
    inputSchema: {
      type: "object",
      properties: {
        conversationId: {
          type: "string",
          description: "Conversation ID of the member (coordinator, swarm worker, or subagent).",
        },
        rootSessionId: {
          type: "string",
          description: "Optional root session ID.",
        },
        windowSec: {
          type: "number",
          description: "Optional trailing time window in seconds.",
        },
        startTs: {
          type: "number",
          description: "Optional Unix start timestamp in seconds.",
        },
        endTs: {
          type: "number",
          description: "Optional Unix end timestamp in seconds.",
        },
        limit: {
          type: "number",
          description: "Maximum calls to return (default 30, max 250).",
        },
      },
      required: ["conversationId"],
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  {
    name: "get_session_metrics",
    title: "Get Session Token Metrics",
    description:
      "Fetch real-time token usage, cache hit rate, TTFT, latency percentiles, and throughput for one, several, or all sessions.",
    inputSchema: {
      type: "object",
      properties: {
        ids: {
          anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
          description: "Session IDs (comma-separated, array, or 'all').",
        },
        id: {
          type: "string",
          description: "Single session or worker conversation ID.",
        },
        includeSubagents: {
          type: "boolean",
          description: "Whether to include subagents (default true).",
        },
        excludeMemberIds: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional list of child member conversation IDs to exclude from selected sessions.",
        },
        windowSec: {
          type: "number",
          description: "Optional trailing time window in seconds.",
        },
        startTs: {
          type: "number",
          description:
            "Optional Unix start timestamp in seconds (if endTs omitted, runs live through now).",
        },
        endTs: {
          type: "number",
          description: "Optional Unix end timestamp in seconds.",
        },
      },
    },
  },
  {
    name: "get_prefs",
    title: "Get Dashboard Preferences",
    description: "Read saved UI language, theme, and scope view preferences.",
    inputSchema: {
      type: "object",
      properties: {},
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  {
    name: "save_prefs",
    title: "Save Dashboard Preferences",
    description: "Persist UI language, theme, and scope view preferences.",
    inputSchema: {
      type: "object",
      properties: {
        lang: { type: "string", enum: ["auto", "zh", "en"] },
        theme: { type: "string", enum: ["auto", "dark", "light"] },
        scopeView: { type: "string", enum: ["tree", "plain"] },
        autoAddNew: { type: "boolean" },
        hideKilled: { type: "boolean" },
        scopeHiddenCols: {
          type: "array",
          items: { type: "string" },
        },
      },
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
];

const server = new Server(
  {
    name: "token-usage-dashboard",
    version: "2.2.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: APP_URI,
      name: "Token Usage Dashboard",
      description:
        "Interactive real-time token usage, cache hit rate, latency, and throughput dashboard UI.",
      mimeType: APP_MIME_TYPE,
      _meta: {
        ui: { prefersBorder: false },
      },
    },
  ],
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  if (request.params.uri !== APP_URI) {
    throw new Error(`Unknown resource URI: ${request.params.uri}`);
  }
  const htmlPath = resolveHtmlPath();
  const html = fs.readFileSync(htmlPath, "utf8");
  return {
    contents: [
      {
        uri: APP_URI,
        mimeType: APP_MIME_TYPE,
        text: html,
        _meta: {
          ui: { prefersBorder: false },
        },
      },
    ],
  };
});

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS,
}));

server.setRequestHandler(CallToolRequestSchema, async (request): Promise<CallToolResult> => {
  const name = request.params.name;
  const args: Record<string, unknown> = request.params.arguments || {};

  try {
    if (name === "open_token_dashboard") {
      const includeSubagents = args.includeSubagents !== false;
      const resolved = telemetry.resolveRequestedSessionIds(args);
      if (resolved.error !== undefined) {
        const emptyPayload: OpenDashboardPayload = {
          mode: "open",
          selectedSessionIds: [],
          all: Boolean(args.all),
          includeSubagents,
          defaultSession: "",
        };
        return jsonToolResult("No Antigravity sessions found yet.", { ...emptyPayload });
      }
      const metrics = telemetry.collectMultiSessionMetrics(resolved.ids, includeSubagents);
      const summaryText = telemetry.formatTextSummary(metrics);
      const payload: OpenDashboardPayload = {
        mode: "open",
        selectedSessionIds: resolved.ids,
        all: Boolean(args.all),
        includeSubagents,
        defaultSession: resolved.ids[0] || "",
      };
      // Keep structuredContent lightweight (<100 KB) so trajectory stays well below 1 MiB.
      return jsonToolResult(summaryText, { ...payload });
    }

    if (name === "list_sessions") {
      const includeSubagents = args.includeSubagents !== false;
      const sessions = telemetry.listRootSessions({
        includeSubagents,
        ...asTimeWindowArg(args),
        onlyActiveInWindow: args.onlyActiveInWindow === true,
      });
      const prefs = telemetry.readPrefs();
      const defaultSession = sessions[0]?.id || "";
      const previewLines = [
        `Discovered ${sessions.length} root sessions:`,
        ...sessions.slice(0, 15).map(
          (s) =>
            `- ${s.id.slice(0, 8)} | ${Math.round(s.familyTokens || 0).toLocaleString("en-US")} tok | ${s.memberCount} members | ${s.title || "(untitled)"}`
        ),
      ];
      return jsonToolResult(previewLines.join("\n"), {
        sessions,
        defaultSession,
        prefs,
      });
    }

    if (name === "get_member_calls") {
      const res = telemetry.getMemberCalls({
        conversationId: args.conversationId,
        rootSessionId: args.rootSessionId,
        ...asTimeWindowArg(args),
        limit: args.limit,
      });
      if ("error" in res) return errorToolResult(res.error);
      return jsonToolResult(`${res.calls.length} / ${res.totalInWindow} calls`, { ...res });
    }

    if (name === "get_session_metrics") {
      const includeSubagents = args.includeSubagents !== false;
      const resolved = telemetry.resolveRequestedSessionIds(args);
      if (resolved.error !== undefined) {
        return errorToolResult(resolved.error);
      }
      const metrics = telemetry.collectMultiSessionMetrics(resolved.ids, {
        includeSubagents,
        excludeMemberIds: Array.isArray(args.excludeMemberIds)
          ? args.excludeMemberIds
          : undefined,
        ...asTimeWindowArg(args),
      });
      return jsonToolResult(telemetry.formatTextSummary(metrics), { ...metrics });
    }

    if (name === "get_prefs") {
      const prefs = telemetry.readPrefs();
      return jsonToolResult(JSON.stringify(prefs), { ...prefs });
    }

    if (name === "save_prefs") {
      if (
        args.lang !== undefined &&
        (typeof args.lang !== "string" || !VALID_LANGS.has(args.lang))
      ) {
        return errorToolResult("Invalid lang; expected auto, zh, or en");
      }
      if (
        args.theme !== undefined &&
        (typeof args.theme !== "string" || !VALID_THEMES.has(args.theme))
      ) {
        return errorToolResult("Invalid theme; expected auto, dark, or light");
      }
      if (
        args.scopeView !== undefined &&
        (typeof args.scopeView !== "string" || !VALID_SCOPE_VIEWS.has(args.scopeView))
      ) {
        return errorToolResult("Invalid scopeView; expected tree or plain");
      }
      if (args.autoAddNew !== undefined && typeof args.autoAddNew !== "boolean") {
        return errorToolResult("Invalid autoAddNew; expected boolean");
      }
      if (args.hideKilled !== undefined && typeof args.hideKilled !== "boolean") {
        return errorToolResult("Invalid hideKilled; expected boolean");
      }
      if (args.scopeHiddenCols !== undefined) {
        if (
          !Array.isArray(args.scopeHiddenCols) ||
          args.scopeHiddenCols.some(
            (k) => typeof k !== "string" || !VALID_SCOPE_COLS.has(k)
          )
        ) {
          return errorToolResult(
            "Invalid scopeHiddenCols; expected array of valid column keys"
          );
        }
      }
      const prefs = telemetry.writePrefs({
        lang: args.lang as LangPref | undefined,
        theme: args.theme as ThemePref | undefined,
        scopeView: args.scopeView as ScopeViewMode | undefined,
        autoAddNew: args.autoAddNew as boolean | undefined,
        hideKilled: args.hideKilled as boolean | undefined,
        scopeHiddenCols: args.scopeHiddenCols as ScopeColKey[] | undefined,
      });
      return jsonToolResult(JSON.stringify({ ok: true, prefs }), { ok: true, prefs });
    }

    return errorToolResult(`Unknown tool: ${name}`);
  } catch (err) {
    return errorToolResult(err instanceof Error ? err.message : String(err));
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
