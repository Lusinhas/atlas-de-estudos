import { useState } from "react";
import { parseTone, record, type Tone, text, toneColor } from "~/ui/visuals/shared";

export type CladoNode = {
  id?: string;
  label?: string;
  note?: string;
  trait?: string;
  traitTone?: Tone;
  tone?: Tone;
  children?: CladoNode[];
};

export type ParsedCladoNode = {
  id: string;
  label?: string;
  note?: string;
  trait?: string;
  traitTone: Tone;
  tone: Tone;
  children: ParsedCladoNode[];
};

export type CladogramData = {
  root: ParsedCladoNode;
};

export type CladeSummary = {
  ancestorId: string;
  ancestorLabel?: string;
  unitingTrait?: string;
  nodeIds: string[];
  taxa: string[];
  traits: string[];
};

type PlacedCladoNode = {
  node: ParsedCladoNode;
  x: number;
  y: number;
  isLeaf: boolean;
  labelLines: string[];
};

type CladoBranch = {
  id: string;
  node: ParsedCladoNode;
  path: string;
  segStartX: number;
  segEndX: number;
  y: number;
  traitTickX?: number;
  traitLabelX?: number;
  traitLines: string[];
  tone: Tone;
  traitTone: Tone;
};

type CladoLayout = {
  width: number;
  height: number;
  leafX: number;
  nodes: PlacedCladoNode[];
  branches: CladoBranch[];
};

const TOP_PAD = 56;
const BOTTOM_PAD = 42;
const LEFT_PAD = 20;
const RIGHT_PAD = 24;
const ROW_GAP = 56;
const MAX_DEPTH = 12;

export function parseCladogram(source: Record<string, unknown>): CladogramData | null {
  const rawRoot = record(source.root);

  if (!rawRoot) {
    return null;
  }

  const visited = new WeakSet<object>();
  const usedIds = new Set<string>();
  const root = parseNode(rawRoot, "c", 0, "accent", visited, usedIds);

  if (!root) {
    return null;
  }

  if (!root.label && !root.trait && root.children.length === 0) {
    return null;
  }

  return { root };
}

export function collectClade(root: CladoNode, targetId: string): CladeSummary | null {
  if (!root || typeof root !== "object") {
    return null;
  }

  const located = locateNode(root, targetId, "c", new WeakSet());

  if (!located) {
    return null;
  }

  const nodeIds: string[] = [];
  const taxa: string[] = [];
  const traits: string[] = [];
  const seenTraits = new Set<string>();

  walkSubtree(
    located.node,
    located.id,
    nodeIds,
    taxa,
    traits,
    seenTraits,
    new WeakSet(),
  );

  return {
    ancestorId: located.id,
    ancestorLabel: located.node.label,
    unitingTrait: located.node.trait,
    nodeIds,
    taxa,
    traits,
  };
}

export function CladogramGraph({
  data,
  selectedId,
  onSelect,
  onClear,
}: {
  data: CladogramData;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const layout = buildCladoLayout(data.root);
  const clade = selectedId ? collectClade(data.root, selectedId) : null;
  const cladeIds = new Set(clade?.nodeIds ?? []);
  const hasSelection = clade !== null;

  return (
    <div
      className="graph-stage graph-clado-stage"
      style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
    >
      <svg
        className="graph-svg graph-clado-svg"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        aria-hidden="true"
      >
        <g className="graph-clado-branches">
          {layout.branches.map((branch) => {
            const inClade = cladeIds.has(branch.id);
            const dim = hasSelection && !inClade;
            const branchStroke = inClade ? toneColor(branch.tone) : undefined;

            return (
              <g
                key={branch.id}
                className="graph-clado-branch"
                data-clade={inClade ? "true" : undefined}
                data-dim={dim ? "true" : undefined}
              >
                <path
                  className="graph-clado-line"
                  d={branch.path}
                  stroke={branchStroke}
                />
                {branch.node.trait &&
                  branch.traitTickX !== undefined &&
                  branch.traitLabelX !== undefined && (
                    <g className="graph-clado-apomorphy">
                      <line
                        className="graph-clado-tick"
                        x1={branch.traitTickX}
                        y1={branch.y - 7}
                        x2={branch.traitTickX}
                        y2={branch.y + 7}
                        stroke={toneColor(branch.traitTone)}
                      />
                      <text
                        className="graph-clado-trait"
                        x={branch.traitLabelX}
                        textAnchor="middle"
                        fill={toneColor(branch.traitTone)}
                      >
                        {branch.traitLines.map((line, lineIndex) => {
                          const baseOffset = branch.traitLines.length === 2 ? -24 : -13;
                          const dy = baseOffset + lineIndex * 13;

                          return (
                            <tspan
                              key={`${branch.id}-t-${dy}-${line}`}
                              x={branch.traitLabelX}
                              y={branch.y + dy}
                            >
                              {line}
                            </tspan>
                          );
                        })}
                      </text>
                    </g>
                  )}
              </g>
            );
          })}
        </g>
        <g className="graph-clado-nodes">
          {layout.nodes.map((placed) => {
            const { node, x, y, isLeaf, labelLines } = placed;
            const selected = selectedId === node.id;
            const hovered = hoveredId === node.id;
            const inClade = cladeIds.has(node.id);
            const dim = hasSelection && !inClade;

            return (
              <g
                key={node.id}
                className="graph-clado-node"
                data-leaf={isLeaf ? "true" : undefined}
                data-selected={selected ? "true" : undefined}
                data-hovered={hovered ? "true" : undefined}
                data-clade={inClade ? "true" : undefined}
                data-dim={dim ? "true" : undefined}
              >
                {selected && (
                  <circle
                    className="graph-clado-ring"
                    cx={x}
                    cy={y}
                    r={isLeaf ? 9 : 11}
                  />
                )}
                <circle
                  className="graph-clado-dot"
                  cx={x}
                  cy={y}
                  r={isLeaf ? 4.5 : 6.5}
                  fill={
                    selected
                      ? "var(--choice)"
                      : inClade
                        ? toneColor(node.tone)
                        : hovered
                          ? "var(--overlay)"
                          : undefined
                  }
                  stroke={
                    selected
                      ? "var(--choice-line)"
                      : inClade
                        ? toneColor(node.tone)
                        : hovered
                          ? "var(--text)"
                          : undefined
                  }
                />
                {isLeaf && node.label && (
                  <g className="graph-clado-taxon">
                    {inClade && (
                      <rect
                        className="graph-clado-taxon-bg"
                        x={x + 8}
                        y={y - (labelLines.length > 1 ? 15 : 11)}
                        width={taxonPillWidth(labelLines)}
                        height={labelLines.length > 1 ? 30 : 22}
                        rx={4}
                      />
                    )}
                    <text
                      className="graph-clado-taxon-label"
                      x={x + 14}
                      textAnchor="start"
                    >
                      {labelLines.map((line, lineIndex) => {
                        const offset =
                          (lineIndex - (labelLines.length - 1) / 2) * 14 + 4;

                        return (
                          <tspan
                            key={`${node.id}-l-${offset}-${line}`}
                            x={x + 14}
                            y={y + offset}
                          >
                            {line}
                          </tspan>
                        );
                      })}
                    </text>
                  </g>
                )}
                {!isLeaf && node.label && (
                  <text
                    className="graph-clado-ancestor"
                    x={x - 9}
                    y={y + 16}
                    textAnchor="end"
                  >
                    {node.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      {layout.nodes.map((placed) => {
        const { node, x, y, isLeaf, labelLines } = placed;
        const selected = selectedId === node.id;
        const ariaText = isLeaf
          ? `Táxon ${node.label ?? node.id}`
          : node.label
            ? `Nó ancestral ${node.label}`
            : node.trait
              ? `Clado definido por ${node.trait}`
              : `Nó ancestral ${node.id}`;
        const hitWidth = isLeaf ? taxonPillWidth(labelLines) + 22 : 28;
        const hitCenterX = isLeaf ? x + hitWidth / 2 - 4 : x;

        return (
          <button
            key={node.id}
            type="button"
            className="graph-hit"
            aria-pressed={selected}
            aria-label={ariaText}
            style={{
              left: `${(hitCenterX / layout.width) * 100}%`,
              top: `${(y / layout.height) * 100}%`,
              width: `${(hitWidth / layout.width) * 100}%`,
              height: `${(30 / layout.height) * 100}%`,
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

export function cladogramNote(data: CladogramData, selectedId: string | null) {
  if (!selectedId) {
    const summary = collectClade(data.root, data.root.id);
    const taxonCount = summary?.taxa.length ?? 0;
    const traitCount = summary?.traits.length ?? 0;
    const taxonWord = taxonCount === 1 ? "táxon" : "táxons";
    const traitWord = traitCount === 1 ? "caráter derivado" : "caracteres derivados";

    return `${taxonCount} ${taxonWord}, ${traitCount} ${traitWord}. Clique em um nó ancestral para destacar todo o clado monofilético.`;
  }

  const clade = collectClade(data.root, selectedId);
  const node = findParsedNode(data.root, selectedId);

  if (!clade || !node) {
    return null;
  }

  if (node.children.length === 0) {
    const traitPart = node.trait ? ` · Caráter derivado: ${node.trait}` : "";
    const notePart = node.note ? ` — ${node.note}` : "";

    return (
      <>
        <strong>{node.label ?? node.id}</strong>
        {`${traitPart}${notePart}`}
      </>
    );
  }

  const heading = node.label ? `Clado ${node.label}` : "Clado monofilético";
  const taxaText = clade.taxa.join(", ");
  const traitPart = clade.unitingTrait
    ? ` · Caráter compartilhado: ${clade.unitingTrait}`
    : "";
  const notePart = node.note ? ` — ${node.note}` : "";

  return (
    <>
      <strong>{`${heading}:`}</strong>
      {` ${taxaText}${traitPart}${notePart}`}
    </>
  );
}

export function hasCladoNode(root: ParsedCladoNode, targetId: string): boolean {
  return findParsedNode(root, targetId) !== null;
}

function parseNode(
  raw: Record<string, unknown>,
  fallbackId: string,
  depth: number,
  inheritedTone: Tone,
  visited: WeakSet<object>,
  usedIds: Set<string>,
): ParsedCladoNode | null {
  if (depth > MAX_DEPTH || visited.has(raw)) {
    return null;
  }

  visited.add(raw);

  const tone =
    raw.tone !== undefined ? parseTone(raw.tone, inheritedTone) : inheritedTone;
  const traitTone = raw.traitTone !== undefined ? parseTone(raw.traitTone, tone) : tone;
  const desiredId = text(raw.id) ?? fallbackId;
  const id = uniqueId(desiredId, fallbackId, usedIds);
  const children: ParsedCladoNode[] = [];
  const rawChildren = Array.isArray(raw.children) ? raw.children : [];

  for (const [index, entry] of rawChildren.entries()) {
    const childRaw = record(entry);

    if (!childRaw) {
      continue;
    }

    const parsed = parseNode(
      childRaw,
      `${id}-${index}`,
      depth + 1,
      tone,
      visited,
      usedIds,
    );

    if (parsed) {
      children.push(parsed);
    }
  }

  return {
    id,
    label: text(raw.label),
    note: text(raw.note),
    trait: text(raw.trait),
    traitTone,
    tone,
    children,
  };
}

function uniqueId(desired: string, fallback: string, used: Set<string>): string {
  if (!used.has(desired)) {
    used.add(desired);
    return desired;
  }

  let candidate = fallback;
  let suffix = 1;

  while (used.has(candidate)) {
    candidate = `${fallback}-${suffix}`;
    suffix += 1;
  }

  used.add(candidate);

  return candidate;
}

function locateNode(
  node: CladoNode,
  targetId: string,
  fallbackId: string,
  visited: WeakSet<object>,
): { node: CladoNode; id: string } | null {
  if (visited.has(node)) {
    return null;
  }

  visited.add(node);

  const id = node.id?.trim() ? node.id.trim() : fallbackId;

  if (id === targetId) {
    return { node, id };
  }

  const children = node.children ?? [];

  for (const [index, child] of children.entries()) {
    if (!child || typeof child !== "object") {
      continue;
    }

    const found = locateNode(child, targetId, `${id}-${index}`, visited);

    if (found) {
      return found;
    }
  }

  return null;
}

function walkSubtree(
  node: CladoNode,
  id: string,
  nodeIds: string[],
  taxa: string[],
  traits: string[],
  seenTraits: Set<string>,
  visited: WeakSet<object>,
) {
  if (visited.has(node)) {
    return;
  }

  visited.add(node);
  nodeIds.push(id);

  if (node.trait && !seenTraits.has(node.trait)) {
    seenTraits.add(node.trait);
    traits.push(node.trait);
  }

  const children = node.children ?? [];
  let visitedChild = false;

  for (const [index, child] of children.entries()) {
    if (!child || typeof child !== "object" || visited.has(child)) {
      continue;
    }

    visitedChild = true;

    const childId = child.id?.trim() ? child.id.trim() : `${id}-${index}`;

    walkSubtree(child, childId, nodeIds, taxa, traits, seenTraits, visited);
  }

  if (!visitedChild) {
    taxa.push(node.label?.trim() ? node.label.trim() : id);
  }
}

function findParsedNode(
  node: ParsedCladoNode,
  targetId: string,
  visited: WeakSet<object> = new WeakSet(),
): ParsedCladoNode | null {
  if (visited.has(node)) {
    return null;
  }

  visited.add(node);

  if (node.id === targetId) {
    return node;
  }

  for (const child of node.children) {
    const found = findParsedNode(child, targetId, visited);

    if (found) {
      return found;
    }
  }

  return null;
}

function buildCladoLayout(root: ParsedCladoNode): CladoLayout {
  const heights = new Map<string, number>();
  const leafLabels: string[] = [];
  const maxHeight = measureHeight(root, heights, leafLabels);
  const longestLeaf = leafLabels.reduce(
    (max, item) => Math.max(max, Math.min(item.length, 22)),
    8,
  );
  const leafLabelWidth = Math.max(
    112,
    Math.min(198, Math.ceil(longestLeaf * 7.8 + 26)),
  );
  const rootStem = root.trait ? 140 : 38;
  const rootX = LEFT_PAD + rootStem;
  const targetPlotW = 640 - rootX - leafLabelWidth - RIGHT_PAD;
  const stepX =
    maxHeight === 0 ? 144 : Math.max(152, Math.min(176, targetPlotW / maxHeight));
  const leafX = maxHeight === 0 ? rootX + 136 : rootX + maxHeight * stepX;
  const width = Math.max(640, Math.ceil(leafX + leafLabelWidth + RIGHT_PAD));
  const yCoords = new Map<string, number>();
  const leafCounter = { count: 0 };

  assignY(root, yCoords, leafCounter);

  const leafCount = Math.max(1, leafCounter.count);
  const height = Math.max(
    220,
    Math.ceil(TOP_PAD + (leafCount - 1) * ROW_GAP + BOTTOM_PAD),
  );
  const nodes: PlacedCladoNode[] = [];
  const branches: CladoBranch[] = [];
  const rootY = yCoords.get(root.id) ?? TOP_PAD;

  branches.push(
    buildBranch(
      root,
      `M ${round(rootX - rootStem)} ${round(rootY)} H ${round(rootX)}`,
      rootX - rootStem,
      rootX,
      rootY,
      leafX,
    ),
  );

  collectPlacement(root, leafX, stepX, heights, yCoords, nodes, branches);

  return {
    width,
    height,
    leafX,
    nodes,
    branches,
  };
}

function measureHeight(
  node: ParsedCladoNode,
  heights: Map<string, number>,
  leafLabels: string[],
): number {
  if (node.children.length === 0) {
    heights.set(node.id, 0);
    leafLabels.push(node.label ?? node.id);
    return 0;
  }

  let best = 0;

  for (const child of node.children) {
    best = Math.max(best, measureHeight(child, heights, leafLabels));
  }

  const h = best + 1;

  heights.set(node.id, h);

  return h;
}

function assignY(
  node: ParsedCladoNode,
  yCoords: Map<string, number>,
  leafCounter: { count: number },
): number {
  if (node.children.length === 0) {
    const y = TOP_PAD + leafCounter.count * ROW_GAP;

    leafCounter.count += 1;
    yCoords.set(node.id, y);

    return y;
  }

  const childYs = node.children.map((child) => assignY(child, yCoords, leafCounter));
  const y = (childYs[0] + childYs[childYs.length - 1]) / 2;

  yCoords.set(node.id, y);

  return y;
}

function collectPlacement(
  node: ParsedCladoNode,
  leafX: number,
  stepX: number,
  heights: Map<string, number>,
  yCoords: Map<string, number>,
  nodes: PlacedCladoNode[],
  branches: CladoBranch[],
) {
  const isLeaf = node.children.length === 0;
  const h = heights.get(node.id) ?? 0;
  const x = isLeaf ? leafX : leafX - h * stepX;
  const y = yCoords.get(node.id) ?? TOP_PAD;
  const labelLines = isLeaf && node.label ? wrapCladoText(node.label, 22, 2) : [];

  nodes.push({ node, x, y, isLeaf, labelLines });

  for (const child of node.children) {
    const childLeaf = child.children.length === 0;
    const childH = heights.get(child.id) ?? 0;
    const childX = childLeaf ? leafX : leafX - childH * stepX;
    const childY = yCoords.get(child.id) ?? TOP_PAD;
    const path = `M ${round(x)} ${round(y)} V ${round(childY)} H ${round(childX)}`;

    branches.push(buildBranch(child, path, x, childX, childY, leafX));
    collectPlacement(child, leafX, stepX, heights, yCoords, nodes, branches);
  }
}

function buildBranch(
  node: ParsedCladoNode,
  path: string,
  segStartX: number,
  segEndX: number,
  y: number,
  leafX: number,
): CladoBranch {
  if (!node.trait) {
    return {
      id: node.id,
      node,
      path,
      segStartX,
      segEndX,
      y,
      traitLines: [],
      tone: node.tone,
      traitTone: node.traitTone,
    };
  }

  const traitLines = wrapCladoText(node.trait, 24, 2);
  const span = Math.max(24, segEndX - segStartX);
  const rawTick = segStartX + Math.min(span * 0.52, span - 22);
  const traitTickX = round(Math.max(segStartX + 14, Math.min(segEndX - 18, rawTick)));
  const maxChars = Math.max(...traitLines.map((line) => line.length));
  const halfLabel = Math.ceil(maxChars * 3.2) + 6;
  const minLeft = Math.max(LEFT_PAD + halfLabel, segStartX + halfLabel + 6);
  const maxRight = leafX - 10;
  const maxPos = Math.max(minLeft, maxRight - halfLabel);
  const traitLabelX = round(Math.max(minLeft, Math.min(maxPos, traitTickX)));

  return {
    id: node.id,
    node,
    path,
    segStartX,
    segEndX,
    y,
    traitTickX,
    traitLabelX,
    traitLines,
    tone: node.tone,
    traitTone: node.traitTone,
  };
}

function wrapCladoText(value: string, maxChars: number, maxLines: number): string[] {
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

    const next = current ? `${current} ${word}` : word;

    if (next.length <= maxChars || !current) {
      current = next;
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

function taxonPillWidth(lines: string[]): number {
  const longest = lines.reduce((max, line) => Math.max(max, line.length), 4);

  return Math.max(56, Math.ceil(longest * 7.4 + 16));
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
