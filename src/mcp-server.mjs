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
} from "@modelcontextprotocol/sdk/types.js";
import { createTelemetryContext, VALID_LANGS, VALID_THEMES } from "./telemetry.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getArgValue(name) {
  const eqPrefix = `--${name}=`;
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith(eqPrefix)) {
      return arg.slice(eqPrefix.length);
    }
    if (arg === `--${name}` && i + 1 < process.argv.length) {
      return process.argv[i + 1];
    }
  }
  return "";
}

const dataDirArg = getArgValue("data-dir") || getArgValue("data_dir");
const antigravityDirArg = getArgValue("antigravity-dir") || getArgValue("antigravity_dir");

const telemetry = createTelemetryContext({
  antigravityDir: antigravityDirArg || undefined,
  dataDir: dataDirArg || __dirname,
});

const APP_URI = "ui://token-usage-dashboard/app.html";
const APP_MIME_TYPE = "text/html;profile=mcp-app";

function resolveHtmlPath() {
  const candidates = [
    path.join(__dirname, "app.html"),
    path.resolve(__dirname, "..", "dist", "app.html"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}

function jsonToolResult(text, structuredContent) {
  return {
    content: [{ type: "text", text }],
    structuredContent,
  };
}

function errorToolResult(message) {
  return {
    isError: true,
    content: [{ type: "text", text: message }],
  };
}

const TOOLS = [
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
          description: "Optional session or worker conversation ID to inspect (defaults to latest session).",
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
          description: "Whether to include pre-research subagents (browser/research). Defaults to true.",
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
      "List discovered root Antigravity sessions with family token totals, DB size, step counts, and timestamps.",
    inputSchema: {
      type: "object",
      properties: {},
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
          anyOf: [
            { type: "string" },
            { type: "array", items: { type: "string" } },
          ],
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
      },
    },
  },
  {
    name: "get_prefs",
    title: "Get Dashboard Preferences",
    description: "Read saved UI language and theme preferences.",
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
    description: "Persist UI language and theme preferences.",
    inputSchema: {
      type: "object",
      properties: {
        lang: { type: "string", enum: ["auto", "zh", "en"] },
        theme: { type: "string", enum: ["auto", "dark", "light"] },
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
    version: "2.0.0",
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

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const name = request.params.name;
  const args = request.params.arguments || {};

  try {
    if (name === "open_token_dashboard") {
      const includeSubagents = args.includeSubagents !== false;
      const resolved = telemetry.resolveRequestedSessionIds(args);
      if (resolved.error) {
        return jsonToolResult("No Antigravity sessions found yet.", {
          mode: "open",
          selectedSessionIds: [],
          all: Boolean(args.all),
          includeSubagents,
          defaultSession: "",
        });
      }
      const metrics = telemetry.collectMultiSessionMetrics(resolved.ids, includeSubagents);
      const summaryText = telemetry.formatTextSummary(metrics);
      // Keep structuredContent lightweight (<100 KB) so trajectory stays well below 1 MiB.
      return jsonToolResult(summaryText, {
        mode: "open",
        selectedSessionIds: resolved.ids,
        all: Boolean(args.all),
        includeSubagents,
        defaultSession: resolved.ids[0] || "",
      });
    }

    if (name === "list_sessions") {
      const sessions = telemetry.listRootSessions();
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

    if (name === "get_session_metrics") {
      const includeSubagents = args.includeSubagents !== false;
      const resolved = telemetry.resolveRequestedSessionIds(args);
      if (resolved.error) {
        return errorToolResult(resolved.error);
      }
      const metrics = telemetry.collectMultiSessionMetrics(resolved.ids, includeSubagents);
      return jsonToolResult(telemetry.formatTextSummary(metrics), metrics);
    }

    if (name === "get_prefs") {
      const prefs = telemetry.readPrefs();
      return jsonToolResult(JSON.stringify(prefs), prefs);
    }

    if (name === "save_prefs") {
      if (args.lang !== undefined && !VALID_LANGS.has(args.lang)) {
        return errorToolResult("Invalid lang; expected auto, zh, or en");
      }
      if (args.theme !== undefined && !VALID_THEMES.has(args.theme)) {
        return errorToolResult("Invalid theme; expected auto, dark, or light");
      }
      const prefs = telemetry.writePrefs({ lang: args.lang, theme: args.theme });
      return jsonToolResult(JSON.stringify({ ok: true, prefs }), { ok: true, prefs });
    }

    return errorToolResult(`Unknown tool: ${name}`);
  } catch (err) {
    return errorToolResult(String(err?.message || err));
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
