import { flag, parseTone, record, records, type Tone, text } from "~/ui/visuals/shared";

export type MindmapLayout = "tree" | "radial";

export type MapNode = {
  id: string;
  label: string;
  note?: string;
  tone: Tone;
  collapsed: boolean;
  children: MapNode[];
};

export type MindmapData = {
  title?: string;
  caption?: string;
  alt?: string;
  layout: MindmapLayout;
  root: MapNode;
};

export type NodeMetrics = {
  width: number;
  height: number;
  lines: string[];
};

export type PositionedNode = NodeMetrics & {
  id: string;
  label: string;
  note?: string;
  tone: Tone;
  depth: number;
  isRoot: boolean;
  dir: -1 | 0 | 1;
  x: number;
  y: number;
  hasChildren: boolean;
  collapsed: boolean;
  descendantCount: number;
};

export type MapEdge = {
  id: string;
  from: string;
  to: string;
  tone: Tone;
  d: string;
};

export type MapLayout = {
  width: number;
  height: number;
  mode: MindmapLayout;
  bilateral: boolean;
  nodes: PositionedNode[];
  edges: MapEdge[];
  totalCollapsible: number;
};

type Subtree = {
  item: PositionedNode;
  band: number;
  children: Subtree[];
};

type EdgeLink = {
  from: PositionedNode;
  to: PositionedNode;
  dir: -1 | 1;
};

const GAP_X = 32;
const GAP_Y = 14;
const PAD_X = 16;
const PAD_Y = 24;
const BRANCH_TONES: readonly Tone[] = ["accent", "success", "warning", "area"];

export function parseMindmap(value: unknown): MindmapData | null {
  const source = record(value);
  const rootRaw = source ? record(source.root) : null;

  if (!source || !rootRaw) {
    return null;
  }

  const root = parseNode(rootRaw, 0, "r", "accent", new Set(), new Set(), {
    total: 0,
  });

  if (!root) {
    return null;
  }

  return {
    title: text(source.title),
    caption: text(source.caption),
    alt: text(source.alt),
    layout: text(source.layout) === "radial" ? "radial" : "tree",
    root,
  };
}

export function measureNode(label: string, isRoot = false): NodeMetrics {
  const clean = label.trim().replace(/\s+/g, " ") || label;
  const lines = wrapLabel(clean);
  const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const rawWidth = Math.ceil(longest * (isRoot ? 7.8 : 7.2) + (isRoot ? 28 : 48));
  const width = Math.min(isRoot ? 190 : 184, Math.max(isRoot ? 112 : 108, rawWidth));

  return {
    width,
    height: lines.length * (isRoot ? 19 : 17) + (isRoot ? 22 : 18),
    lines,
  };
}

export function buildLayout(
  root: MapNode,
  collapsedIds: ReadonlySet<string> = new Set(),
  mode: MindmapLayout = "tree",
): MapLayout {
  const counts = new Map<string, number>();
  const leaves = new Map<string, number>();
  const totalCollapsible = countTree(root, 0, counts, leaves);
  const bilateral = mode === "radial" || root.children.length >= 4;
  const { right, left } = splitBranches(root.children, bilateral, leaves);
  const rootCollapsed = root.children.length > 0 && collapsedIds.has(root.id);
  const rootNode = toPositioned(root, 0, 0, rootCollapsed, counts);
  const nodes: PositionedNode[] = [rootNode];
  const links: EdgeLink[] = [];

  rootNode.y = -rootNode.height / 2;

  if (!rootCollapsed) {
    const rightTrees = right.map((c) => buildSubtree(c, 1, 1, collapsedIds, counts));
    const leftTrees = left.map((c) => buildSubtree(c, 1, -1, collapsedIds, counts));

    placeSide(rightTrees, rootNode.width + GAP_X, 1, rootNode, nodes, links);
    placeSide(leftTrees, -GAP_X, -1, rootNode, nodes, links);
  }

  return finalizeLayout(nodes, links, mode, bilateral, totalCollapsible);
}

export function collectCollapsed(
  node: MapNode,
  depth = 0,
  ids = new Set<string>(),
): Set<string> {
  if (depth > 0 && node.children.length > 0 && node.collapsed) {
    ids.add(node.id);
  }

  for (const child of node.children) {
    collectCollapsed(child, depth + 1, ids);
  }

  return ids;
}

export function collectBranches(root: MapNode): string[] {
  return root.children.filter((child) => child.children.length > 0).map((c) => c.id);
}

export function countDescendants(node: MapNode): number {
  return node.children.reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}

export function findNode(root: MapNode, id: string): MapNode | undefined {
  if (root.id === id) {
    return root;
  }

  for (const child of root.children) {
    const found = findNode(child, id);

    if (found) {
      return found;
    }
  }

  return undefined;
}

function parseNode(
  raw: Record<string, unknown>,
  depth: number,
  path: string,
  fallback: Tone,
  used: Set<string>,
  ancestors: Set<object>,
  counter: { total: number },
): MapNode | null {
  const label = text(raw.label);

  if (!label || depth > 8 || counter.total >= 250 || ancestors.has(raw)) {
    return null;
  }

  counter.total += 1;

  const id = claimId(text(raw.id), path, used);
  const tone = parseTone(raw.tone, fallback);
  const children: MapNode[] = [];

  ancestors.add(raw);

  for (const [i, entry] of records(raw.children).entries()) {
    const branchTone = depth === 0 ? BRANCH_TONES[i % BRANCH_TONES.length] : tone;
    const child = parseNode(
      entry,
      depth + 1,
      `${path}-${i}`,
      branchTone,
      used,
      ancestors,
      counter,
    );

    if (child) {
      children.push(child);
    }
  }

  ancestors.delete(raw);

  return {
    id,
    label,
    note: text(raw.note),
    tone,
    collapsed: flag(raw.collapsed) === true,
    children,
  };
}

function claimId(rawId: string | undefined, path: string, used: Set<string>): string {
  let id = rawId && !used.has(rawId) ? rawId : path;

  while (used.has(id)) {
    id = `${path}-${used.size}`;
  }

  used.add(id);

  return id;
}

function wrapLabel(clean: string): string[] {
  return packWords(clean, 18);
}

function packWords(clean: string, limit: number): string[] {
  const lines: string[] = [];
  let current = "";

  for (const word of clean.split(" ")) {
    for (let offset = 0; offset < word.length; offset += limit) {
      const part = word.slice(offset, offset + limit);

      if (!current) {
        current = part;
      } else if (current.length + 1 + part.length <= limit) {
        current = `${current} ${part}`;
      } else {
        lines.push(current);
        current = part;
      }
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

function countTree(
  node: MapNode,
  depth: number,
  counts: Map<string, number>,
  leaves: Map<string, number>,
): number {
  let descendants = 0;
  let collapsible = depth > 0 && node.children.length > 0 ? 1 : 0;
  let leafTotal = node.children.length === 0 ? 1 : 0;

  for (const child of node.children) {
    collapsible += countTree(child, depth + 1, counts, leaves);
    descendants += 1 + (counts.get(child.id) ?? 0);
    leafTotal += leaves.get(child.id) ?? 1;
  }

  counts.set(node.id, descendants);
  leaves.set(node.id, leafTotal);

  return collapsible;
}

function splitBranches(
  branches: MapNode[],
  bilateral: boolean,
  leaves: Map<string, number>,
): { right: MapNode[]; left: MapNode[] } {
  if (!bilateral || branches.length < 2) {
    return { right: branches, left: [] };
  }

  const ranked = branches
    .map((branch, index) => ({ branch, index, weight: leaves.get(branch.id) ?? 1 }))
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  const right: typeof ranked = [];
  const left: typeof ranked = [];
  let weights = [0, 0];

  for (const item of ranked) {
    if (weights[0] <= weights[1]) {
      right.push(item);
      weights = [weights[0] + item.weight, weights[1]];
    } else {
      left.push(item);
      weights = [weights[0], weights[1] + item.weight];
    }
  }

  return {
    right: right.sort((a, b) => a.index - b.index).map((item) => item.branch),
    left: left.sort((a, b) => a.index - b.index).map((item) => item.branch),
  };
}

function toPositioned(
  node: MapNode,
  depth: number,
  dir: -1 | 0 | 1,
  collapsed: boolean,
  counts: Map<string, number>,
): PositionedNode {
  const metrics = measureNode(node.label, depth === 0);

  return {
    ...metrics,
    id: node.id,
    label: node.label,
    note: node.note,
    tone: node.tone,
    depth,
    isRoot: depth === 0,
    dir,
    x: 0,
    y: 0,
    hasChildren: node.children.length > 0,
    collapsed,
    descendantCount: counts.get(node.id) ?? 0,
  };
}

function buildSubtree(
  node: MapNode,
  depth: number,
  dir: -1 | 1,
  collapsedIds: ReadonlySet<string>,
  counts: Map<string, number>,
): Subtree {
  const collapsed = node.children.length > 0 && collapsedIds.has(node.id);
  const item = toPositioned(node, depth, dir, collapsed, counts);
  const children = collapsed
    ? []
    : node.children.map((c) => buildSubtree(c, depth + 1, dir, collapsedIds, counts));

  return {
    item,
    band: Math.max(item.height, stackHeight(children)),
    children,
  };
}

function stackHeight(trees: Subtree[]): number {
  return trees.reduce(
    (sum, tree, index) => sum + tree.band + (index > 0 ? GAP_Y : 0),
    0,
  );
}

function placeSide(
  trees: Subtree[],
  anchorX: number,
  dir: -1 | 1,
  parent: PositionedNode,
  nodes: PositionedNode[],
  links: EdgeLink[],
) {
  let cursorY = -stackHeight(trees) / 2;

  for (const tree of trees) {
    placeSubtree(tree, anchorX, cursorY, dir, parent, nodes, links);
    cursorY += tree.band + GAP_Y;
  }
}

function placeSubtree(
  tree: Subtree,
  anchorX: number,
  bandTop: number,
  dir: -1 | 1,
  parent: PositionedNode,
  nodes: PositionedNode[],
  links: EdgeLink[],
) {
  const { item } = tree;

  item.x = dir === 1 ? anchorX : anchorX - item.width;
  item.y = bandTop + (tree.band - item.height) / 2;
  nodes.push(item);
  links.push({ from: parent, to: item, dir });

  if (!tree.children.length) {
    return;
  }

  let cursorY = bandTop + (tree.band - stackHeight(tree.children)) / 2;
  const nextX = dir === 1 ? item.x + item.width + GAP_X : item.x - GAP_X;

  for (const child of tree.children) {
    placeSubtree(child, nextX, cursorY, dir, item, nodes, links);
    cursorY += child.band + GAP_Y;
  }
}

function finalizeLayout(
  nodes: PositionedNode[],
  links: EdgeLink[],
  mode: MindmapLayout,
  bilateral: boolean,
  totalCollapsible: number,
): MapLayout {
  const minX = Math.min(...nodes.map((node) => node.x));
  const minY = Math.min(...nodes.map((node) => node.y));
  const maxX = Math.max(...nodes.map((node) => node.x + node.width));
  const maxY = Math.max(...nodes.map((node) => node.y + node.height));

  for (const node of nodes) {
    node.x = Math.round(node.x + PAD_X - minX);
    node.y = Math.round(node.y + PAD_Y - minY);
  }

  return {
    width: Math.round(maxX - minX + PAD_X * 2),
    height: Math.round(maxY - minY + PAD_Y * 2),
    mode,
    bilateral,
    nodes,
    edges: links.map(buildEdge),
    totalCollapsible,
  };
}

function buildEdge(link: EdgeLink): MapEdge {
  const x1 = link.dir === 1 ? link.from.x + link.from.width : link.from.x;
  const y1 = Math.round(link.from.y + link.from.height / 2);
  const x2 = link.dir === 1 ? link.to.x : link.to.x + link.to.width;
  const y2 = Math.round(link.to.y + link.to.height / 2);
  const cx1 = Math.round(x1 + (x2 - x1) * 0.5);
  const cx2 = Math.round(x2 - (x2 - x1) * 0.5);

  return {
    id: `${link.from.id}->${link.to.id}`,
    from: link.from.id,
    to: link.to.id,
    tone: link.to.tone,
    d: `M ${x1} ${y1} C ${cx1} ${y1} ${cx2} ${y2} ${x2} ${y2}`,
  };
}
