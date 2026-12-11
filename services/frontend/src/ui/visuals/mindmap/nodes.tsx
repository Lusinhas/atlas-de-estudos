import type { KeyboardEvent } from "react";
import { toneColor } from "~/ui/visuals/shared";
import {
  countDescendants,
  type MapEdge,
  type MapLayout,
  type MapNode,
  type PositionedNode,
} from "./tree";

type GraphProps = {
  layout: MapLayout;
  selectedId: string;
  title?: string;
  rootLabel: string;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
};

type ListProps = {
  root: MapNode;
  collapsedIds: ReadonlySet<string>;
  selectedId: string;
  title?: string;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
};

type BranchProps = {
  node: MapNode;
  depth: number;
  collapsedIds: ReadonlySet<string>;
  selectedId: string;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
};

export function MindmapGraph({
  layout,
  selectedId,
  title,
  rootLabel,
  onSelect,
  onToggle,
}: GraphProps) {
  const boardLabel = title ? `Mapa mental: ${title}` : `Mapa mental: ${rootLabel}`;

  return (
    <div className="mindmap-scroll">
      <section
        className="mindmap-board"
        aria-label={boardLabel}
        style={{
          width: "100%",
          maxWidth: `${layout.width}px`,
          minWidth: `${Math.min(layout.width, 620)}px`,
          aspectRatio: `${layout.width} / ${layout.height}`,
        }}
      >
        <EdgeLayer
          edges={layout.edges}
          width={layout.width}
          height={layout.height}
          selectedId={selectedId}
        />
        {layout.nodes.map((node) => (
          <NodeCard
            key={node.id}
            node={node}
            boardWidth={layout.width}
            boardHeight={layout.height}
            selected={node.id === selectedId}
            onSelect={onSelect}
            onToggle={onToggle}
          />
        ))}
      </section>
    </div>
  );
}

export function MindmapList({
  root,
  collapsedIds,
  selectedId,
  title,
  onSelect,
  onToggle,
}: ListProps) {
  const listLabel = title
    ? `Estrutura de tópicos: ${title}`
    : `Estrutura de tópicos: ${root.label}`;

  return (
    <ul className="mindmap-list" aria-label={listLabel}>
      <BranchItem
        node={root}
        depth={0}
        collapsedIds={collapsedIds}
        selectedId={selectedId}
        onSelect={onSelect}
        onToggle={onToggle}
      />
    </ul>
  );
}

function EdgeLayer({
  edges,
  width,
  height,
  selectedId,
}: {
  edges: MapEdge[];
  width: number;
  height: number;
  selectedId: string;
}) {
  return (
    <svg
      className="mindmap-links"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
    >
      {edges.map((edge) => (
        <path
          key={edge.id}
          className="mindmap-edge"
          d={edge.d}
          stroke={toneColor(edge.tone)}
          data-active={
            edge.from === selectedId || edge.to === selectedId ? "true" : undefined
          }
        />
      ))}
    </svg>
  );
}

function NodeCard({
  node,
  boardWidth,
  boardHeight,
  selected,
  onSelect,
  onToggle,
}: {
  node: PositionedNode;
  boardWidth: number;
  boardHeight: number;
  selected: boolean;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  const collapsible = !node.isRoot && node.hasChildren;

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!collapsible || event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    onSelect(node.id);
    onToggle(node.id);
  }

  return (
    <div
      className="mindmap-node"
      data-tone={node.tone}
      data-dir={node.dir}
      data-root={node.isRoot ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      data-collapsible={collapsible ? "true" : undefined}
      style={{
        left: percent(node.x, boardWidth),
        top: percent(node.y, boardHeight),
        width: percent(node.width, boardWidth),
        height: percent(node.height, boardHeight),
      }}
    >
      <button
        type="button"
        className="mindmap-card"
        aria-pressed={selected}
        onClick={() => onSelect(node.id)}
        onDoubleClick={collapsible ? () => onToggle(node.id) : undefined}
        onKeyDown={collapsible ? onKeyDown : undefined}
      >
        {node.label}
      </button>
      {collapsible && (
        <button
          type="button"
          className="mindmap-toggle"
          data-side={node.dir === -1 ? "left" : undefined}
          aria-expanded={!node.collapsed}
          aria-label={toggleLabel(node.label, node.collapsed, node.descendantCount)}
          onClick={() => onToggle(node.id)}
        >
          {node.collapsed ? `+${node.descendantCount}` : "\u2212"}
        </button>
      )}
    </div>
  );
}

function BranchItem({
  node,
  depth,
  collapsedIds,
  selectedId,
  onSelect,
  onToggle,
}: BranchProps) {
  const isRoot = depth === 0;
  const collapsible = !isRoot && node.children.length > 0;
  const collapsed = collapsible && collapsedIds.has(node.id);
  const selected = node.id === selectedId;
  const descendants = collapsible ? countDescendants(node) : 0;

  return (
    <li className="mindmap-item" data-tone={node.tone}>
      <div className="mindmap-row">
        <button
          type="button"
          className="mindmap-item-btn"
          aria-pressed={selected}
          data-root={isRoot ? "true" : undefined}
          data-selected={selected ? "true" : undefined}
          onClick={() => onSelect(node.id)}
        >
          {node.label}
        </button>
        {collapsible && (
          <button
            type="button"
            className="mindmap-toggle"
            aria-expanded={!collapsed}
            aria-label={toggleLabel(node.label, collapsed, descendants)}
            onClick={() => onToggle(node.id)}
          >
            {collapsed ? `+${descendants}` : "\u2212"}
          </button>
        )}
      </div>
      {node.children.length > 0 && !collapsed && (
        <ul className="mindmap-branch">
          {node.children.map((child) => (
            <BranchItem
              key={child.id}
              node={child}
              depth={depth + 1}
              collapsedIds={collapsedIds}
              selectedId={selectedId}
              onSelect={onSelect}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function percent(value: number, total: number): string {
  if (total <= 0) {
    return "0%";
  }

  return `${Number(((value / total) * 100).toFixed(4))}%`;
}

function toggleLabel(label: string, collapsed: boolean, count: number): string {
  if (!collapsed) {
    return `Recolher ${label}`;
  }

  const suffix = count === 1 ? "subtópico oculto" : "subtópicos ocultos";

  return `Expandir ${label} (${count} ${suffix})`;
}
