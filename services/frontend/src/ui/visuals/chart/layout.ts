import {
  flag,
  list,
  number,
  parseTone,
  point2,
  records,
  type Tone,
  text,
} from "~/ui/visuals/shared";
import { compile, type Evaluator } from "./formula";

export type ChartKind = "function" | "line" | "bar";

export type ChartControl = {
  name: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
};

type SeriesSpec = {
  id: string;
  label: string;
  color: Tone;
  dashed: boolean;
  area: boolean;
  scatter: boolean;
  points: Array<[number, number]>;
  evaluate: Evaluator | null;
};

type BarSpec = {
  id: string;
  label: string;
  value: number;
  color: Tone;
  note?: string;
};

type MarkerSpec = {
  id: string;
  x: number;
  y: number;
  label: string;
  color: Tone;
  hollow: boolean;
};

type GuideSpec = {
  id: string;
  axis: "x" | "y";
  value: number;
  label?: string;
  dashed: boolean;
};

type ShadedSpec = {
  id: string;
  from: number;
  to: number;
  series: number;
  label?: string;
  color?: Tone;
};

export type ChartSpec = {
  title?: string;
  alt?: string;
  xLabel?: string;
  yLabel?: string;
  xRange?: [number, number];
  yRange?: [number, number];
  grid: boolean;
  kind: ChartKind;
  controls: ChartControl[];
  series: SeriesSpec[];
  bars: BarSpec[];
  markers: MarkerSpec[];
  guides: GuideSpec[];
  shaded: ShadedSpec[];
};

export type PlotBox = {
  width: number;
  height: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  plotWidth: number;
  plotHeight: number;
};

export type SamplePoint = { id: string; x: number; y: number; sx: number; sy: number };

export type PlottedSeries = {
  id: string;
  label: string;
  color: Tone;
  dashed: boolean;
  area: boolean;
  scatter: boolean;
  linePath: string;
  areaPath: string;
  samples: SamplePoint[];
  discrete: boolean;
  evaluate: Evaluator | null;
};

export type PlottedBar = BarSpec & {
  x: number;
  y: number;
  width: number;
  height: number;
  labelX: number;
};

export type PlottedMarker = MarkerSpec & { sx: number; sy: number };

export type PlottedGuide = GuideSpec & { pos: number };

export type PlottedShadedEdge = {
  side: "from" | "to";
  x: number;
  y1: number;
  y2: number;
};

export type PlottedShaded = {
  id: string;
  from: number;
  to: number;
  series: number;
  label?: string;
  color: Tone;
  path: string;
  edges: PlottedShadedEdge[];
  labelX: number;
  labelY: number;
};

export type ChartLayout = {
  kind: ChartKind;
  empty: boolean;
  box: PlotBox;
  xDomain: [number, number];
  yDomain: [number, number];
  xTicks: number[];
  yTicks: number[];
  series: PlottedSeries[];
  bars: PlottedBar[];
  markers: PlottedMarker[];
  guides: PlottedGuide[];
  shaded: PlottedShaded[];
  mapX: (x: number) => number;
  mapY: (y: number) => number;
  invertX: (sx: number) => number;
};

const palette: Tone[] = ["accent", "area", "success", "warning", "danger", "ink"];
const validId = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const blockedNames = new Set(["constructor", "__proto__", "prototype"]);
const sampleCount = 180;

export function parseChart(item: Record<string, unknown>): ChartSpec {
  const controls = parseControls(item.controls);
  const series = parseSeries(item.series);
  const bars = parseBars(item.bars);
  const markers = parseMarkers(item.markers);
  const guides = parseGuides(item.guides);
  const shaded = parseShaded(item.shaded);
  const kind = resolveKind(item.kind, series, bars);

  return {
    title: text(item.title),
    alt: text(item.alt),
    xLabel: text(item.xLabel),
    yLabel: text(item.yLabel),
    xRange: parseRange(item.xRange),
    yRange: parseRange(item.yRange),
    grid: flag(item.grid) ?? true,
    kind,
    controls,
    series,
    bars,
    markers,
    guides,
    shaded,
  };
}

export function initialVars(controls: ChartControl[]): Record<string, number> {
  const vars: Record<string, number> = Object.create(null);

  for (const control of controls) {
    if (!blockedNames.has(control.name)) {
      vars[control.name] = control.value;
    }
  }

  return vars;
}

export function readVar(
  vars: Record<string, number>,
  name: string,
  fallback: number,
): number {
  return Object.hasOwn(vars, name) && Number.isFinite(vars[name])
    ? vars[name]
    : fallback;
}

export function withVar(
  vars: Record<string, number>,
  name: string,
  value: number,
): Record<string, number> {
  const next: Record<string, number> = Object.create(null);

  for (const key of Object.keys(vars)) {
    if (!blockedNames.has(key)) {
      next[key] = vars[key];
    }
  }

  if (!blockedNames.has(name)) {
    next[name] = value;
  }

  return next;
}

export function computeChart(
  spec: ChartSpec,
  vars: Record<string, number>,
): ChartLayout {
  const box = makeBox(spec);

  return spec.kind === "bar" ? layoutBars(spec, box) : layoutCurves(spec, vars, box);
}

function resolveKind(raw: unknown, series: SeriesSpec[], bars: BarSpec[]): ChartKind {
  if (raw === "function" || raw === "line" || raw === "bar") {
    return raw;
  }

  if (bars.length > 0) {
    return "bar";
  }

  return series.some((entry) => entry.evaluate !== null) ? "function" : "line";
}

function parseRange(value: unknown): [number, number] | undefined {
  const pair = point2(value);

  return pair && pair[0] < pair[1] ? pair : undefined;
}

function parseControls(raw: unknown): ChartControl[] {
  const controls: ChartControl[] = [];
  const seen = new Set<string>();

  for (const entry of records(raw)) {
    const name = text(entry.name);
    const min = number(entry.min);
    const max = number(entry.max);

    if (
      !name ||
      !validId.test(name) ||
      blockedNames.has(name) ||
      seen.has(name) ||
      min === undefined ||
      max === undefined ||
      min >= max
    ) {
      continue;
    }

    seen.add(name);

    const rawStep = number(entry.step);
    const step =
      rawStep && rawStep > 0 ? rawStep : Number(((max - min) / 100).toPrecision(2));
    const value = clamp(number(entry.value) ?? (min + max) / 2, min, max);

    controls.push({
      name,
      label: text(entry.label) ?? name,
      min,
      max,
      step,
      value,
      unit: text(entry.unit),
    });
  }

  return controls;
}

function parseSeries(raw: unknown): SeriesSpec[] {
  const result: SeriesSpec[] = [];

  for (const [index, entry] of records(raw).entries()) {
    const expr = text(entry.expression);
    const evaluate = expr ? compile(expr) : null;
    const points = list(entry.points, point2);

    if (!evaluate && points.length === 0) {
      continue;
    }

    result.push({
      id: `series-${index}`,
      label: text(entry.label) ?? `Série ${index + 1}`,
      color: parseTone(entry.color ?? entry.tone, palette[index % palette.length]),
      dashed: flag(entry.dashed) ?? false,
      area: flag(entry.area) ?? false,
      scatter: flag(entry.scatter) ?? false,
      points,
      evaluate,
    });
  }

  return result;
}

function parseBars(raw: unknown): BarSpec[] {
  const result: BarSpec[] = [];

  for (const [index, entry] of records(raw).entries()) {
    const label = text(entry.label);
    const value = number(entry.value);

    if (!label || value === undefined) {
      continue;
    }

    result.push({
      id: `bar-${index}`,
      label,
      value,
      color: parseTone(entry.color ?? entry.tone, "accent"),
      note: text(entry.note),
    });
  }

  return result;
}

function parseMarkers(raw: unknown): MarkerSpec[] {
  const result: MarkerSpec[] = [];

  for (const [index, entry] of records(raw).entries()) {
    const x = number(entry.x);
    const y = number(entry.y);
    const label = text(entry.label);

    if (x === undefined || y === undefined || !label) {
      continue;
    }

    result.push({
      id: `marker-${index}`,
      x,
      y,
      label,
      color: parseTone(entry.color ?? entry.tone, "accent"),
      hollow: flag(entry.hollow) ?? false,
    });
  }

  return result;
}

function parseGuides(raw: unknown): GuideSpec[] {
  const result: GuideSpec[] = [];

  for (const [index, entry] of records(raw).entries()) {
    const axis = entry.axis === "x" || entry.axis === "y" ? entry.axis : undefined;
    const value = number(entry.value);

    if (!axis || value === undefined) {
      continue;
    }

    result.push({
      id: `guide-${index}`,
      axis,
      value,
      label: text(entry.label),
      dashed: flag(entry.dashed) ?? true,
    });
  }

  return result;
}

function parseShaded(raw: unknown): ShadedSpec[] {
  const result: ShadedSpec[] = [];

  for (const [index, entry] of records(raw).entries()) {
    const from = number(entry.from);
    const to = number(entry.to);

    if (from === undefined || to === undefined || from === to) {
      continue;
    }

    const rawSeries = number(entry.series);
    const series =
      rawSeries !== undefined && rawSeries >= 0 ? Math.trunc(rawSeries) : 0;
    const rawColor = entry.color ?? entry.tone;

    result.push({
      id: `shaded-${index}`,
      from: Math.min(from, to),
      to: Math.max(from, to),
      series,
      label: text(entry.label),
      color: rawColor !== undefined ? parseTone(rawColor) : undefined,
    });
  }

  return result;
}

function makeBox(spec: ChartSpec): PlotBox {
  const width = 640;
  const height = 340;
  const left = spec.yLabel ? 64 : 52;
  const right = 24;
  const top = 24;
  const bottom = spec.kind === "bar" ? (spec.xLabel ? 58 : 42) : spec.xLabel ? 54 : 38;

  return {
    width,
    height,
    left,
    top,
    right: width - right,
    bottom: height - bottom,
    plotWidth: width - left - right,
    plotHeight: height - top - bottom,
  };
}

function makeMapper(domain: [number, number], start: number, end: number) {
  const span = domain[1] - domain[0] || 1;

  return (value: number) => start + ((value - domain[0]) / span) * (end - start);
}

function layoutBars(spec: ChartSpec, box: PlotBox): ChartLayout {
  if (spec.bars.length === 0) {
    return emptyLayout("bar", box);
  }

  const yDomain = spec.yRange ?? deriveBarDomain(spec.bars, spec.guides);
  const mapY = makeMapper(yDomain, box.bottom, box.top);
  const mapX = makeMapper([0, spec.bars.length], box.left, box.right);
  const zeroY = mapY(0);
  const slot = box.plotWidth / spec.bars.length;
  const barWidth = Math.min(56, Math.max(12, slot * 0.62));
  const bars = spec.bars.map((bar, index) => {
    const rawY = mapY(bar.value);

    return {
      ...bar,
      x: box.left + index * slot + (slot - barWidth) / 2,
      y: bar.value >= 0 ? rawY : zeroY,
      width: barWidth,
      height: Math.max(1, Math.abs(zeroY - rawY)),
      labelX: box.left + (index + 0.5) * slot,
    };
  });
  const guides = spec.guides
    .filter((guide) => guide.axis === "y" && inside(guide.value, yDomain))
    .map((guide) => ({ ...guide, pos: mapY(guide.value) }));

  return {
    kind: "bar",
    empty: false,
    box,
    xDomain: [0, spec.bars.length],
    yDomain,
    xTicks: [],
    yTicks: niceTicks(yDomain[0], yDomain[1], 5),
    series: [],
    bars,
    markers: [],
    guides,
    shaded: [],
    mapX,
    mapY,
    invertX: (sx) => ((sx - box.left) / box.plotWidth) * spec.bars.length,
  };
}

function layoutCurves(
  spec: ChartSpec,
  vars: Record<string, number>,
  box: PlotBox,
): ChartLayout {
  if (spec.series.length === 0) {
    return emptyLayout(spec.kind, box);
  }

  const xDomain = spec.xRange ?? deriveXDomain(spec);
  const sampled = spec.series.map((series) => sampleSeries(series, vars, xDomain));
  const yDomain = spec.yRange ?? deriveCurveDomain(spec, sampled);
  const mapX = makeMapper(xDomain, box.left, box.right);
  const mapY = makeMapper(yDomain, box.bottom, box.top);
  const invertX = (sx: number) =>
    xDomain[0] + ((sx - box.left) / box.plotWidth) * (xDomain[1] - xDomain[0]);
  const series = sampled.map((entry) =>
    buildPlottedSeries(entry, vars, yDomain, box, mapX, mapY),
  );
  const markers = spec.markers
    .filter((marker) => inside(marker.x, xDomain) && inside(marker.y, yDomain))
    .map((marker) => ({ ...marker, sx: mapX(marker.x), sy: mapY(marker.y) }));
  const guides = spec.guides
    .filter((guide) =>
      guide.axis === "x" ? inside(guide.value, xDomain) : inside(guide.value, yDomain),
    )
    .map((guide) => ({
      ...guide,
      pos: guide.axis === "x" ? mapX(guide.value) : mapY(guide.value),
    }));
  const shaded = spec.shaded
    .map((entry) =>
      buildPlottedShaded(entry, spec.series, vars, xDomain, yDomain, box, mapX, mapY),
    )
    .filter((entry): entry is PlottedShaded => entry !== null);

  return {
    kind: spec.kind,
    empty: false,
    box,
    xDomain,
    yDomain,
    xTicks: niceTicks(xDomain[0], xDomain[1], 6),
    yTicks: niceTicks(yDomain[0], yDomain[1], 5),
    series,
    bars: [],
    markers,
    guides,
    shaded,
    mapX,
    mapY,
    invertX,
  };
}

function emptyLayout(kind: ChartKind, box: PlotBox): ChartLayout {
  return {
    kind,
    empty: true,
    box,
    xDomain: [-5, 5],
    yDomain: [-5, 5],
    xTicks: [],
    yTicks: [],
    series: [],
    bars: [],
    markers: [],
    guides: [],
    shaded: [],
    mapX: () => box.left,
    mapY: () => box.bottom,
    invertX: () => 0,
  };
}

function deriveBarDomain(bars: BarSpec[], guides: GuideSpec[]): [number, number] {
  const values = [
    0,
    ...bars.map((bar) => bar.value),
    ...guides.filter((guide) => guide.axis === "y").map((guide) => guide.value),
  ];
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);

  if (minVal === 0 && maxVal === 0) {
    return [0, 1];
  }

  const pad = (maxVal - minVal) * 0.1;

  return [minVal < 0 ? minVal - pad : 0, maxVal > 0 ? maxVal + pad : 0];
}

function deriveXDomain(spec: ChartSpec): [number, number] {
  const xs = [
    ...spec.series.flatMap((entry) => entry.points.map(([x]) => x)),
    ...spec.markers.map((marker) => marker.x),
    ...spec.guides.filter((guide) => guide.axis === "x").map((guide) => guide.value),
  ];

  if (xs.length === 0) {
    if (spec.shaded.length === 0) {
      return [-5, 5];
    }

    const lo = Math.min(-5, ...spec.shaded.map((entry) => entry.from));
    const hi = Math.max(5, ...spec.shaded.map((entry) => entry.to));

    return [lo, hi];
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);

  return minX === maxX ? [minX - 1, maxX + 1] : [minX, maxX];
}

type SampledEntry = { spec: SeriesSpec; raw: Array<{ x: number; y: number }> };

function sampleSeries(
  spec: SeriesSpec,
  vars: Record<string, number>,
  xDomain: [number, number],
): SampledEntry {
  const evaluate = spec.evaluate;

  if (!evaluate) {
    return { spec, raw: spec.points.map(([x, y]) => ({ x, y })) };
  }

  const raw: Array<{ x: number; y: number }> = [];
  const span = xDomain[1] - xDomain[0];
  const scope = withVar(vars, "x", xDomain[0]);

  for (let index = 0; index < sampleCount; index += 1) {
    const x = xDomain[0] + (index / (sampleCount - 1)) * span;

    scope.x = x;
    raw.push({ x, y: evaluate(scope) });
  }

  return { spec, raw };
}

function deriveCurveDomain(spec: ChartSpec, sampled: SampledEntry[]): [number, number] {
  const exprYs: number[] = [];
  const anchorYs: number[] = [
    ...spec.markers.map((marker) => marker.y),
    ...spec.guides.filter((guide) => guide.axis === "y").map((guide) => guide.value),
  ];

  for (const entry of sampled) {
    const target = entry.spec.evaluate ? exprYs : anchorYs;

    for (const point of entry.raw) {
      if (Number.isFinite(point.y)) {
        target.push(point.y);
      }
    }
  }

  const bounds = robustBounds(exprYs);

  if (anchorYs.length > 0) {
    const aMin = Math.min(...anchorYs);
    const aMax = Math.max(...anchorYs);

    return bounds
      ? padCurveDomain(Math.min(bounds[0], aMin), Math.max(bounds[1], aMax))
      : padCurveDomain(aMin, aMax);
  }

  return bounds ? padCurveDomain(bounds[0], bounds[1]) : [-5, 5];
}

function robustBounds(values: number[]): [number, number] | null {
  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const rawMin = sorted[0];
  const rawMax = sorted[sorted.length - 1];
  const pSpan = quantile(sorted, 0.9) - quantile(sorted, 0.1);

  if (rawMax - rawMin <= Math.max(1e-9, pSpan * 6)) {
    return [rawMin, rawMax];
  }

  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const spread = Math.max(q3 - q1, pSpan * 0.5, 1);

  return [Math.max(rawMin, q1 - 3 * spread), Math.min(rawMax, q3 + 3 * spread)];
}

function quantile(sorted: number[], ratio: number): number {
  const pos = (sorted.length - 1) * ratio;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);

  return lo === hi ? sorted[lo] : sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function padCurveDomain(min: number, max: number): [number, number] {
  if (min === max) {
    const pad = min === 0 ? 1 : Math.max(Math.abs(min) * 0.2, 1);

    return [min - pad, max + pad];
  }

  const span = max - min;
  const pad = span * 0.1;
  const lo = min >= 0 && min <= span * 0.25 ? 0 : min - pad;
  const hi = max <= 0 && -max <= span * 0.25 ? 0 : max + pad;

  return [lo, hi];
}

function buildPlottedSeries(
  entry: SampledEntry,
  vars: Record<string, number>,
  yDomain: [number, number],
  box: PlotBox,
  mapX: (x: number) => number,
  mapY: (y: number) => number,
): PlottedSeries {
  const isScatter = entry.spec.scatter && !entry.spec.evaluate;
  const segments: SamplePoint[][] = [];
  const samples: SamplePoint[] = [];
  const ySpan = yDomain[1] - yDomain[0] || 1;
  const minBound = box.top - box.plotHeight * 2;
  const maxBound = box.bottom + box.plotHeight * 2;
  let current: SamplePoint[] = [];
  let prevRaw: { x: number; y: number } | null = null;

  for (const [index, point] of entry.raw.entries()) {
    if (!Number.isFinite(point.y)) {
      pushSegment(segments, current);
      current = [];
      prevRaw = null;
      continue;
    }

    const sx = mapX(point.x);
    const sy = clamp(mapY(point.y), minBound, maxBound);
    const plotted = { id: `${entry.spec.id}-${index}`, x: point.x, y: point.y, sx, sy };

    samples.push(plotted);

    if (
      prevRaw &&
      entry.spec.evaluate &&
      hasDiscontinuity(prevRaw, point, yDomain, ySpan, entry.spec.evaluate, vars)
    ) {
      pushSegment(segments, current);
      current = [];
    }

    current.push(plotted);
    prevRaw = point;
  }

  pushSegment(segments, current);

  const baselineY = clamp(mapY(0), box.top, box.bottom);
  const lineParts: string[] = [];
  const areaParts: string[] = [];

  if (!isScatter) {
    for (const seg of segments) {
      const moves = seg.map(
        (pt, idx) => `${idx === 0 ? "M" : "L"}${pt.sx.toFixed(2)} ${pt.sy.toFixed(2)}`,
      );

      lineParts.push(moves.join(" "));

      if (entry.spec.area) {
        const first = seg[0];
        const last = seg[seg.length - 1];
        const tail = seg
          .map((pt) => `L${pt.sx.toFixed(2)} ${pt.sy.toFixed(2)}`)
          .join(" ");
        const base = baselineY.toFixed(2);

        areaParts.push(
          `M${first.sx.toFixed(2)} ${base} ${tail} L${last.sx.toFixed(2)} ${base} Z`,
        );
      }
    }
  }

  return {
    id: entry.spec.id,
    label: entry.spec.label,
    color: entry.spec.color,
    dashed: entry.spec.dashed,
    area: isScatter ? false : entry.spec.area,
    scatter: isScatter,
    linePath: lineParts.join(" "),
    areaPath: areaParts.join(" "),
    samples,
    discrete: !entry.spec.evaluate && (isScatter || entry.spec.points.length <= 24),
    evaluate: entry.spec.evaluate,
  };
}

function buildPlottedShaded(
  spec: ShadedSpec,
  seriesList: SeriesSpec[],
  vars: Record<string, number>,
  xDomain: [number, number],
  yDomain: [number, number],
  box: PlotBox,
  mapX: (x: number) => number,
  mapY: (y: number) => number,
): PlottedShaded | null {
  const target = seriesList[spec.series];

  if (!target) {
    return null;
  }

  const startX = Math.max(spec.from, xDomain[0]);
  const endX = Math.min(spec.to, xDomain[1]);

  if (startX >= endX) {
    return null;
  }

  const rawPoints = sampleShadedPoints(target, vars, startX, endX, xDomain);
  const segments = splitShadedSegments(
    rawPoints,
    target,
    vars,
    yDomain,
    box,
    mapX,
    mapY,
  );

  if (segments.length === 0) {
    return null;
  }

  const baselineY = clamp(mapY(0), box.top, box.bottom);
  const base = baselineY.toFixed(2);
  const parts: string[] = [];

  for (const seg of segments) {
    const first = seg[0];
    const last = seg[seg.length - 1];
    const tail = seg.map((pt) => `L${pt.sx.toFixed(2)} ${pt.sy.toFixed(2)}`).join(" ");

    parts.push(
      `M${first.sx.toFixed(2)} ${base} ${tail} L${last.sx.toFixed(2)} ${base} Z`,
    );
  }

  const edges = buildShadedEdges(
    spec,
    target,
    vars,
    xDomain,
    box,
    baselineY,
    mapX,
    mapY,
  );
  const midX = (startX + endX) / 2;
  const labelX = clamp(mapX(midX), box.left + 20, box.right - 20);
  const labelY = computeShadedLabelY(
    segments,
    target,
    vars,
    midX,
    baselineY,
    box,
    mapY,
  );

  return {
    id: spec.id,
    from: spec.from,
    to: spec.to,
    series: spec.series,
    label: spec.label,
    color: spec.color ?? target.color,
    path: parts.join(" "),
    edges,
    labelX,
    labelY,
  };
}

function sampleShadedPoints(
  series: SeriesSpec,
  vars: Record<string, number>,
  startX: number,
  endX: number,
  xDomain: [number, number],
): Array<{ x: number; y: number }> {
  if (!series.evaluate) {
    return clipPolyline(series.points, startX, endX);
  }

  const domainSpan = xDomain[1] - xDomain[0] || 1;
  const steps = clamp(
    Math.round(((endX - startX) / domainSpan) * sampleCount),
    24,
    120,
  );
  const raw: Array<{ x: number; y: number }> = [];
  const scope = withVar(vars, "x", startX);

  for (let index = 0; index <= steps; index += 1) {
    const x = startX + (index / steps) * (endX - startX);

    scope.x = x;
    raw.push({ x, y: series.evaluate(scope) });
  }

  return raw;
}

function splitShadedSegments(
  raw: Array<{ x: number; y: number }>,
  series: SeriesSpec,
  vars: Record<string, number>,
  yDomain: [number, number],
  box: PlotBox,
  mapX: (x: number) => number,
  mapY: (y: number) => number,
): SamplePoint[][] {
  const segments: SamplePoint[][] = [];
  const ySpan = yDomain[1] - yDomain[0] || 1;
  const minBound = box.top - box.plotHeight * 2;
  const maxBound = box.bottom + box.plotHeight * 2;
  let current: SamplePoint[] = [];
  let prevRaw: { x: number; y: number } | null = null;

  for (const [index, point] of raw.entries()) {
    if (!Number.isFinite(point.y)) {
      pushSegment(segments, current);
      current = [];
      prevRaw = null;
      continue;
    }

    const sx = mapX(point.x);
    const sy = clamp(mapY(point.y), minBound, maxBound);
    const plotted = { id: `${series.id}-sh-${index}`, x: point.x, y: point.y, sx, sy };

    if (
      prevRaw &&
      series.evaluate &&
      hasDiscontinuity(prevRaw, point, yDomain, ySpan, series.evaluate, vars)
    ) {
      pushSegment(segments, current);
      current = [];
    }

    current.push(plotted);
    prevRaw = point;
  }

  pushSegment(segments, current);

  return segments;
}

function clipPolyline(
  points: Array<[number, number]>,
  startX: number,
  endX: number,
): Array<{ x: number; y: number }> {
  const sorted = points
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
    .map(([x, y]) => ({ x, y }))
    .sort((a, b) => a.x - b.x);
  const clipped: Array<{ x: number; y: number }> = [];

  for (let index = 0; index < sorted.length - 1; index += 1) {
    const a = sorted[index];
    const b = sorted[index + 1];

    if (b.x < startX || a.x > endX) {
      continue;
    }

    if (a.x === b.x) {
      pushDistinctPoint(clipped, a);
      pushDistinctPoint(clipped, b);
      continue;
    }

    const t0 = clamp((startX - a.x) / (b.x - a.x), 0, 1);
    const t1 = clamp((endX - a.x) / (b.x - a.x), 0, 1);

    pushDistinctPoint(clipped, {
      x: a.x + (b.x - a.x) * t0,
      y: a.y + (b.y - a.y) * t0,
    });
    pushDistinctPoint(clipped, {
      x: a.x + (b.x - a.x) * t1,
      y: a.y + (b.y - a.y) * t1,
    });
  }

  return clipped;
}

function pushDistinctPoint(
  target: Array<{ x: number; y: number }>,
  point: { x: number; y: number },
) {
  const last = target[target.length - 1];

  if (last && Math.abs(last.x - point.x) < 1e-9 && Math.abs(last.y - point.y) < 1e-9) {
    return;
  }

  target.push(point);
}

function buildShadedEdges(
  spec: ShadedSpec,
  series: SeriesSpec,
  vars: Record<string, number>,
  xDomain: [number, number],
  box: PlotBox,
  baselineY: number,
  mapX: (x: number) => number,
  mapY: (y: number) => number,
): PlottedShadedEdge[] {
  const edges: PlottedShadedEdge[] = [];
  const bounds: Array<{ side: "from" | "to"; x: number }> = [
    { side: "from", x: spec.from },
    { side: "to", x: spec.to },
  ];

  for (const boundary of bounds) {
    if (!inside(boundary.x, xDomain)) {
      continue;
    }

    const y = evaluateSeriesAt(series, vars, boundary.x);

    if (y === null) {
      continue;
    }

    edges.push({
      side: boundary.side,
      x: mapX(boundary.x),
      y1: baselineY,
      y2: clamp(mapY(y), box.top, box.bottom),
    });
  }

  return edges;
}

function evaluateSeriesAt(
  series: SeriesSpec,
  vars: Record<string, number>,
  x: number,
): number | null {
  if (series.evaluate) {
    const y = series.evaluate(withVar(vars, "x", x));

    return Number.isFinite(y) ? y : null;
  }

  const sorted = series.points
    .filter(([px, py]) => Number.isFinite(px) && Number.isFinite(py))
    .sort((a, b) => a[0] - b[0]);

  for (const [px, py] of sorted) {
    if (Math.abs(px - x) < 1e-9) {
      return py;
    }
  }

  for (let index = 0; index < sorted.length - 1; index += 1) {
    const [x0, y0] = sorted[index];
    const [x1, y1] = sorted[index + 1];

    if (x >= x0 && x <= x1 && x1 > x0) {
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }

  return null;
}

function computeShadedLabelY(
  segments: SamplePoint[][],
  series: SeriesSpec,
  vars: Record<string, number>,
  midX: number,
  baselineY: number,
  box: PlotBox,
  mapY: (y: number) => number,
): number {
  const midY = evaluateSeriesAt(series, vars, midX);

  if (midY !== null) {
    const refSy = clamp(mapY(midY), box.top, box.bottom);

    if (Math.abs(refSy - baselineY) >= 18) {
      return clamp((baselineY + refSy) / 2, box.top + 14, box.bottom - 10);
    }
  }

  const points = segments.flat();
  let sumSy = 0;
  let peakSy = baselineY;

  for (const pt of points) {
    const clampedSy = clamp(pt.sy, box.top, box.bottom);

    sumSy += clampedSy;

    if (Math.abs(clampedSy - baselineY) > Math.abs(peakSy - baselineY)) {
      peakSy = clampedSy;
    }
  }

  const avgSy = points.length > 0 ? sumSy / points.length : baselineY;
  const chosenSy =
    Math.abs(avgSy - baselineY) >= 18
      ? (baselineY + avgSy) / 2
      : Math.abs(peakSy - baselineY) >= 12
        ? (baselineY + peakSy) / 2
        : baselineY - 14;

  return clamp(chosenSy, box.top + 14, box.bottom - 10);
}

function hasDiscontinuity(
  prev: { x: number; y: number },
  curr: { x: number; y: number },
  yDomain: [number, number],
  ySpan: number,
  evaluate: Evaluator,
  vars: Record<string, number>,
): boolean {
  const margin = ySpan * 0.5;
  const lo = yDomain[0] - margin;
  const hi = yDomain[1] + margin;

  if ((prev.y < lo && curr.y < lo) || (prev.y > hi && curr.y > hi)) {
    return true;
  }

  const jump = Math.abs(curr.y - prev.y);
  const crossesBox =
    (prev.y < yDomain[0] && curr.y > yDomain[1]) ||
    (prev.y > yDomain[1] && curr.y < yDomain[0]);

  if (!crossesBox && jump <= ySpan * 0.4) {
    return false;
  }

  const midY = evaluate(withVar(vars, "x", (prev.x + curr.x) / 2));

  if (!Number.isFinite(midY)) {
    return true;
  }

  return (midY - prev.y) * (curr.y - midY) <= 0;
}

function pushSegment(segments: SamplePoint[][], segment: SamplePoint[]) {
  if (segment.length >= 2) {
    segments.push(segment);
  }
}

function niceTicks(min: number, max: number, targetCount: number): number[] {
  const span = max - min;

  if (!Number.isFinite(span) || span <= 0) {
    return [min];
  }

  const step = niceStep(span, targetCount);
  const start = Math.ceil((min - step * 1e-9) / step) * step;
  const ticks: number[] = [];

  for (let tick = start; tick <= max + step * 1e-9 && ticks.length < 16; tick += step) {
    ticks.push(Math.abs(tick) < step * 1e-9 ? 0 : Number(tick.toPrecision(12)));
  }

  return ticks;
}

function niceStep(span: number, targetCount: number): number {
  const raw = span / Math.max(1, targetCount - 1);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / magnitude;

  if (fraction <= 1.5) {
    return magnitude;
  }

  if (fraction <= 3) {
    return 2 * magnitude;
  }

  return fraction <= 7 ? 5 * magnitude : 10 * magnitude;
}

function inside(value: number, domain: [number, number]): boolean {
  return value >= domain[0] && value <= domain[1];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
