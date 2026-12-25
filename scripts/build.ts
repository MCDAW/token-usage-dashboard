import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");

fs.mkdirSync(DIST_DIR, { recursive: true });

// 1. Bundle Node.js stdio MCP server into zero-dependency dist/mcp-server.mjs
await esbuild.build({
  entryPoints: [path.join(ROOT, "src", "mcp-server.ts")],
  outfile: path.join(DIST_DIR, "mcp-server.mjs"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  external: ["node:*"],
  banner: {
    js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
  },
  logLevel: "info",
});

// 2. Bundle browser MCP App client TS and inline into single-file dist/app.html
const clientResult = await esbuild.build({
  entryPoints: [path.join(ROOT, "src", "client", "app.ts")],
  bundle: true,
  platform: "browser",
  format: "iife",
  target: "es2022",
  write: false,
  minify: false,
  logLevel: "info",
});

const bundledOutput = clientResult.outputFiles[0];
if (!bundledOutput) {
  throw new Error("esbuild produced no output for src/client/app.ts");
}

const jsCode = bundledOutput.text.replace(/<\/script>/gi, "<\\/script>");
const templatePath = path.join(ROOT, "src", "app.template.html");
const template = fs.readFileSync(templatePath, "utf8");
const placeholder = "/*__APP_BUNDLE__*/";
if (!template.includes(placeholder)) {
  throw new Error(`Placeholder ${placeholder} missing in ${templatePath}`);
}

const finalHtml = template.replace(placeholder, () => jsCode);
const appHtmlPath = path.join(DIST_DIR, "app.html");
fs.writeFileSync(appHtmlPath, finalHtml, "utf8");

const serverSize = fs.statSync(path.join(DIST_DIR, "mcp-server.mjs")).size;
const htmlSize = fs.statSync(appHtmlPath).size;
console.log(`Built dist/mcp-server.mjs (${(serverSize / 1024).toFixed(1)} KB)`);
console.log(`Built dist/app.html (${(htmlSize / 1024).toFixed(1)} KB)`);

if (htmlSize >= 10 * 1024 * 1024) {
  throw new Error("dist/app.html exceeds Antigravity 10 MiB limit");
}
