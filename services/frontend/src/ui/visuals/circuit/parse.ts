import {
  flag,
  number,
  parseTone,
  point2,
  record,
  records,
  type Tone,
  text,
} from "~/ui/visuals/shared";

export type CircuitComponentType =
  | "wire"
  | "resistor"
  | "battery"
  | "capacitor"
  | "inductor"
  | "bulb"
  | "switch"
  | "ammeter"
  | "voltmeter"
  | "diode"
  | "ground";

export type CircuitPoint = [number, number];

export type CircuitComponent = {
  id: string;
  type: CircuitComponentType;
  from: CircuitPoint;
  to: CircuitPoint;
  label?: string;
  value?: string;
  closed?: boolean;
  tone: Tone;
  note?: string;
};

export type CircuitNode = {
  id: string;
  at: CircuitPoint;
  label?: string;
  tone: Tone;
  note?: string;
};

export type CircuitCurrent = {
  id: string;
  from: CircuitPoint;
  to: CircuitPoint;
  label?: string;
  tone: Tone;
};

export type CircuitLayout = {
  width: number;
  height: number;
  cell: number;
  cellX: number;
  cellY: number;
  padX: number;
  padY: number;
  originCol: number;
  originRow: number;
  offsetX: number;
  offsetY: number;
  centerX: number;
  centerY: number;
};

export type CircuitData = {
  title?: string;
  caption?: string;
  alt?: string;
  cols: number;
  rows: number;
  components: CircuitComponent[];
  nodes: CircuitNode[];
  currents: CircuitCurrent[];
  junctions: CircuitPoint[];
  layout: CircuitLayout;
};

export type SegmentGeometry = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dx: number;
  dy: number;
  length: number;
  midX: number;
  midY: number;
  angleRad: number;
  angleDeg: number;
  ux: number;
  uy: number;
  nx: number;
  ny: number;
};

const componentTypes = new Set<CircuitComponentType>([
  "wire",
  "resistor",
  "battery",
  "capacitor",
  "inductor",
  "bulb",
  "switch",
  "ammeter",
  "voltmeter",
  "diode",
  "ground",
]);

const cellX = 128;
const cellY = 88;
const padHorizontal = 76;
const maxPadHorizontal = 260;
const padVertical = 54;
const horizontalGutter = 12;

const labelClearances: Record<CircuitComponentType, number> = {
  wire: 14,
  resistor: 20,
  battery: 28,
  capacitor: 22,
  inductor: 20,
  bulb: 25,
  switch: 26,
  ammeter: 26,
  voltmeter: 26,
  diode: 19,
  ground: 18,
};

export function componentLabelClearance(type: CircuitComponentType): number {
  return labelClearances[type];
}

export function labelAnchor(nx: number): "start" | "middle" | "end" {
  if (nx > 0.45) {
    return "start";
  }

  if (nx < -0.45) {
    return "end";
  }

  return "middle";
}

export function parseCircuit(item: unknown): CircuitData | null {
  const source = record(item);

  if (!source) {
    return null;
  }

  const seen = new Set<string>();
  const components = parseComponents(source.components, seen);

  if (components.length === 0) {
    return null;
  }

  const nodes = parseNodes(source.nodes, seen);
  const currents = parseCurrents(source.currents, seen);
  const bounds = collectBounds(components, nodes, currents);
  const explicitCols = positiveNumber(source.cols);
  const explicitRows = positiveNumber(source.rows);
  const originCol =
    explicitCols !== undefined && bounds.minCol >= 0 ? 0 : bounds.minCol;
  const originRow =
    explicitRows !== undefined && bounds.minRow >= 0 ? 0 : bounds.minRow;
  const spanCols = Math.max(1, Math.ceil(bounds.maxCol - originCol));
  const spanRows = Math.max(1, Math.ceil(bounds.maxRow - originRow));
  const cols =
    explicitCols !== undefined ? Math.max(Math.ceil(explicitCols), spanCols) : spanCols;
  const rows =
    explicitRows !== undefined ? Math.max(Math.ceil(explicitRows), spanRows) : spanRows;
  const layout = buildLayout(
    bounds,
    originCol,
    originRow,
    cols,
    rows,
    components,
    nodes,
    currents,
  );
  const junctions = collectJunctions(components, nodes);

  return {
    title: text(source.title),
    caption: text(source.caption),
    alt: text(source.alt),
    cols,
    rows,
    components,
    nodes,
    currents,
    junctions,
    layout,
  };
}

export function projectPoint(
  point: CircuitPoint,
  layout: CircuitLayout,
): [number, number] {
  const x = layout.padX + layout.offsetX + (point[0] - layout.originCol) * layout.cellX;
  const y = layout.padY + layout.offsetY + (point[1] - layout.originRow) * layout.cellY;

  return [round(x), round(y)];
}

export function segmentGeometry(
  from: CircuitPoint,
  to: CircuitPoint,
  layout: CircuitLayout,
): SegmentGeometry {
  const [x1, y1] = projectPoint(from, layout);
  const [x2, y2] = projectPoint(to, layout);
  const dx = round(x2 - x1);
  const dy = round(y2 - y1);
  const length = round(Math.hypot(dx, dy));
  const midX = round((x1 + x2) / 2);
  const midY = round((y1 + y2) / 2);
  const angleRad = length > 0 ? Math.atan2(dy, dx) : Math.PI / 2;
  const angleDeg = round((angleRad * 180) / Math.PI);
  const ux = length > 0 ? dx / length : 0;
  const uy = length > 0 ? dy / length : 1;
  const [nx, ny] = outwardNormal(ux, uy, midX, midY, layout);

  return {
    x1,
    y1,
    x2,
    y2,
    dx,
    dy,
    length,
    midX,
    midY,
    angleRad,
    angleDeg,
    ux,
    uy,
    nx,
    ny,
  };
}

export function nodeLabelOffset(
  node: CircuitNode,
  components: CircuitComponent[],
  layout: CircuitLayout,
): [number, number] {
  const [px, py] = projectPoint(node.at, layout);
  let sumX = 0;
  let sumY = 0;

  for (const component of components) {
    let other: CircuitPoint | null = null;

    if (samePoint(component.from, node.at)) {
      other = component.to;
    } else if (samePoint(component.to, node.at)) {
      other = component.from;
    }

    if (!other || samePoint(other, node.at)) {
      continue;
    }

    const [ox, oy] = projectPoint(other, layout);
    const len = Math.hypot(ox - px, oy - py);

    if (len > 0) {
      sumX += (ox - px) / len;
      sumY += (oy - py) / len;
    }
  }

  const magnitude = Math.hypot(sumX, sumY);

  if (magnitude > 0.15) {
    return [round((-sumX / magnitude) * 19), round((-sumY / magnitude) * 19)];
  }

  const vx = px - layout.centerX;
  const vy = py - layout.centerY;
  const radial = Math.hypot(vx, vy);

  if (radial > 12) {
    return [round((vx / radial) * 19), round((vy / radial) * 19)];
  }

  return [13, -13];
}

export function sharesBranch(
  current: CircuitCurrent,
  components: CircuitComponent[],
): boolean {
  const midX = (current.from[0] + current.to[0]) / 2;
  const midY = (current.from[1] + current.to[1]) / 2;

  for (const component of components) {
    if (component.type === "wire") {
      continue;
    }

    const sameEndpoints =
      (samePoint(component.from, current.from) &&
        samePoint(component.to, current.to)) ||
      (samePoint(component.from, current.to) && samePoint(component.to, current.from));

    if (sameEndpoints) {
      return true;
    }

    const compMidX = (component.from[0] + component.to[0]) / 2;
    const compMidY = (component.from[1] + component.to[1]) / 2;

    if (Math.hypot(compMidX - midX, compMidY - midY) < 0.2) {
      return true;
    }
  }

  return false;
}

export function round(value: number): number {
  const normalized = Math.round(value * 100) / 100;

  return normalized === 0 ? 0 : normalized;
}

function parseComponents(raw: unknown, seen: Set<string>): CircuitComponent[] {
  const items: CircuitComponent[] = [];

  for (const entry of records(raw)) {
    const rawType = text(entry.type) as CircuitComponentType | undefined;

    if (!rawType || !componentTypes.has(rawType)) {
      continue;
    }

    const from = point2(entry.from);
    const to = point2(entry.to);

    if (!from || !to) {
      continue;
    }

    if (rawType !== "ground" && samePoint(from, to)) {
      continue;
    }

    const baseId = text(entry.id) ?? `${rawType}-${items.length + 1}`;
    const id = uniqueId(baseId, seen);
    const closed = rawType === "switch" ? (flag(entry.closed) ?? true) : undefined;
    const tone = entry.tone !== undefined ? parseTone(entry.tone, "ink") : "ink";

    seen.add(id);
    items.push({
      id,
      type: rawType,
      from,
      to,
      label: text(entry.label),
      value: text(entry.value),
      closed,
      tone,
      note: text(entry.note),
    });
  }

  return items;
}

function parseNodes(raw: unknown, seen: Set<string>): CircuitNode[] {
  const items: CircuitNode[] = [];

  for (const entry of records(raw)) {
    const at = point2(entry.at);

    if (!at) {
      continue;
    }

    const baseId = text(entry.id) ?? `node-${items.length + 1}`;
    const id = uniqueId(baseId, seen);
    const tone = entry.tone !== undefined ? parseTone(entry.tone, "ink") : "ink";

    seen.add(id);
    items.push({
      id,
      at,
      label: text(entry.label),
      tone,
      note: text(entry.note),
    });
  }

  return items;
}

function parseCurrents(raw: unknown, seen: Set<string>): CircuitCurrent[] {
  const items: CircuitCurrent[] = [];

  for (const entry of records(raw)) {
    const from = point2(entry.from);
    const to = point2(entry.to);

    if (!from || !to || samePoint(from, to)) {
      continue;
    }

    const baseId = text(entry.id) ?? `current-${items.length + 1}`;
    const id = uniqueId(baseId, seen);
    const tone = entry.tone !== undefined ? parseTone(entry.tone, "accent") : "accent";

    seen.add(id);
    items.push({
      id,
      from,
      to,
      label: text(entry.label),
      tone,
    });
  }

  return items;
}

function collectBounds(
  components: CircuitComponent[],
  nodes: CircuitNode[],
  currents: CircuitCurrent[],
) {
  let minCol = Number.POSITIVE_INFINITY;
  let maxCol = Number.NEGATIVE_INFINITY;
  let minRow = Number.POSITIVE_INFINITY;
  let maxRow = Number.NEGATIVE_INFINITY;

  const include = (point: CircuitPoint) => {
    if (point[0] < minCol) {
      minCol = point[0];
    }

    if (point[0] > maxCol) {
      maxCol = point[0];
    }

    if (point[1] < minRow) {
      minRow = point[1];
    }

    if (point[1] > maxRow) {
      maxRow = point[1];
    }
  };

  for (const component of components) {
    include(component.from);
    include(component.to);
  }

  for (const node of nodes) {
    include(node.at);
  }

  for (const current of currents) {
    include(current.from);
    include(current.to);
  }

  return { minCol, maxCol, minRow, maxRow };
}

function buildLayout(
  bounds: { minCol: number; maxCol: number; minRow: number; maxRow: number },
  originCol: number,
  originRow: number,
  cols: number,
  rows: number,
  components: CircuitComponent[],
  nodes: CircuitNode[],
  currents: CircuitCurrent[],
): CircuitLayout {
  const usedCols = bounds.maxCol - originCol;
  const usedRows = bounds.maxRow - originRow;
  const height = rows * cellY + padVertical * 2;
  const offsetX = usedCols === 0 ? (cols * cellX) / 2 : 0;
  const offsetY = usedRows === 0 ? (rows * cellY) / 2 : 0;
  const baseWidth = cols * cellX + padHorizontal * 2;
  const centerY = round(padVertical + offsetY + (usedRows * cellY) / 2);
  const baseLayout: CircuitLayout = {
    width: baseWidth,
    height,
    cell: cellX,
    cellX,
    cellY,
    padX: padHorizontal,
    padY: padVertical,
    originCol,
    originRow,
    offsetX,
    offsetY,
    centerX: round(padHorizontal + offsetX + (usedCols * cellX) / 2),
    centerY,
  };
  const { minX, maxX } = horizontalLabelExtent(baseLayout, components, nodes, currents);
  const extraLeft = minX < horizontalGutter ? Math.ceil(horizontalGutter - minX) : 0;
  const extraRight =
    maxX > baseWidth - horizontalGutter
      ? Math.ceil(maxX - (baseWidth - horizontalGutter))
      : 0;
  const padLeft = Math.min(maxPadHorizontal, padHorizontal + extraLeft);
  const padRight = Math.min(maxPadHorizontal, padHorizontal + extraRight);

  return {
    ...baseLayout,
    width: cols * cellX + padLeft + padRight,
    padX: padLeft,
    centerX: round(padLeft + offsetX + (usedCols * cellX) / 2),
  };
}

function horizontalLabelExtent(
  layout: CircuitLayout,
  components: CircuitComponent[],
  nodes: CircuitNode[],
  currents: CircuitCurrent[],
): { minX: number; maxX: number } {
  let minX = horizontalGutter;
  let maxX = layout.width - horizontalGutter;

  const includeSpan = (left: number, right: number) => {
    if (left < minX) {
      minX = left;
    }

    if (right > maxX) {
      maxX = right;
    }
  };

  const includeAnchored = (
    x: number,
    width: number,
    anchor: "start" | "middle" | "end",
  ) => {
    if (anchor === "start") {
      includeSpan(x, x + width);
    } else if (anchor === "end") {
      includeSpan(x - width, x);
    } else {
      includeSpan(x - width / 2, x + width / 2);
    }
  };

  for (const component of components) {
    if (!component.label && !component.value) {
      continue;
    }

    const geometry = segmentGeometry(component.from, component.to, layout);
    const width = Math.max(
      estimateCircuitTextWidth(component.label, 13),
      estimateCircuitTextWidth(component.value, 12),
    );

    if (component.type === "ground") {
      includeAnchored(round(geometry.x2 + 22), width, "start");
      continue;
    }

    const clearance = componentLabelClearance(component.type);
    const baseX = round(geometry.midX + geometry.nx * clearance);

    includeAnchored(baseX, width, labelAnchor(geometry.nx));
  }

  for (const node of nodes) {
    if (!node.label) {
      continue;
    }

    const [px] = projectPoint(node.at, layout);
    const [ox] = nodeLabelOffset(node, components, layout);

    includeAnchored(round(px + ox), estimateCircuitTextWidth(node.label, 13), "middle");
  }

  for (const current of currents) {
    if (!current.label) {
      continue;
    }

    const geometry = segmentGeometry(current.from, current.to, layout);
    const onBranch = sharesBranch(current, components);
    const sideX = onBranch ? -geometry.nx : geometry.nx;
    const offset = onBranch ? 28 : 12;
    const labelX = round(geometry.midX + sideX * (offset + 13));

    includeAnchored(
      labelX,
      estimateCircuitTextWidth(current.label, 12),
      labelAnchor(sideX),
    );
  }

  return { minX, maxX };
}

function estimateCircuitTextWidth(value: string | undefined, fontSize: number): number {
  if (!value) {
    return 0;
  }

  const scale = fontSize / 12;
  let total = 0;

  for (const ch of value) {
    if (ch === " ") {
      total += 3.6;
    } else if ("ilI1.,:;!|()tfrj·/".includes(ch)) {
      total += 4.6;
    } else if ("MWmwOQGDAΩμ→←↔εΔ–—".includes(ch)) {
      total += 9.4;
    } else {
      total += 7.5;
    }
  }

  return Math.ceil(Math.max(total, value.length * 7.2) * scale + 6);
}

function collectJunctions(
  components: CircuitComponent[],
  nodes: CircuitNode[],
): CircuitPoint[] {
  const explicit = new Set(nodes.map((node) => pointKey(node.at)));
  const counts = new Map<string, { point: CircuitPoint; degree: number }>();

  const register = (point: CircuitPoint) => {
    const key = pointKey(point);
    const existing = counts.get(key);

    if (existing) {
      existing.degree += 1;
    } else {
      counts.set(key, { point, degree: 1 });
    }
  };

  for (const component of components) {
    register(component.from);

    if (component.type !== "ground") {
      register(component.to);
    }
  }

  const junctions: CircuitPoint[] = [];

  for (const [key, entry] of counts) {
    if (entry.degree >= 3 && !explicit.has(key)) {
      junctions.push(entry.point);
    }
  }

  return junctions;
}

function outwardNormal(
  ux: number,
  uy: number,
  midX: number,
  midY: number,
  layout: CircuitLayout,
): [number, number] {
  let nx = -uy;
  let ny = ux;
  const vx = midX - layout.centerX;
  const vy = midY - layout.centerY;
  const dot = vx * nx + vy * ny;

  if (Math.abs(dot) > 12) {
    if (dot < 0) {
      nx = -nx;
      ny = -ny;
    }

    return [nx, ny];
  }

  if (ny > 0.15 || (Math.abs(ny) <= 0.15 && nx < 0)) {
    nx = -nx;
    ny = -ny;
  }

  return [nx, ny];
}

function positiveNumber(value: unknown): number | undefined {
  const parsed = number(value);

  return parsed !== undefined && parsed > 0 ? parsed : undefined;
}

function samePoint(left: CircuitPoint, right: CircuitPoint): boolean {
  return Math.abs(left[0] - right[0]) < 1e-3 && Math.abs(left[1] - right[1]) < 1e-3;
}

function pointKey(point: CircuitPoint): string {
  return `${point[0].toFixed(3)},${point[1].toFixed(3)}`;
}

function uniqueId(base: string, seen: Set<string>): string {
  if (!seen.has(base)) {
    return base;
  }

  let index = 2;

  while (seen.has(`${base}-${index}`)) {
    index += 1;
  }

  return `${base}-${index}`;
}
