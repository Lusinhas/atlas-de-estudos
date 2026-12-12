import type { CSSProperties } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { keyed } from "~/ui/common/keys";
import { type Tone, toneColor, toneSoft } from "~/ui/visuals/shared";

export type FlowStep = {
  id: string;
  label: string;
  sublabel?: string;
  note?: string;
  tone?: Tone;
  arrow?: string;
};

export type FlowEdge = {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
};

export type FlowData = {
  steps: FlowStep[];
  edges: FlowEdge[];
};

export type CycleStep = {
  id: string;
  label: string;
  sublabel?: string;
  note?: string;
  tone?: Tone;
  arrow?: string;
};

export type CycleData = {
  center?: string;
  steps: CycleStep[];
};

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type LayoutMap = {
  gridWidth: number;
  gridHeight: number;
  boxes: Record<string, Box>;
};

type DagCurve = {
  path: string;
  labelX: number;
  labelY: number;
  maxX: number;
  maxY: number;
};

export function FlowDiagram({
  data,
  selectedId,
  onSelect,
}: {
  data: FlowData;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (isLinear(data.steps, data.edges)) {
    return (
      <div className="diagram-flow">
        {data.steps.map((step, index) => (
          <div key={step.id} className="diagram-flow-item">
            <StepButton
              step={step}
              selected={selectedId === step.id}
              onSelect={onSelect}
            />
            {index < data.steps.length - 1 && (
              <FlowConnector label={data.edges[index]?.label} />
            )}
          </div>
        ))}
      </div>
    );
  }

  return <DagDiagram data={data} selectedId={selectedId} onSelect={onSelect} />;
}

function StepButton({
  step,
  selected,
  onSelect,
}: {
  step: FlowStep;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      className="diagram-step"
      data-step-id={step.id}
      data-tone={step.tone}
      aria-pressed={selected}
      style={toneStyle(step.tone)}
      onClick={() => onSelect(step.id)}
      onFocus={() => onSelect(step.id)}
    >
      <span className="diagram-step-label">{step.label}</span>
      {step.sublabel && <span className="diagram-step-sub">{step.sublabel}</span>}
    </button>
  );
}

function FlowConnector({ label }: { label?: string }) {
  return (
    <div className="diagram-connector" aria-hidden="true">
      {label && <span className="diagram-edge-label">{label}</span>}
      <svg
        viewBox="0 0 28 16"
        width="28"
        height="16"
        className="diagram-arrow-icon"
        aria-hidden="true"
      >
        <path
          d="M 2 8 L 22 8 M 17 3 L 23 8 L 17 13"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function DagDiagram({
  data,
  selectedId,
  onSelect,
}: {
  data: FlowData;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const markerId = useId().replaceAll(":", "-");
  const gridRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<LayoutMap | null>(null);
  const layers = buildLayers(data.steps, data.edges);
  const positions = mapPositions(layers);
  const cols = Math.max(1, layers.length);
  const maxRows = Math.max(1, ...layers.map((layer) => layer.length));
  const fallbackWidth = cols * 204;
  const fallbackHeight = maxRows * 108;

  useEffect(() => {
    const gridElement = gridRef.current;

    if (!gridElement) {
      return;
    }

    const validIds = new Set(data.steps.map((step) => step.id));
    const measure = () => {
      const rect = gridElement.getBoundingClientRect();

      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const boxes: Record<string, Box> = Object.create(null);
      const buttons = gridElement.querySelectorAll<HTMLElement>("[data-step-id]");

      for (const button of buttons) {
        const id = button.dataset.stepId;

        if (!id || !validIds.has(id)) {
          continue;
        }

        const box = button.getBoundingClientRect();

        boxes[id] = {
          x: box.left - rect.left + box.width / 2,
          y: box.top - rect.top + box.height / 2,
          width: box.width,
          height: box.height,
        };
      }

      const next = { gridWidth: rect.width, gridHeight: rect.height, boxes };

      setMeasured((prev) => (sameDagLayout(prev, next) ? prev : next));
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(measure);

    observer.observe(gridElement);

    return () => observer.disconnect();
  }, [data]);

  const gridWidth = measured?.gridWidth ?? fallbackWidth;
  const gridHeight = measured?.gridHeight ?? fallbackHeight;
  const edgeEntries = keyedEdges(data.edges);

  const boxOf = (id: string): Box => {
    if (measured && Object.hasOwn(measured.boxes, id)) {
      return measured.boxes[id];
    }

    const pos = positions.get(id) ?? { col: 0, row: 0, count: 1 };

    return {
      x: ((pos.col + 0.5) / cols) * gridWidth,
      y: ((pos.row + 0.5) / pos.count) * gridHeight,
      width: 144,
      height: 56,
    };
  };

  const geometry = computeDagGeometry(
    edgeEntries,
    positions,
    boxOf,
    gridWidth,
    gridHeight,
  );
  const dagStyle = {
    "--diagram-cols": cols,
    ...(geometry.extraBottom > 0 ? { paddingBottom: `${geometry.extraBottom}px` } : {}),
    ...(geometry.extraRight > 0 ? { paddingRight: `${geometry.extraRight}px` } : {}),
  } as CSSProperties;

  return (
    <div className="diagram-dag-scroll">
      <div className="diagram-dag" style={dagStyle}>
        <svg
          className="diagram-dag-svg"
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          aria-hidden="true"
        >
          <defs>
            <marker
              id={`${markerId}-arrow`}
              viewBox="0 0 10 10"
              refX="3.2"
              refY="5"
              markerWidth="9"
              markerHeight="9"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path d="M 1 1.5 L 9.2 5 L 1 8.5 L 2.8 5 z" fill="var(--control-line)" />
            </marker>
          </defs>
          {geometry.edges.map(({ key, edge, path, pillX, pillY }) => (
            <g key={key}>
              <path
                d={path}
                fill="none"
                stroke="var(--control-line)"
                strokeWidth="1.75"
                strokeDasharray={edge.dashed ? "5 4" : undefined}
                markerEnd={`url(#${markerId}-arrow)`}
              />
              {edge.label && <EdgePill x={pillX} y={pillY} label={edge.label} />}
            </g>
          ))}
        </svg>
        <div ref={gridRef} className="diagram-dag-grid">
          {layers.map((layer) => (
            <div
              key={layer.map((step) => step.id).join("|")}
              className="diagram-dag-col"
            >
              {layer.map((step) => (
                <StepButton
                  key={step.id}
                  step={step}
                  selected={selectedId === step.id}
                  onSelect={onSelect}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CycleDiagram({
  data,
  selectedId,
  onSelect,
}: {
  data: CycleData;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const markerId = useId().replaceAll(":", "-");
  const width = 640;
  const height = 360;
  const cx = width / 2;
  const cy = height / 2;
  const count = data.steps.length;
  const nodeWidth = count <= 4 ? 140 : count <= 6 ? 124 : 112;
  const maxChars = count <= 4 ? 19 : count <= 6 ? 16 : 14;

  const nodes = data.steps.map((step, index) => {
    const labelLines = wrapText(step.label, maxChars, 2);
    const subLines = step.sublabel ? wrapText(step.sublabel, maxChars + 2, 2) : [];
    const boxHeight = Math.max(44, 18 + labelLines.length * 16 + subLines.length * 13);

    if (count === 1) {
      return {
        step,
        labelLines,
        subLines,
        box: { x: cx, y: data.center ? 92 : cy, width: nodeWidth, height: boxHeight },
      };
    }

    const rx = count === 2 ? 175 : count <= 4 ? 195 : 212;
    const ry = count === 2 ? 0 : count <= 4 ? 112 : 120;
    const angle =
      count === 2
        ? index === 0
          ? Math.PI
          : 0
        : -Math.PI / 2 + (2 * Math.PI * index) / count;
    const rawX = cx + rx * Math.cos(angle);
    const rawY = cy + ry * Math.sin(angle);
    const x = clamp(rawX, nodeWidth / 2 + 10, width - nodeWidth / 2 - 10);
    const y = clamp(rawY, boxHeight / 2 + 10, height - boxHeight / 2 - 10);

    return {
      step,
      labelLines,
      subLines,
      box: { x, y, width: nodeWidth, height: boxHeight },
    };
  });

  const centerLines = data.center ? wrapText(data.center, 18, 3) : [];
  const centerHeight = centerLines.length ? 20 + centerLines.length * 16 : 0;

  return (
    <section
      className="diagram-cycle-wrap"
      aria-label={data.center ?? "Diagrama em ciclo"}
    >
      <svg
        className="diagram-cycle"
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <defs>
          <marker
            id={`${markerId}-cycle`}
            viewBox="0 0 10 10"
            refX="3.2"
            refY="5"
            markerWidth="9"
            markerHeight="9"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M 1 1.5 L 9.2 5 L 1 8.5 L 2.8 5 z" fill="var(--control-line)" />
          </marker>
        </defs>
        {count >= 2 &&
          nodes.map((node, index) => {
            const next = nodes[(index + 1) % count];
            const arc = cycleArc(
              node.box,
              next.box,
              cx,
              cy,
              count === 2 ? (index === 0 ? -1 : 1) : 1,
              count === 2,
            );

            return (
              <g key={`${node.step.id}->${next.step.id}`}>
                <path
                  d={arc.path}
                  fill="none"
                  stroke="var(--control-line)"
                  strokeWidth="1.75"
                  markerEnd={`url(#${markerId}-cycle)`}
                />
                {node.step.arrow && (
                  <EdgePill x={arc.labelX} y={arc.labelY} label={node.step.arrow} />
                )}
              </g>
            );
          })}
        {data.center && (
          <g className="diagram-cycle-center">
            <rect
              x={cx - 72}
              y={cy - centerHeight / 2}
              width="144"
              height={centerHeight}
              rx="6"
            />
            <text x={cx} y={cy - ((centerLines.length - 1) * 16) / 2}>
              {keyed(centerLines).map(({ key, value }, lineIndex) => (
                <tspan key={key} x={cx} dy={lineIndex === 0 ? 4 : 16}>
                  {value}
                </tspan>
              ))}
            </text>
          </g>
        )}
        {nodes.map(({ step, labelLines, subLines, box }) => {
          const selected = selectedId === step.id;
          const totalLinesHeight = labelLines.length * 16 + subLines.length * 13;
          const startY = box.y - totalLinesHeight / 2 + 12;

          return (
            <g
              key={step.id}
              className="diagram-cycle-node"
              data-selected={selected ? "true" : undefined}
              style={toneStyle(step.tone)}
            >
              <rect
                className="diagram-cycle-box"
                x={box.x - box.width / 2}
                y={box.y - box.height / 2}
                width={box.width}
                height={box.height}
                rx="6"
              />
              <text className="diagram-cycle-label" x={box.x} y={startY}>
                {keyed(labelLines).map(({ key, value }, lineIndex) => (
                  <tspan key={key} x={box.x} dy={lineIndex === 0 ? 0 : 16}>
                    {value}
                  </tspan>
                ))}
              </text>
              {subLines.length > 0 && (
                <text
                  className="diagram-cycle-sub"
                  x={box.x}
                  y={startY + labelLines.length * 16 - 1}
                >
                  {keyed(subLines).map(({ key, value }, lineIndex) => (
                    <tspan key={key} x={box.x} dy={lineIndex === 0 ? 0 : 13}>
                      {value}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {nodes.map(({ step, box }) => {
        const selected = selectedId === step.id;

        return (
          <button
            key={step.id}
            type="button"
            className="diagram-cycle-hit"
            aria-pressed={selected}
            aria-label={step.sublabel ? `${step.label}, ${step.sublabel}` : step.label}
            style={{
              left: `${((box.x - box.width / 2) / width) * 100}%`,
              top: `${((box.y - box.height / 2) / height) * 100}%`,
              width: `${(box.width / width) * 100}%`,
              height: `${(box.height / height) * 100}%`,
            }}
            onClick={() => onSelect(step.id)}
            onFocus={() => onSelect(step.id)}
          />
        );
      })}
    </section>
  );
}

function EdgePill({ x, y, label }: { x: number; y: number; label: string }) {
  const { compact, width } = edgePillMetrics(label);

  return (
    <g className="diagram-svg-pill">
      <rect x={x - width / 2} y={y - 10} width={width} height="20" rx="4" />
      <text x={x} y={y + 4} textAnchor="middle">
        {compact}
      </text>
    </g>
  );
}

function edgePillMetrics(label: string): { compact: string; width: number } {
  const compact = label.length > 18 ? `${label.slice(0, 17)}…` : label;
  const width = Math.max(28, Math.ceil(compact.length * 6.8 + 14));

  return { compact, width };
}

function isLinear(steps: FlowStep[], edges: FlowEdge[]): boolean {
  if (steps.length <= 1 && edges.length === 0) {
    return true;
  }

  if (edges.length !== steps.length - 1) {
    return false;
  }

  return edges.every(
    (edge, index) =>
      !edge.dashed &&
      edge.from === steps[index]?.id &&
      edge.to === steps[index + 1]?.id,
  );
}

function buildLayers(steps: FlowStep[], edges: FlowEdge[]): FlowStep[][] {
  const byId = new Map(steps.map((step, index) => [step.id, { step, index }]));
  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const step of steps) {
    outgoing.set(step.id, []);
    incoming.set(step.id, []);
    inDegree.set(step.id, 0);
  }

  for (const edge of edges) {
    if (!byId.has(edge.from) || !byId.has(edge.to) || edge.from === edge.to) {
      continue;
    }

    outgoing.get(edge.from)?.push(edge.to);
    incoming.get(edge.to)?.push(edge.from);
    inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
  }

  const state = new Map<string, number>();
  const backEdges = new Set<string>();
  const order: string[] = [];

  const visit = (id: string) => {
    state.set(id, 1);

    for (const next of outgoing.get(id) ?? []) {
      const nextState = state.get(next) ?? 0;

      if (nextState === 1) {
        backEdges.add(`${id}->${next}`);
      } else if (nextState === 0) {
        visit(next);
      }
    }

    state.set(id, 2);
    order.push(id);
  };

  const rootsFirst = [...steps].sort(
    (a, b) => (inDegree.get(a.id) ?? 0) - (inDegree.get(b.id) ?? 0),
  );

  for (const step of rootsFirst) {
    if ((state.get(step.id) ?? 0) === 0) {
      visit(step.id);
    }
  }

  order.reverse();
  const depth = new Map<string, number>();

  for (const id of order) {
    let level = 0;

    for (const prev of incoming.get(id) ?? []) {
      if (!backEdges.has(`${prev}->${id}`)) {
        level = Math.max(level, (depth.get(prev) ?? 0) + 1);
      }
    }

    depth.set(id, level);
  }

  const maxDepth = Math.max(0, ...depth.values());
  const layers: FlowStep[][] = Array.from({ length: maxDepth + 1 }, () => []);

  for (const step of steps) {
    layers[depth.get(step.id) ?? 0]?.push(step);
  }

  const rowIndex = new Map<string, number>();

  for (const [index, step] of (layers[0] ?? []).entries()) {
    rowIndex.set(step.id, index);
  }

  for (let col = 1; col < layers.length; col++) {
    layers[col].sort((a, b) => {
      const scoreA = parentAverage(a.id, incoming, rowIndex, byId);
      const scoreB = parentAverage(b.id, incoming, rowIndex, byId);

      if (scoreA !== scoreB) {
        return scoreA - scoreB;
      }

      return (byId.get(a.id)?.index ?? 0) - (byId.get(b.id)?.index ?? 0);
    });

    for (const [index, step] of layers[col].entries()) {
      rowIndex.set(step.id, index);
    }
  }

  return layers.filter((layer) => layer.length > 0);
}

function parentAverage(
  id: string,
  incoming: Map<string, string[]>,
  rowIndex: Map<string, number>,
  byId: Map<string, { step: FlowStep; index: number }>,
): number {
  const parents = (incoming.get(id) ?? []).filter((parent) => rowIndex.has(parent));

  if (parents.length === 0) {
    return byId.get(id)?.index ?? 0;
  }

  let total = 0;

  for (const parent of parents) {
    total += rowIndex.get(parent) ?? 0;
  }

  return total / parents.length;
}

function mapPositions(layers: FlowStep[][]) {
  const map = new Map<string, { col: number; row: number; count: number }>();

  layers.forEach((layer, col) => {
    layer.forEach((step, row) => {
      map.set(step.id, { col, row, count: layer.length });
    });
  });

  return map;
}

function keyedEdges(edges: FlowEdge[]) {
  const counts = new Map<string, number>();

  return edges.map((edge) => {
    const base = `${edge.from}->${edge.to}`;
    const occurrence = counts.get(base) ?? 0;

    counts.set(base, occurrence + 1);

    return { key: `${base}-${occurrence}`, edge };
  });
}

export function computeDagGeometry(
  edgeEntries: ReadonlyArray<{ key: string; edge: FlowEdge }>,
  positions: ReadonlyMap<string, { col: number; row: number; count: number }>,
  boxOf: (id: string) => Box,
  gridWidth: number,
  gridHeight: number,
) {
  const backLanes = assignBackEdgeLanes(edgeEntries, positions, boxOf);
  let maxRight = gridWidth;
  let maxBottom = gridHeight;
  const rawEdges = edgeEntries.map(({ key, edge }) => {
    const fromCol = positions.get(edge.from)?.col ?? 0;
    const toCol = positions.get(edge.to)?.col ?? 1;
    const fromBox = boxOf(edge.from);
    const toBox = boxOf(edge.to);
    const backLane = backLanes.get(key) ?? 0;
    const curve = dagCurve(fromBox, toBox, fromCol, toCol, backLane);
    const pillWidth = edge.label ? edgePillMetrics(edge.label).width : 0;
    const edgeBottom = edge.label
      ? Math.max(curve.maxY, curve.labelY + 10) + 12
      : curve.maxY + 10;
    const edgeRight = edge.label
      ? Math.max(curve.maxX, curve.labelX + pillWidth / 2) + 8
      : curve.maxX + 8;

    if (edgeBottom > maxBottom) {
      maxBottom = edgeBottom;
    }

    if (edgeRight > maxRight) {
      maxRight = edgeRight;
    }

    return { key, edge, curve, pillWidth };
  });
  const extraBottom = Math.max(0, Math.ceil(maxBottom - gridHeight));
  const extraRight = Math.max(0, Math.ceil(maxRight - gridWidth));
  const width = Number((gridWidth + extraRight).toFixed(2));
  const height = Number((gridHeight + extraBottom).toFixed(2));
  const edges = rawEdges.map(({ key, edge, curve, pillWidth }) => {
    const minPillX = pillWidth / 2 + 4;
    const maxPillX = Math.max(minPillX, width - pillWidth / 2 - 4);
    const pillX =
      edge.label && width >= pillWidth + 8
        ? clamp(curve.labelX, minPillX, maxPillX)
        : curve.labelX;

    return {
      key,
      edge,
      path: curve.path,
      pillX,
      pillY: curve.labelY,
    };
  });

  return { width, height, extraBottom, extraRight, edges };
}

function assignBackEdgeLanes(
  edgeEntries: ReadonlyArray<{ key: string; edge: FlowEdge }>,
  positions: ReadonlyMap<string, { col: number; row: number; count: number }>,
  boxOf: (id: string) => Box,
): Map<string, number> {
  const backEdges = edgeEntries
    .map(({ key, edge }) => {
      const fromCol = positions.get(edge.from)?.col ?? 0;
      const toCol = positions.get(edge.to)?.col ?? 1;

      return { key, edge, fromCol, toCol };
    })
    .filter((entry) => entry.toCol < entry.fromCol)
    .sort((a, b) => a.fromCol - a.toCol - (b.fromCol - b.toCol));
  const lanes: Array<Array<[number, number]>> = [];
  const assigned = new Map<string, number>();

  for (const entry of backEdges) {
    const fromBox = boxOf(entry.edge.from);
    const toBox = boxOf(entry.edge.to);
    const centerX = (fromBox.x + toBox.x) / 2;
    const halfSpan = entry.edge.label
      ? edgePillMetrics(entry.edge.label).width / 2 + 6
      : Math.max(12, Math.abs(fromBox.x - toBox.x) / 4);
    const left = centerX - halfSpan;
    const right = centerX + halfSpan;
    let lane = lanes.findIndex((spans) =>
      spans.every(([spanL, spanR]) => right <= spanL || left >= spanR),
    );

    if (lane === -1) {
      lane = lanes.length;
      lanes.push([]);
    }

    lanes[lane].push([left, right]);
    assigned.set(entry.key, lane);
  }

  return assigned;
}

function sameDagLayout(prev: LayoutMap | null, next: LayoutMap): boolean {
  if (!prev) {
    return false;
  }

  if (
    Math.abs(prev.gridWidth - next.gridWidth) > 0.5 ||
    Math.abs(prev.gridHeight - next.gridHeight) > 0.5
  ) {
    return false;
  }

  const prevKeys = Object.keys(prev.boxes);
  const nextKeys = Object.keys(next.boxes);

  if (prevKeys.length !== nextKeys.length) {
    return false;
  }

  for (const key of nextKeys) {
    const a = prev.boxes[key];
    const b = next.boxes[key];

    if (
      !a ||
      Math.abs(a.x - b.x) > 0.5 ||
      Math.abs(a.y - b.y) > 0.5 ||
      Math.abs(a.width - b.width) > 0.5 ||
      Math.abs(a.height - b.height) > 0.5
    ) {
      return false;
    }
  }

  return true;
}

function dagCurve(
  from: Box,
  to: Box,
  fromCol: number,
  toCol: number,
  backLane = 0,
): DagCurve {
  if (toCol > fromCol) {
    const startX = from.x + from.width / 2 + 4;
    const startY = from.y;
    const endX = to.x - to.width / 2 - 9;
    const endY = to.y;
    const midX = (startX + endX) / 2;
    const path =
      `M ${startX} ${startY} ` +
      `C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;

    return {
      path,
      labelX: midX,
      labelY: (startY + endY) / 2,
      maxX: Math.max(startX, endX),
      maxY: Math.max(startY, endY),
    };
  }

  if (toCol === fromCol) {
    const startX = from.x + from.width / 2 + 4;
    const startY = from.y;
    const endX = to.x + to.width / 2 + 9;
    const endY = to.y;
    const ctrlX = Math.max(startX, endX) + 32;
    const labelX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;

    return {
      path: `M ${startX} ${startY} Q ${ctrlX} ${(startY + endY) / 2}, ${endX} ${endY}`,
      labelX,
      labelY: (startY + endY) / 2,
      maxX: Math.max(startX, endX, labelX) + 4,
      maxY: Math.max(startY, endY),
    };
  }

  const startX = from.x;
  const startY = from.y + from.height / 2 + 4;
  const endX = to.x;
  const endY = to.y + to.height / 2 + 9;
  const ctrlY = Math.max(startY, endY) + 34 + backLane * 48;
  const labelY = 0.25 * startY + 0.5 * ctrlY + 0.25 * endY;

  return {
    path: `M ${startX} ${startY} Q ${(startX + endX) / 2} ${ctrlY}, ${endX} ${endY}`,
    labelX: (startX + endX) / 2,
    labelY,
    maxX: Math.max(startX, endX),
    maxY: Math.max(startY, endY, labelY) + 4,
  };
}

function cycleArc(
  from: Box,
  to: Box,
  cx: number,
  cy: number,
  direction: number,
  twoNode: boolean,
) {
  let qx: number;
  let qy: number;

  if (twoNode) {
    qx = cx;
    qy = cy + direction * 110;
  } else {
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const dx = mx - cx;
    const dy = my - cy;
    const length = Math.hypot(dx, dy) || 1;
    const bulge = 28;

    qx = mx + (dx / length) * bulge;
    qy = my + (dy / length) * bulge;
  }

  const start = boxBoundary(from, qx, qy, 6);
  const end = boxBoundary(to, qx, qy, 11);

  return {
    path: `M ${start.x} ${start.y} Q ${qx} ${qy}, ${end.x} ${end.y}`,
    labelX: 0.25 * start.x + 0.5 * qx + 0.25 * end.x,
    labelY: 0.25 * start.y + 0.5 * qy + 0.25 * end.y,
  };
}

function boxBoundary(box: Box, targetX: number, targetY: number, pad: number) {
  const dx = targetX - box.x;
  const dy = targetY - box.y;
  const hw = box.width / 2 + pad;
  const hh = box.height / 2 + pad;
  const tx = dx === 0 ? Infinity : hw / Math.abs(dx);
  const ty = dy === 0 ? Infinity : hh / Math.abs(dy);
  const t = Math.min(tx, ty, 1);

  return {
    x: box.x + dx * t,
    y: box.y + dy * t,
  };
}

function wrapText(source: string, maxChars: number, maxLines: number): string[] {
  const words = source.split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return [];
  }

  const lines: string[] = [];
  let current = words[0];

  for (let index = 1; index < words.length; index++) {
    const word = words[index];

    if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;

      if (lines.length === maxLines) {
        const rest = [current, ...words.slice(index + 1)].join(" ");
        const last = lines[maxLines - 1];
        const joined = `${last} ${rest}`;

        lines[maxLines - 1] =
          joined.length > maxChars ? `${joined.slice(0, maxChars - 1)}…` : joined;

        return lines;
      }
    }
  }

  if (lines.length < maxLines) {
    lines.push(
      current.length > maxChars ? `${current.slice(0, maxChars - 1)}…` : current,
    );
  }

  return lines;
}

function toneStyle(tone?: Tone): CSSProperties | undefined {
  if (!tone) {
    return undefined;
  }

  return {
    "--diagram-tone": toneColor(tone),
    "--diagram-tone-soft": toneSoft(tone),
  } as CSSProperties;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
