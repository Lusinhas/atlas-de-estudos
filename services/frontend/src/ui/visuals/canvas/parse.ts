import {
  flag,
  list,
  number,
  parseTone,
  point2,
  record,
  records,
  type Tone,
  text,
} from "~/ui/visuals/shared";

export type ShapeFill = "none" | "soft" | "solid" | "sunken" | "hatch";

export type ArcFill = "none" | "soft";

export type PointAlign = "top" | "bottom" | "left" | "right";

export type TextSize = "sm" | "md" | "lg";

export type TextWeight = "normal" | "bold";

export type TextAlign = "start" | "middle" | "end";

export type WaveKind = "sine" | "spring";

export type CanvasPanel = {
  id: string;
  title?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: Tone;
};

export type CanvasStep = {
  id: string;
  label: string;
  note?: string;
  layers: string[];
};

export type BaseElement = {
  id: string;
  tone: Tone;
  dashed: boolean;
  label?: string;
  note?: string;
  layer?: string;
  opacity?: number;
};

export type RectElement = BaseElement & {
  type: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  fill: ShapeFill;
  stroke?: boolean;
};

export type CircleElement = BaseElement & {
  type: "circle";
  cx: number;
  cy: number;
  r: number;
  fill: ShapeFill;
  stroke?: boolean;
};

export type EllipseElement = BaseElement & {
  type: "ellipse";
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  fill: ShapeFill;
  stroke?: boolean;
};

export type PolygonElement = BaseElement & {
  type: "polygon";
  points: [number, number][];
  fill: ShapeFill;
  stroke?: boolean;
};

export type SegmentElement = BaseElement & {
  type: "line" | "arrow" | "doubleArrow";
  from: [number, number];
  to: [number, number];
  strokeWidth: number;
  labelOffset?: [number, number];
};

export type ArcElement = BaseElement & {
  type: "arc";
  cx: number;
  cy: number;
  r: number;
  startDeg: number;
  endDeg: number;
  fill: ArcFill;
};

export type AngleElement = BaseElement & {
  type: "angle";
  at: [number, number];
  fromDeg: number;
  toDeg: number;
  r?: number;
  right: boolean;
};

export type CurveElement = BaseElement & {
  type: "curve";
  from: [number, number];
  control: [number, number];
  control2?: [number, number];
  to: [number, number];
  arrow: boolean;
};

export type WaveElement = BaseElement & {
  type: "wave";
  from: [number, number];
  to: [number, number];
  amplitude: number;
  cycles: number;
  kind: WaveKind;
};

export type RulerElement = BaseElement & {
  type: "ruler";
  from: [number, number];
  to: [number, number];
  min: number;
  max: number;
  step: number;
  minor: number;
  unit?: string;
  height: number;
};

export type PointElement = BaseElement & {
  type: "point";
  at: [number, number];
  r: number;
  hollow: boolean;
  align: PointAlign;
};

export type EyeElement = BaseElement & {
  type: "eye";
  at: [number, number];
  lookAt?: [number, number];
  size: number;
  align: PointAlign;
};

export type TextElement = BaseElement & {
  type: "text";
  at: [number, number];
  text: string;
  size: TextSize;
  weight: TextWeight;
  align: TextAlign;
  badge: boolean;
};

export type CanvasElement =
  | RectElement
  | CircleElement
  | EllipseElement
  | PolygonElement
  | SegmentElement
  | ArcElement
  | AngleElement
  | CurveElement
  | WaveElement
  | RulerElement
  | PointElement
  | EyeElement
  | TextElement;

export type CanvasSpec = {
  title?: string;
  caption?: string;
  alt?: string;
  width: number;
  height: number;
  grid?: number;
  panels: CanvasPanel[];
  steps: CanvasStep[];
  elements: CanvasElement[];
};

const shapeFills = new Set<ShapeFill>(["none", "soft", "solid", "sunken", "hatch"]);
const pointAligns = new Set<PointAlign>(["top", "bottom", "left", "right"]);
const textSizes = new Set<TextSize>(["sm", "md", "lg"]);
const textAligns = new Set<TextAlign>(["start", "middle", "end"]);

export function parseCanvas(input: unknown): CanvasSpec {
  const source = record(input);

  if (!source) {
    return {
      width: 640,
      height: 340,
      panels: [],
      steps: [],
      elements: [],
    };
  }

  const width = clamp(number(source.width) ?? 640, 200, 1200);
  const height = clamp(number(source.height) ?? 340, 140, 900);
  const grid = parseGrid(source.grid);
  const panels = parsePanels(source.panels);
  const steps = parseSteps(source.steps);
  const elements = parseElements(source.elements);

  return {
    title: text(source.title),
    caption: text(source.caption),
    alt: text(source.alt),
    width,
    height,
    grid,
    panels,
    steps,
    elements,
  };
}

function parseGrid(value: unknown): number | undefined {
  if (value === true) {
    return 40;
  }

  const spacing = number(value);

  if (spacing === undefined || spacing <= 0) {
    return undefined;
  }

  return clamp(spacing, 8, 200);
}

function parsePanels(value: unknown): CanvasPanel[] {
  const result: CanvasPanel[] = [];

  for (const entry of records(value)) {
    const x = number(entry.x);
    const y = number(entry.y);
    const width = number(entry.width);
    const height = number(entry.height);

    if (
      x === undefined ||
      y === undefined ||
      width === undefined ||
      height === undefined ||
      width <= 0 ||
      height <= 0
    ) {
      continue;
    }

    result.push({
      id: `panel-${result.length + 1}`,
      title: text(entry.title),
      x,
      y,
      width,
      height,
      tone: entry.tone !== undefined ? parseTone(entry.tone, "ink") : undefined,
    });
  }

  return result;
}

function parseSteps(value: unknown): CanvasStep[] {
  const seen = new Set<string>();
  const result: CanvasStep[] = [];

  for (const entry of records(value)) {
    const label = text(entry.label);

    if (!label) {
      continue;
    }

    const id = uniqueId(`step-${result.length + 1}`, seen);

    seen.add(id);
    result.push({
      id,
      label,
      note: text(entry.note),
      layers: list(entry.layers, text),
    });
  }

  return result;
}

function parseElements(value: unknown): CanvasElement[] {
  const seen = new Set<string>();
  const elements: CanvasElement[] = [];

  for (const entry of records(value)) {
    const type = text(entry.type);

    if (!type) {
      continue;
    }

    const base = buildBase(entry, type, elements.length, seen);
    const parsed = parseElement(type, entry, base);

    if (!parsed) {
      continue;
    }

    seen.add(parsed.id);
    elements.push(parsed);
  }

  return elements;
}

function buildBase(
  entry: Record<string, unknown>,
  type: string,
  index: number,
  seen: Set<string>,
): BaseElement {
  const candidate = text(entry.id) ?? `${type}-${index + 1}`;
  const rawOpacity = number(entry.opacity);

  return {
    id: uniqueId(candidate, seen),
    tone: parseTone(entry.tone, "ink"),
    dashed: flag(entry.dashed) ?? false,
    label: text(entry.label),
    note: text(entry.note),
    layer: text(entry.layer),
    opacity: rawOpacity !== undefined ? clamp(rawOpacity, 0, 1) : undefined,
  };
}

function parseElement(
  type: string,
  entry: Record<string, unknown>,
  base: BaseElement,
): CanvasElement | null {
  switch (type) {
    case "rect":
      return parseRect(entry, base);
    case "circle":
      return parseCircle(entry, base);
    case "ellipse":
      return parseEllipse(entry, base);
    case "polygon":
      return parsePolygon(entry, base);
    case "line":
    case "arrow":
    case "doubleArrow":
      return parseSegment(type, entry, base);
    case "arc":
      return parseArc(entry, base);
    case "angle":
      return parseAngle(entry, base);
    case "curve":
      return parseCurve(entry, base);
    case "wave":
      return parseWave(entry, base);
    case "ruler":
      return parseRuler(entry, base);
    case "point":
      return parsePoint(entry, base);
    case "eye":
      return parseEye(entry, base);
    case "text":
      return parseText(entry, base);
    default:
      return null;
  }
}

function parseRect(
  entry: Record<string, unknown>,
  base: BaseElement,
): RectElement | null {
  const x = number(entry.x);
  const y = number(entry.y);
  const width = number(entry.width);
  const height = number(entry.height);

  if (
    x === undefined ||
    y === undefined ||
    width === undefined ||
    height === undefined ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  const rx = Math.max(0, number(entry.rx) ?? 0);

  return {
    ...base,
    type: "rect",
    x,
    y,
    width,
    height,
    rx,
    fill: parseShapeFill(entry.fill),
    stroke: flag(entry.stroke) ?? true,
  };
}

function parseCircle(
  entry: Record<string, unknown>,
  base: BaseElement,
): CircleElement | null {
  const cx = number(entry.cx);
  const cy = number(entry.cy);
  const r = number(entry.r);

  if (cx === undefined || cy === undefined || r === undefined || r <= 0) {
    return null;
  }

  return {
    ...base,
    type: "circle",
    cx,
    cy,
    r,
    fill: parseShapeFill(entry.fill),
    stroke: flag(entry.stroke) ?? true,
  };
}

function parseEllipse(
  entry: Record<string, unknown>,
  base: BaseElement,
): EllipseElement | null {
  const cx = number(entry.cx);
  const cy = number(entry.cy);
  const rx = number(entry.rx);
  const ry = number(entry.ry);

  if (
    cx === undefined ||
    cy === undefined ||
    rx === undefined ||
    ry === undefined ||
    rx <= 0 ||
    ry <= 0
  ) {
    return null;
  }

  return {
    ...base,
    type: "ellipse",
    cx,
    cy,
    rx,
    ry,
    fill: parseShapeFill(entry.fill),
    stroke: flag(entry.stroke) ?? true,
  };
}

function parsePolygon(
  entry: Record<string, unknown>,
  base: BaseElement,
): PolygonElement | null {
  const points = list(entry.points, point2);

  if (points.length < 3) {
    return null;
  }

  return {
    ...base,
    type: "polygon",
    points,
    fill: parseShapeFill(entry.fill),
    stroke: flag(entry.stroke) ?? true,
  };
}

function parseSegment(
  type: "line" | "arrow" | "doubleArrow",
  entry: Record<string, unknown>,
  base: BaseElement,
): SegmentElement | null {
  const from = point2(entry.from);
  const to = point2(entry.to);

  if (!from || !to) {
    return null;
  }

  const strokeWidth = clamp(number(entry.strokeWidth) ?? 1.65, 0.5, 12);

  return {
    ...base,
    type,
    from,
    to,
    strokeWidth,
    labelOffset: point2(entry.labelOffset),
  };
}

function parseArc(
  entry: Record<string, unknown>,
  base: BaseElement,
): ArcElement | null {
  const cx = number(entry.cx);
  const cy = number(entry.cy);
  const r = number(entry.r);
  const startDeg = number(entry.startDeg);
  const endDeg = number(entry.endDeg);

  if (
    cx === undefined ||
    cy === undefined ||
    r === undefined ||
    r <= 0 ||
    startDeg === undefined ||
    endDeg === undefined
  ) {
    return null;
  }

  return {
    ...base,
    type: "arc",
    cx,
    cy,
    r,
    startDeg,
    endDeg,
    fill: entry.fill === "soft" ? "soft" : "none",
  };
}

function parseAngle(
  entry: Record<string, unknown>,
  base: BaseElement,
): AngleElement | null {
  const at = point2(entry.at);
  const fromDeg = number(entry.fromDeg);
  const toDeg = number(entry.toDeg);

  if (!at || fromDeg === undefined || toDeg === undefined) {
    return null;
  }

  const rawR = number(entry.r);
  const r = rawR !== undefined && rawR > 0 ? clamp(rawR, 6, 200) : undefined;

  return {
    ...base,
    type: "angle",
    at,
    fromDeg,
    toDeg,
    r,
    right: flag(entry.right) ?? false,
  };
}

function parseCurve(
  entry: Record<string, unknown>,
  base: BaseElement,
): CurveElement | null {
  const from = point2(entry.from);
  const control = point2(entry.control);
  const to = point2(entry.to);

  if (!from || !control || !to) {
    return null;
  }

  return {
    ...base,
    type: "curve",
    from,
    control,
    control2: point2(entry.control2),
    to,
    arrow: flag(entry.arrow) ?? false,
  };
}

function parseWave(
  entry: Record<string, unknown>,
  base: BaseElement,
): WaveElement | null {
  const from = point2(entry.from);
  const to = point2(entry.to);

  if (!from || !to) {
    return null;
  }

  return {
    ...base,
    type: "wave",
    from,
    to,
    amplitude: clamp(number(entry.amplitude) ?? 12, 1, 120),
    cycles: clamp(number(entry.cycles) ?? 4, 0.5, 40),
    kind: entry.kind === "spring" ? "spring" : "sine",
  };
}

function parseRuler(
  entry: Record<string, unknown>,
  base: BaseElement,
): RulerElement | null {
  const from = point2(entry.from);
  const to = point2(entry.to);
  const min = number(entry.min);
  const max = number(entry.max);
  const step = number(entry.step);

  if (
    !from ||
    !to ||
    min === undefined ||
    max === undefined ||
    step === undefined ||
    max <= min ||
    step <= 0
  ) {
    return null;
  }

  const rawMinor = number(entry.minor);
  const minor =
    rawMinor !== undefined && rawMinor >= 2 ? Math.min(20, Math.floor(rawMinor)) : 0;
  const height = clamp(number(entry.height) ?? 34, 18, 96);

  return {
    ...base,
    type: "ruler",
    from,
    to,
    min,
    max,
    step,
    minor,
    unit: text(entry.unit),
    height,
  };
}

function parsePoint(
  entry: Record<string, unknown>,
  base: BaseElement,
): PointElement | null {
  const at = point2(entry.at);

  if (!at) {
    return null;
  }

  const align = parseOption(entry.align, pointAligns, "top");

  return {
    ...base,
    type: "point",
    at,
    r: clamp(number(entry.r) ?? 4.5, 1.5, 24),
    hollow: flag(entry.hollow) ?? false,
    align,
  };
}

function parseEye(
  entry: Record<string, unknown>,
  base: BaseElement,
): EyeElement | null {
  const at = point2(entry.at);

  if (!at) {
    return null;
  }

  return {
    ...base,
    type: "eye",
    at,
    lookAt: point2(entry.lookAt),
    size: clamp(number(entry.size) ?? 13, 8, 36),
    align: parseOption(entry.align, pointAligns, "left"),
  };
}

function parseText(
  entry: Record<string, unknown>,
  base: BaseElement,
): TextElement | null {
  const at = point2(entry.at);
  const content = text(entry.text);

  if (!at || !content) {
    return null;
  }

  return {
    ...base,
    type: "text",
    at,
    text: content,
    size: parseOption(entry.size, textSizes, "md"),
    weight: entry.weight === "bold" ? "bold" : "normal",
    align: parseOption(entry.align, textAligns, "middle"),
    badge: flag(entry.badge) ?? false,
  };
}

function parseShapeFill(value: unknown): ShapeFill {
  return parseOption(value, shapeFills, "none");
}

function parseOption<T extends string>(
  value: unknown,
  allowed: ReadonlySet<T>,
  fallback: T,
): T {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim() as T;

  return allowed.has(trimmed) ? trimmed : fallback;
}

function uniqueId(candidate: string, seen: Set<string>): string {
  if (!seen.has(candidate)) {
    return candidate;
  }

  let suffix = 2;

  while (seen.has(`${candidate}-${suffix}`)) {
    suffix += 1;
  }

  return `${candidate}-${suffix}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
