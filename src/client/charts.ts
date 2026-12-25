import type { MultiSessionMetrics, TimelineMetric } from "../types.ts";
import {
  chooseBucketSec,
  esc,
  fmtAxisTime,
  fmtCompact,
  fmtNum,
  fmtTooltipTime,
  isMultiDaySpan,
  modelColor,
} from "./format.ts";
import type { TranslationPack } from "./i18n.ts";

export interface ChartPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ChartCallbacks {
  pack: () => TranslationPack;
  getEffectiveRange: (data: MultiSessionMetrics) => { start: number; end: number } | null;
  onResetToday: () => void;
  onZoom: (factor: number, anchorTs: number) => void;
  onBrushRange: (start: number, end: number) => void;
  showTip: (e: MouseEvent, html: string) => void;
  hideTip: () => void;
}

function attachChartInteractions(
  svg: SVGSVGElement | null,
  W: number,
  pad: ChartPadding,
  viewStart: number,
  viewEnd: number,
  ch: number,
  cb: ChartCallbacks
): void {
  if (!svg) return;
  const cw = W - pad.left - pad.right;
  const span = Math.max(1, viewEnd - viewStart);

  const clientXToSvgX = (clientX: number): number => {
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return pad.left;
    const rawX = ((clientX - rect.left) / rect.width) * W;
    return Math.max(pad.left, Math.min(W - pad.right, rawX));
  };

  const svgXToTs = (x: number): number => viewStart + ((x - pad.left) / cw) * span;

  svg.addEventListener("dblclick", (e) => {
    e.preventDefault();
    cb.hideTip();
    cb.onResetToday();
  });

  svg.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      cb.hideTip();
      const anchorX = clientXToSvgX(e.clientX);
      const anchorTs = svgXToTs(anchorX);
      cb.onZoom(e.deltaY < 0 ? 0.7 : 1.4, anchorTs);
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

    const onMove = (ev: MouseEvent): void => {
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

    const onUp = (ev: MouseEvent): void => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      brushRect.remove();
      brushLabel.remove();
      curX = clientXToSvgX(ev.clientX);
      const x1 = Math.min(startX, curX);
      const x2 = Math.max(startX, curX);
      if (x2 - x1 >= 6) {
        cb.onBrushRange(svgXToTs(x1), svgXToTs(x2));
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });
}

export function renderTimelineChart(
  box: HTMLElement,
  legendBox: HTMLElement,
  metric: TimelineMetric,
  data: MultiSessionMetrics,
  cb: ChartCallbacks
): void {
  const tr = cb.pack();
  const allPts = data.callSeries || [];
  const eff = cb.getEffectiveRange(data);

  const models = data.byModel.map((m) => m.model);
  legendBox.innerHTML = models
    .map(
      (m) =>
        `<span class="legend-item"><span class="legend-swatch" style="background:${modelColor(m)}"></span>${esc(m)}</span>`
    )
    .join("");

  if (!eff || allPts.length === 0) {
    box.innerHTML = `<div style="color:var(--tud-muted);padding:34px 12px;text-align:center;">${esc(tr.noTimelineData)}</div>`;
    return;
  }

  const viewStart = eff.start;
  const viewEnd = eff.end;
  const span = Math.max(1, viewEnd - viewStart);
  const useServerBuckets =
    Array.isArray(data.timelineBuckets) &&
    data.timelineBuckets.length > 0 &&
    (!data.appliedRange ||
      (Math.abs(viewStart - data.appliedRange.startTs) < 5 &&
        Math.abs(viewEnd - data.appliedRange.endTs) < 5));
  const bucketSec = useServerBuckets
    ? data.timelineBucketSec || chooseBucketSec(span)
    : chooseBucketSec(span);
  const multi = isMultiDaySpan(viewStart, viewEnd);
  const pts = allPts.filter((p) => p.ts >= viewStart && p.ts <= viewEnd);

  const W = 620;
  const H = 175;
  const pad: ChartPadding = { top: 10, right: 12, bottom: 24, left: 48 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  if (!useServerBuckets && pts.length === 0) {
    box.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--tud-muted)" font-size="11.5">${esc(tr.noTimelineData)}</text></svg>`;
    attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch, cb);
    return;
  }

  let buckets: Array<{ ts: number; byModel: Record<string, number> }> = [];
  if (useServerBuckets) {
    const valIdx = metric === "outputTokens" ? 2 : metric === "nonCachedTokens" ? 1 : 0;
    buckets = data.timelineBuckets.map((b) => {
      const byModel: Record<string, number> = {};
      for (const [m, arr] of Object.entries(b.byModel || {})) {
        byModel[m] = Array.isArray(arr) ? (arr[valIdx] ?? 0) : 0;
      }
      return { ts: b.ts, byModel };
    });
  } else {
    const bucketMap = new Map<number, Record<string, number>>();
    for (const p of pts) {
      const bTs = Math.floor(p.ts / bucketSec) * bucketSec;
      let slot = bucketMap.get(bTs);
      if (!slot) {
        slot = {};
        bucketMap.set(bTs, slot);
      }
      const val =
        metric === "outputTokens"
          ? p.out
          : metric === "nonCachedTokens"
            ? p.input + p.out
            : p.input + p.cacheRead + p.out;
      slot[p.model] = (slot[p.model] || 0) + val;
    }
    buckets = [...bucketMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([ts, byModel]) => ({ ts, byModel }));
  }

  const totals = buckets.map((b) => models.reduce((acc, m) => acc + (b.byModel[m] || 0), 0));
  const maxVal = Math.max(10, ...totals);
  const barW = Math.max(3, Math.min(26, (bucketSec / span) * cw - 1.5));

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="overflow:visible;">`;
  for (let g = 0; g <= 4; g++) {
    const y = pad.top + (ch * g) / 4;
    const val = maxVal * (1 - g / 4);
    svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--tud-border)" stroke-dasharray="3 3" />`;
    svg += `<text x="${pad.left - 6}" y="${y + 3.5}" text-anchor="end" fill="var(--tud-muted)" font-size="10" font-family="monospace">${fmtCompact(val)}</text>`;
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
    svg += `<text x="${x.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="var(--tud-muted)" font-size="10" font-family="monospace">${esc(fmtAxisTime(ts, span, multi))}</text>`;
  }

  svg += `</svg>`;
  box.innerHTML = svg;

  box.querySelectorAll<SVGRectElement>(".tbar").forEach((node) => {
    node.addEventListener("mousemove", (e) =>
      cb.showTip(e, node.getAttribute("data-tip") || "")
    );
    node.addEventListener("mouseleave", cb.hideTip);
  });
  attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch, cb);
}

export function renderLatencyChart(
  box: HTMLElement,
  data: MultiSessionMetrics,
  cb: ChartCallbacks
): void {
  const tr = cb.pack();
  const allPts = data.callSeries || [];
  const eff = cb.getEffectiveRange(data);
  if (!eff || allPts.length === 0) {
    box.innerHTML = `<div style="color:var(--tud-muted);padding:34px 12px;text-align:center;">${esc(tr.noLatencyData)}</div>`;
    return;
  }

  const viewStart = eff.start;
  const viewEnd = eff.end;
  const span = Math.max(1, viewEnd - viewStart);
  const multi = isMultiDaySpan(viewStart, viewEnd);
  const pts = allPts.filter((p) => p.ts >= viewStart && p.ts <= viewEnd);

  const W = 620;
  const H = 175;
  const pad: ChartPadding = { top: 10, right: 12, bottom: 24, left: 40 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  if (pts.length === 0) {
    box.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--tud-muted)" font-size="11.5">${esc(tr.noLatencyData)}</text></svg>`;
    attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch, cb);
    return;
  }

  const maxDur = Math.max(10, ...pts.map((p) => p.dur));

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}">`;
  for (let g = 0; g <= 4; g++) {
    const y = pad.top + (ch * g) / 4;
    const val = maxDur * (1 - g / 4);
    svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--tud-border)" stroke-dasharray="3 3" />`;
    svg += `<text x="${pad.left - 6}" y="${y + 3.5}" text-anchor="end" fill="var(--tud-muted)" font-size="10" font-family="monospace">${val.toFixed(0)}s</text>`;
  }

  for (const p of pts) {
    const x = pad.left + ((p.ts - viewStart) / span) * cw;
    const y = pad.top + ch - (p.dur / maxDur) * ch;
    const tip = tr.tipDot(p, fmtTooltipTime(p.ts, multi), data.isMulti);
    svg += `<circle class="cdot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${modelColor(p.model)}" fill-opacity="0.84" stroke="var(--tud-bg)" stroke-width="0.7" data-tip="${esc(tip)}"></circle>`;
  }

  for (let i = 0; i <= 4; i++) {
    const ts = viewStart + (span * i) / 4;
    const x = pad.left + (cw * i) / 4;
    svg += `<text x="${x.toFixed(1)}" y="${H - 5}" text-anchor="middle" fill="var(--tud-muted)" font-size="10" font-family="monospace">${esc(fmtAxisTime(ts, span, multi))}</text>`;
  }

  svg += `</svg>`;
  box.innerHTML = svg;

  box.querySelectorAll<SVGCircleElement>(".cdot").forEach((node) => {
    node.addEventListener("mousemove", (e) =>
      cb.showTip(e, (node.getAttribute("data-tip") || "").replace(/\n/g, "<br>"))
    );
    node.addEventListener("mouseleave", cb.hideTip);
  });
  attachChartInteractions(box.querySelector("svg"), W, pad, viewStart, viewEnd, ch, cb);
}
