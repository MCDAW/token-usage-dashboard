import type { ResolvedLang } from "../types.ts";

const MODEL_PALETTE: readonly string[] = [
  "#38bdf8",
  "#f59e0b",
  "#c084fc",
  "#34d399",
  "#fb7185",
  "#a78bfa",
  "#2dd4bf",
  "#facc15",
];

export function modelColor(m: string | null | undefined): string {
  if (!m) return "#94a3b8";
  const s = String(m).toLowerCase();
  if (s.includes("opus")) return "#f59e0b";
  if (s.includes("xhigh") || s.includes("ultra")) return "#c084fc";
  if (s.includes("high") || s.includes("pro") || s.includes("sonnet")) return "#22d3ee";
  if (s.includes("flash") || s.includes("lite") || s.includes("haiku")) return "#34d399";
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
  return MODEL_PALETTE[Math.abs(hash) % MODEL_PALETTE.length] ?? "#94a3b8";
}

export function modelBadgeClass(m: string | null | undefined): string {
  if (!m) return "badge-other";
  const s = String(m).toLowerCase();
  if (s.includes("opus")) return "badge-opus";
  if (s.includes("xhigh") || s.includes("ultra")) return "badge-xhigh";
  if (s.includes("high") || s.includes("pro") || s.includes("sonnet")) return "badge-high";
  if (s.includes("flash") || s.includes("lite") || s.includes("haiku")) return "badge-hydro";
  return "badge-other";
}

export function fmtNum(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "-";
  return Math.round(n).toLocaleString("en-US");
}

export function fmtCompact(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "-";
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

export function fmtDur(sec: number | null | undefined): string {
  if (sec == null || Number.isNaN(sec)) return "-";
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function fmtTime(sec: number | null | undefined, lang: ResolvedLang): string {
  if (!sec) return "-";
  const locale = lang === "zh" ? "zh-CN" : "en-US";
  return new Date(sec * 1000).toLocaleTimeString(locale, { hour12: false });
}

export function fmtShortDateTime(sec: number | null | undefined): string {
  if (!sec) return "-";
  const d = new Date(sec * 1000);
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function esc(str: unknown): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function chooseBucketSec(spanSec: number): number {
  if (spanSec <= 600) return 15;
  if (spanSec <= 1800) return 30;
  if (spanSec <= 7200) return 60;
  if (spanSec <= 28800) return 300;
  if (spanSec <= 86400) return 900;
  if (spanSec <= 259200) return 3600;
  return 21600;
}

export function fmtBucketLabel(sec: number): string {
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${sec / 60}m`;
  return `${sec / 3600}h`;
}

export function isMultiDaySpan(startSec: number, endSec: number): boolean {
  const d1 = new Date(startSec * 1000);
  const d2 = new Date(endSec * 1000);
  return (
    d1.getFullYear() !== d2.getFullYear() ||
    d1.getMonth() !== d2.getMonth() ||
    d1.getDate() !== d2.getDate()
  );
}

export function fmtAxisTime(sec: number, spanSec: number, multiDay: boolean): string {
  const d = new Date(sec * 1000);
  const hhmm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (multiDay) return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hhmm}`;
  if (spanSec <= 300) return `${hhmm}:${pad2(d.getSeconds())}`;
  return hhmm;
}

export function fmtTooltipTime(sec: number | null | undefined, multiDay: boolean): string {
  if (!sec) return "-";
  const d = new Date(sec * 1000);
  const tStr = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  return multiDay ? `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${tStr}` : tStr;
}

export function tsToLocalInputValue(sec: number): string {
  if (!Number.isFinite(sec)) return "";
  const d = new Date(sec * 1000);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

export function localInputValueToTs(val: string): number {
  if (!val) return NaN;
  const ms = Date.parse(val);
  return Number.isFinite(ms) ? ms / 1000 : NaN;
}

export function getLocalTodayStartSec(): number {
  const now = new Date();
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );
  return Math.floor(midnight.getTime() / 1000);
}
