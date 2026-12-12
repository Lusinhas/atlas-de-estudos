import { useId, useState } from "react";
import {
  flag,
  list,
  number,
  parseTone,
  point2,
  record,
  type Tone,
  text,
  toneColor,
  toneSoft,
} from "~/ui/visuals/shared";

export type NetworkNode = {
  id: string;
  label: string;
  at?: [number, number];
  tone: Tone;
  badge?: string;
  note?: string;
};

export type NetworkEdge = {
  id: string;
  from: string;
  to: string;
  directed: boolean;
  weight?: string;
  dashed: boolean;
  curve?: number;
  tone?: Tone;
  note?: string;
};

export type NetworkData = {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  showDegrees: boolean;
};

export type NodeDegree = {
  total: number;
  in: number;
  out: number;
};

type PlacedNode = NetworkNode & {
  x: number;
  y: number;
  rx: number;
  ry: number;
  isCircle: boolean;
  lines: string[];
};

type EdgeGeometry = {
  edge: NetworkEdge;
  path: string;
  labelX: number;
  labelY: number;
};

const WIDTH = 600;
const HEIGHT = 340;
const PAD_X = 68;
const PAD_Y = 54;
const CIRCLE_R = 22;
const ALL_TONES: Tone[] = ["accent", "success", "warning", "danger", "area", "ink"];

export function parseNetwork(source: Record<string, unknown>): NetworkData | null {
  const seen = new Set<string>();
  const nodes = list(source.nodes, (entry) => parseNetworkNode(entry, seen));

  if (nodes.length === 0) {
    return null;
  }

  const nodeIds = new Set(nodes.map((node) => node.id));
  const rawEdges = Array.isArray(source.edges) ? source.edges : [];
  const edges: NetworkEdge[] = [];

  for (const [index, entry] of rawEdges.entries()) {
    const parsed = parseNetworkEdge(entry, index, nodeIds);

    if (parsed) {
      edges.push(parsed);
    }
  }

  return {
    nodes,
    edges,
    showDegrees: flag(source.showDegrees) ?? false,
  };
}

export function computeDegrees(
  nodes: ReadonlyArray<Pick<NetworkNode, "id">>,
  edges: ReadonlyArray<Pick<NetworkEdge, "from" | "to" | "directed">>,
): Record<string, NodeDegree> {
  const degrees: Record<string, NodeDegree> = Object.create(null);

  for (const node of nodes) {
    degrees[node.id] = { total: 0, in: 0, out: 0 };
  }

  for (const edge of edges) {
    const fromDeg = Object.hasOwn(degrees, edge.from) ? degrees[edge.from] : undefined;
    const toDeg = Object.hasOwn(degrees, edge.to) ? degrees[edge.to] : undefined;

    if (!fromDeg || !toDeg) {
      continue;
    }

    if (edge.from === edge.to) {
      fromDeg.total += 2;

      if (edge.directed) {
        fromDeg.in += 1;
        fromDeg.out += 1;
      }

      continue;
    }

    fromDeg.total += 1;
    toDeg.total += 1;

    if (edge.directed) {
      fromDeg.out += 1;
      toDeg.in += 1;
    }
  }

  return degrees;
}

export function NetworkGraph({
  data,
  selectedId,
  onSelect,
  onClear,
}: {
  data: NetworkData;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
}) {
  const uid = useId().replaceAll(":", "-");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const placed = layoutNodes(data.nodes);
  const nodeById = new Map(placed.map((node) => [node.id, node]));
  const degrees = computeDegrees(data.nodes, data.edges);
  const geometries = layoutEdges(data.edges, nodeById);
  const neighbors = collectNeighbors(selectedId, data.edges);

  return (
    <div
      className="graph-stage graph-network-stage"
      style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
    >
      <svg
        className="graph-svg graph-network-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-hidden="true"
      >
        <defs>
          <marker
            id={`${uid}-arrow-neutral`}
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path
              d="M 1 1.5 L 8.8 5 L 1 8.5 L 2.8 5 z"
              className="graph-arrow-neutral"
            />
          </marker>
          {ALL_TONES.map((tone) => (
            <marker
              key={tone}
              id={`${uid}-arrow-${tone}`}
              viewBox="0 0 10 10"
              refX="7.5"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path d="M 1 1.5 L 8.8 5 L 1 8.5 L 2.8 5 z" fill={toneColor(tone)} />
            </marker>
          ))}
        </defs>
        <g className="graph-network-edges">
          {geometries.map(({ edge, path, labelX, labelY }) => {
            const incident =
              selectedId !== null &&
              (edge.from === selectedId || edge.to === selectedId);
            const dim = selectedId !== null && !incident;
            const strokeTone = edge.tone
              ? toneColor(edge.tone)
              : incident
                ? toneColor("accent")
                : undefined;
            const markerKey = edge.tone
              ? `${uid}-arrow-${edge.tone}`
              : incident
                ? `${uid}-arrow-accent`
                : `${uid}-arrow-neutral`;

            return (
              <g
                key={edge.id}
                className="graph-edge"
                data-incident={incident ? "true" : undefined}
                data-dim={dim ? "true" : undefined}
              >
                <path
                  className="graph-edge-line"
                  d={path}
                  stroke={strokeTone}
                  strokeDasharray={edge.dashed ? "6 4" : undefined}
                  markerEnd={edge.directed ? `url(#${markerKey})` : undefined}
                />
                {edge.weight && (
                  <g
                    className="graph-edge-weight"
                    transform={`translate(${labelX}, ${labelY})`}
                  >
                    <rect
                      x={-weightWidth(edge.weight) / 2}
                      y={-10}
                      width={weightWidth(edge.weight)}
                      height={20}
                      rx={4}
                    />
                    <text textAnchor="middle" dominantBaseline="central">
                      {edge.weight}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
        <g className="graph-network-nodes">
          {placed.map((node) => {
            const selected = selectedId === node.id;
            const hovered = hoveredId === node.id;
            const neighbor = neighbors.has(node.id);
            const dim = selectedId !== null && !selected && !neighbor;
            const degree = degreeOf(degrees, node.id).total;

            return (
              <g
                key={node.id}
                className="graph-node"
                transform={`translate(${node.x}, ${node.y})`}
                data-selected={selected ? "true" : undefined}
                data-hovered={hovered ? "true" : undefined}
                data-neighbor={neighbor ? "true" : undefined}
                data-dim={dim ? "true" : undefined}
              >
                {selected &&
                  (node.isCircle ? (
                    <circle className="graph-node-ring" r={node.rx + 5} />
                  ) : (
                    <rect
                      className="graph-node-ring"
                      x={-node.rx - 5}
                      y={-node.ry - 5}
                      width={(node.rx + 5) * 2}
                      height={(node.ry + 5) * 2}
                      rx={14}
                    />
                  ))}
                {node.isCircle ? (
                  <circle
                    className="graph-node-shape"
                    r={node.rx}
                    fill={selected ? "var(--choice)" : toneSoft(node.tone)}
                    stroke={selected ? "var(--choice-line)" : toneColor(node.tone)}
                  />
                ) : (
                  <rect
                    className="graph-node-shape"
                    x={-node.rx}
                    y={-node.ry}
                    width={node.rx * 2}
                    height={node.ry * 2}
                    rx={10}
                    fill={selected ? "var(--choice)" : toneSoft(node.tone)}
                    stroke={selected ? "var(--choice-line)" : toneColor(node.tone)}
                  />
                )}
                <text className="graph-node-label" textAnchor="middle">
                  {node.lines.map((line, lineIndex) => {
                    const offset = (lineIndex - (node.lines.length - 1) / 2) * 14 + 4;

                    return (
                      <tspan key={`${node.id}-${offset}-${line}`} x={0} y={offset}>
                        {line}
                      </tspan>
                    );
                  })}
                </text>
                {data.showDegrees && (
                  <g
                    className="graph-degree-tag"
                    transform={`translate(${node.rx - 2}, ${-node.ry + 1})`}
                  >
                    <rect x={-14} y={-9} width={28} height={18} rx={4} />
                    <text textAnchor="middle" dominantBaseline="central">
                      {`g=${degree}`}
                    </text>
                  </g>
                )}
                {node.badge && (
                  <g
                    className="graph-badge-tag"
                    transform={`translate(0, ${node.ry + 13})`}
                  >
                    <rect
                      x={-badgeWidth(node.badge) / 2}
                      y={-8}
                      width={badgeWidth(node.badge)}
                      height={16}
                      rx={4}
                    />
                    <text textAnchor="middle" dominantBaseline="central">
                      {node.badge}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      {placed.map((node) => {
        const degree = degreeOf(degrees, node.id).total;

        return (
          <button
            key={node.id}
            type="button"
            className="graph-hit"
            aria-pressed={selectedId === node.id}
            aria-label={`Vértice ${node.label}, grau ${degree}`}
            style={{
              left: `${(node.x / WIDTH) * 100}%`,
              top: `${(node.y / HEIGHT) * 100}%`,
              width: `${((node.rx * 2 + 12) / WIDTH) * 100}%`,
              height: `${((node.ry * 2 + 12) / HEIGHT) * 100}%`,
            }}
            onPointerEnter={() => setHoveredId(node.id)}
            onPointerLeave={() =>
              setHoveredId((prev) => (prev === node.id ? null : prev))
            }
            onClick={() => onSelect(node.id)}
            onFocus={() => onSelect(node.id)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                onClear();
              }
            }}
          />
        );
      })}
    </div>
  );
}

export function networkNote(data: NetworkData, selectedId: string | null) {
  const degrees = computeDegrees(data.nodes, data.edges);

  if (!selectedId) {
    const oddCount = data.nodes.filter(
      (node) => degreeOf(degrees, node.id).total % 2 === 1,
    ).length;
    const nodeWord = data.nodes.length === 1 ? "vértice" : "vértices";
    const edgeWord = data.edges.length === 1 ? "aresta" : "arestas";
    const parity = data.showDegrees ? ` · ${oddCount} de grau ímpar` : "";

    return `${data.nodes.length} ${nodeWord}, ${data.edges.length} ${edgeWord}${parity}. Clique ou foque um vértice para destacar as arestas incidentes.`;
  }

  const node = data.nodes.find((item) => item.id === selectedId);

  if (!node) {
    return null;
  }

  const deg = degreeOf(degrees, node.id);
  const hasDirected = data.edges.some(
    (edge) => edge.directed && (edge.from === node.id || edge.to === node.id),
  );
  const degreeDetail = hasDirected
    ? `grau ${deg.total} (entrada ${deg.in}, saída ${deg.out})`
    : `grau ${deg.total} (${deg.total % 2 === 0 ? "par" : "ímpar"})`;
  const badgePart = node.badge ? ` · ${node.badge}` : "";
  const notePart = node.note ? ` — ${node.note}` : "";

  return (
    <>
      <strong>{node.label}</strong>
      {` · ${degreeDetail}${badgePart}${notePart}`}
    </>
  );
}

function parseNetworkNode(entry: unknown, seen: Set<string>): NetworkNode | undefined {
  const raw = record(entry);

  if (!raw) {
    return undefined;
  }

  const rawId = text(raw.id);
  const rawLabel = text(raw.label);
  const id = rawId ?? rawLabel;
  const label = rawLabel ?? rawId;

  if (!id || !label || seen.has(id)) {
    return undefined;
  }

  seen.add(id);

  return {
    id,
    label,
    at: point2(raw.at),
    tone: parseTone(raw.tone, "accent"),
    badge: text(raw.badge),
    note: text(raw.note),
  };
}

function parseNetworkEdge(
  entry: unknown,
  index: number,
  nodeIds: Set<string>,
): NetworkEdge | null {
  const raw = record(entry);

  if (!raw) {
    return null;
  }

  const from = text(raw.from);
  const to = text(raw.to);

  if (!from || !to || !nodeIds.has(from) || !nodeIds.has(to)) {
    return null;
  }

  const rawWeight =
    text(raw.weight) ??
    (number(raw.weight) !== undefined ? String(raw.weight) : undefined);

  return {
    id: `e-${index}`,
    from,
    to,
    directed: flag(raw.directed) ?? false,
    weight: rawWeight,
    dashed: flag(raw.dashed) ?? false,
    curve: number(raw.curve),
    tone: raw.tone !== undefined ? parseTone(raw.tone, "accent") : undefined,
    note: text(raw.note),
  };
}

function layoutNodes(nodes: NetworkNode[]): PlacedNode[] {
  const withCoords = nodes.filter((node) => node.at !== undefined);
  const coords = new Map<string, [number, number]>();

  if (withCoords.length === 0) {
    placeCircle(nodes, coords);
  } else {
    placeNormalized(withCoords, coords);

    const missing = nodes.filter((node) => node.at === undefined);

    if (missing.length > 0) {
      placeMissing(missing, coords, nodes.length);
    }
  }

  return nodes.map((node) => {
    const [x, y] = coords.get(node.id) ?? [WIDTH / 2, HEIGHT / 2];
    const metrics = measureVertex(node.label);

    return {
      ...node,
      x,
      y,
      ...metrics,
    };
  });
}

function placeCircle(nodes: NetworkNode[], coords: Map<string, [number, number]>) {
  const count = nodes.length;

  if (count === 1) {
    coords.set(nodes[0].id, [WIDTH / 2, HEIGHT / 2]);
    return;
  }

  if (count === 2) {
    coords.set(nodes[0].id, [170, HEIGHT / 2]);
    coords.set(nodes[1].id, [WIDTH - 170, HEIGHT / 2]);
    return;
  }

  const rx = 188;
  const ry = 112;

  for (const [index, node] of nodes.entries()) {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
    const x = Math.round((WIDTH / 2 + rx * Math.cos(angle)) * 10) / 10;
    const y = Math.round((HEIGHT / 2 + ry * Math.sin(angle)) * 10) / 10;

    coords.set(node.id, [x, y]);
  }
}

function placeNormalized(nodes: NetworkNode[], coords: Map<string, [number, number]>) {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of nodes) {
    const [x, y] = node.at as [number, number];

    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  const fitsCanvas =
    minX >= 36 &&
    maxX <= WIDTH - 36 &&
    minY >= 36 &&
    maxY <= HEIGHT - 36 &&
    (maxX > 20 || maxY > 20);

  if (fitsCanvas) {
    for (const node of nodes) {
      coords.set(node.id, node.at as [number, number]);
    }

    return;
  }

  const rawSpanX = maxX - minX;
  const rawSpanY = maxY - minY;
  const scaleDown = !Number.isFinite(rawSpanX) || !Number.isFinite(rawSpanY) ? 0.5 : 1;
  const spanX = maxX * scaleDown - minX * scaleDown;
  const spanY = maxY * scaleDown - minY * scaleDown;
  const availW = WIDTH - PAD_X * 2;
  const availH = HEIGHT - PAD_Y * 2;

  if (!Number.isFinite(spanX) || !Number.isFinite(spanY)) {
    placeCircle(nodes, coords);
    return;
  }

  if (spanX === 0 && spanY === 0) {
    for (const node of nodes) {
      coords.set(node.id, [WIDTH / 2, HEIGHT / 2]);
    }

    return;
  }

  const scale =
    spanX === 0
      ? availH / spanY
      : spanY === 0
        ? availW / spanX
        : Math.min(availW / spanX, availH / spanY);
  const usedW = spanX * scale;
  const usedH = spanY * scale;

  if (
    !Number.isFinite(scale) ||
    scale <= 0 ||
    !Number.isFinite(usedW) ||
    !Number.isFinite(usedH)
  ) {
    placeCircle(nodes, coords);
    return;
  }

  const originX = (WIDTH - usedW) / 2;
  const originY = (HEIGHT - usedH) / 2;

  for (const node of nodes) {
    const [rawX, rawY] = node.at as [number, number];
    const x =
      spanX === 0 ? WIDTH / 2 : originX + (rawX * scaleDown - minX * scaleDown) * scale;
    const y =
      spanY === 0
        ? HEIGHT / 2
        : originY + (rawY * scaleDown - minY * scaleDown) * scale;

    coords.set(node.id, [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  }
}

function placeMissing(
  missing: NetworkNode[],
  coords: Map<string, [number, number]>,
  totalNodes: number,
) {
  const slots = Math.max(16, totalNodes * 4);
  const rx = 194;
  const ry = 114;

  for (const node of missing) {
    let bestPoint: [number, number] = [WIDTH / 2, HEIGHT / 2];
    let bestDist = -1;

    for (let i = 0; i < slots; i += 1) {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / slots;
      const cx = WIDTH / 2 + rx * Math.cos(angle);
      const cy = HEIGHT / 2 + ry * Math.sin(angle);
      let nearest = Number.POSITIVE_INFINITY;

      for (const [px, py] of coords.values()) {
        nearest = Math.min(nearest, Math.hypot(cx - px, cy - py));
      }

      if (nearest > bestDist) {
        bestDist = nearest;
        bestPoint = [Math.round(cx * 10) / 10, Math.round(cy * 10) / 10];
      }
    }

    coords.set(node.id, bestPoint);
  }
}

function measureVertex(label: string) {
  if (label.length <= 3) {
    return {
      rx: CIRCLE_R,
      ry: CIRCLE_R,
      isCircle: true,
      lines: [label],
    };
  }

  const lines = wrapText(label, 14, 2);
  const longest = Math.max(...lines.map((line) => line.length));
  const rx = Math.max(28, Math.min(64, Math.ceil(longest * 4.1 + 14)));
  const ry = lines.length > 1 ? 22 : 17;

  return {
    rx,
    ry,
    isCircle: false,
    lines,
  };
}

function wrapText(value: string, maxChars: number, maxLines: number): string[] {
  if (value.length <= maxChars) {
    return [value];
  }

  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (lines.length === maxLines - 1) {
      current = current ? `${current} ${word}` : word;
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;

    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines.slice(0, maxLines);
}

function layoutEdges(
  edges: NetworkEdge[],
  nodeById: Map<string, PlacedNode>,
): EdgeGeometry[] {
  const groups = new Map<string, NetworkEdge[]>();

  for (const edge of edges) {
    if (edge.from === edge.to) {
      continue;
    }

    const key = pairKey(edge.from, edge.to);
    const bucket = groups.get(key) ?? [];

    bucket.push(edge);
    groups.set(key, bucket);
  }

  const geometries: EdgeGeometry[] = [];

  for (const edge of edges) {
    const from = nodeById.get(edge.from);
    const to = nodeById.get(edge.to);

    if (!from || !to) {
      continue;
    }

    if (edge.from === edge.to) {
      geometries.push(buildLoop(edge, from));
      continue;
    }

    const key = pairKey(edge.from, edge.to);
    const group = groups.get(key) ?? [edge];
    const index = group.indexOf(edge);
    const offset = resolveCurveOffset(edge, from, to, index, group.length);

    geometries.push(buildEdge(edge, from, to, offset));
  }

  return geometries;
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}\0${b}` : `${b}\0${a}`;
}

function resolveCurveOffset(
  edge: NetworkEdge,
  from: PlacedNode,
  to: PlacedNode,
  index: number,
  total: number,
): number {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);

  if (edge.curve !== undefined) {
    if (edge.curve === 0) {
      return 0;
    }

    if (Math.abs(edge.curve) <= 2) {
      return edge.curve * Math.min(110, Math.max(44, dist * 0.42));
    }

    return Math.max(-120, Math.min(120, edge.curve));
  }

  if (total <= 1) {
    return 0;
  }

  const direction = edge.from < edge.to ? 1 : -1;

  return (index - (total - 1) / 2) * 34 * direction;
}

function buildEdge(
  edge: NetworkEdge,
  from: PlacedNode,
  to: PlacedNode,
  offset: number,
): EdgeGeometry {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const ctrlX = midX + nx * offset;
  const ctrlY = midY + ny * offset;
  const start = trimBoundary(from, ctrlX, ctrlY, 2);
  const end = trimBoundary(to, ctrlX, ctrlY, edge.directed ? 5 : 2);

  if (Math.abs(offset) < 0.5) {
    return {
      edge,
      path: `M ${round(start[0])} ${round(start[1])} L ${round(end[0])} ${round(end[1])}`,
      labelX: round((start[0] + end[0]) / 2),
      labelY: round((start[1] + end[1]) / 2),
    };
  }

  const labelX = 0.25 * start[0] + 0.5 * ctrlX + 0.25 * end[0];
  const labelY = 0.25 * start[1] + 0.5 * ctrlY + 0.25 * end[1];

  return {
    edge,
    path: `M ${round(start[0])} ${round(start[1])} Q ${round(ctrlX)} ${round(ctrlY)} ${round(end[0])} ${round(end[1])}`,
    labelX: round(labelX),
    labelY: round(labelY),
  };
}

function buildLoop(edge: NetworkEdge, node: PlacedNode): EdgeGeometry {
  const vx = node.x - WIDTH / 2;
  const vy = node.y - HEIGHT / 2;
  const len = Math.hypot(vx, vy);
  const ux = len > 4 ? vx / len : 0;
  const uy = len > 4 ? vy / len : -1;
  const px = -uy;
  const py = ux;
  const base = Math.max(node.rx, node.ry);
  const s1x = node.x + ux * base * 0.72 + px * 11;
  const s1y = node.y + uy * base * 0.72 + py * 11;
  const s2x = node.x + ux * (base + 4) * 0.72 - px * 11;
  const s2y = node.y + uy * (base + 4) * 0.72 - py * 11;
  const c1x = node.x + ux * (base + 44) + px * 28;
  const c1y = node.y + uy * (base + 44) + py * 28;
  const c2x = node.x + ux * (base + 44) - px * 28;
  const c2y = node.y + uy * (base + 44) - py * 28;

  return {
    edge,
    path: `M ${round(s1x)} ${round(s1y)} C ${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${round(s2x)} ${round(s2y)}`,
    labelX: round(node.x + ux * (base + 38)),
    labelY: round(node.y + uy * (base + 38)),
  };
}

function trimBoundary(
  node: PlacedNode,
  targetX: number,
  targetY: number,
  pad: number,
): [number, number] {
  const dx = targetX - node.x;
  const dy = targetY - node.y;
  const len = Math.hypot(dx, dy);

  if (len < 0.001) {
    return [node.x, node.y];
  }

  const ux = dx / len;
  const uy = dy / len;

  if (node.isCircle) {
    return [node.x + ux * (node.rx + pad), node.y + uy * (node.ry + pad)];
  }

  const tx = Math.abs(ux) > 0.001 ? node.rx / Math.abs(ux) : Number.POSITIVE_INFINITY;
  const ty = Math.abs(uy) > 0.001 ? node.ry / Math.abs(uy) : Number.POSITIVE_INFINITY;
  const dist = Math.min(tx, ty) + pad;

  return [node.x + ux * dist, node.y + uy * dist];
}

function collectNeighbors(
  selectedId: string | null,
  edges: NetworkEdge[],
): Set<string> {
  const neighbors = new Set<string>();

  if (!selectedId) {
    return neighbors;
  }

  for (const edge of edges) {
    if (edge.from === selectedId) {
      neighbors.add(edge.to);
    }

    if (edge.to === selectedId) {
      neighbors.add(edge.from);
    }
  }

  return neighbors;
}

function weightWidth(label: string): number {
  return Math.max(22, Math.ceil(label.length * 7.2 + 12));
}

function badgeWidth(label: string): number {
  return Math.max(28, Math.ceil(label.length * 6.4 + 12));
}

function degreeOf(degrees: Record<string, NodeDegree>, id: string): NodeDegree {
  if (Object.hasOwn(degrees, id)) {
    return degrees[id];
  }

  return { total: 0, in: 0, out: 0 };
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
