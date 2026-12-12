import { type ReactNode, useMemo, useState } from "react";
import { Frame } from "~/ui/visuals/shared";
import { MindmapGraph, MindmapList } from "./nodes";
import {
  buildLayout,
  collectBranches,
  collectCollapsed,
  countDescendants,
  findNode,
  type MapNode,
  type MindmapLayout,
  parseMindmap,
} from "./tree";

export type MindmapProps = {
  item?: unknown;
  title?: string;
  caption?: ReactNode;
  alt?: string;
  layout?: MindmapLayout | (string & {});
  root?: unknown;
};

export function Mindmap({ item, title, caption, alt, layout, root }: MindmapProps) {
  const rawCaption =
    item === undefined && typeof caption === "string" ? caption : undefined;
  const parsed = useMemo(
    () =>
      parseMindmap(
        item !== undefined ? item : { title, caption: rawCaption, alt, layout, root },
      ),
    [item, title, rawCaption, alt, layout, root],
  );

  if (!parsed) {
    return null;
  }

  const resolvedCaption = hasNode(caption) ? caption : parsed.caption;

  return (
    <MindmapStage
      title={parsed.title}
      caption={resolvedCaption}
      alt={parsed.alt}
      layoutMode={parsed.layout}
      root={parsed.root}
    />
  );
}

type StageProps = {
  title?: string;
  caption?: ReactNode;
  alt?: string;
  layoutMode: MindmapLayout;
  root: MapNode;
};

function MindmapStage({ title, caption, alt, layoutMode, root }: StageProps) {
  const [prevRoot, setPrevRoot] = useState(root);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => collectCollapsed(root));
  const [selectedId, setSelectedId] = useState<string>(() => root.id);
  let activeCollapsed = collapsed;
  let pendingSelected = selectedId;

  if (prevRoot !== root) {
    activeCollapsed = collectCollapsed(root);
    pendingSelected = root.id;
    setPrevRoot(root);
    setCollapsed(activeCollapsed);
    setSelectedId(pendingSelected);
  }

  const layout = useMemo(
    () => buildLayout(root, activeCollapsed, layoutMode),
    [root, activeCollapsed, layoutMode],
  );
  const visibleIds = useMemo(
    () => new Set(layout.nodes.map((node) => node.id)),
    [layout.nodes],
  );
  const activeId = visibleIds.has(pendingSelected) ? pendingSelected : root.id;
  const selected = findNode(root, activeId) ?? root;
  const branchIds = useMemo(() => collectBranches(root), [root]);
  const allBranchesCollapsed =
    branchIds.length > 0 && branchIds.every((id) => activeCollapsed.has(id));
  const totalTopics = useMemo(() => countDescendants(root), [root]);

  function toggleNode(id: string) {
    setCollapsed((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function expandAll() {
    setCollapsed(new Set());
  }

  function collapseBranches() {
    setCollapsed(new Set(branchIds));
  }

  const tools =
    layout.totalCollapsible > 0 ? (
      <>
        <button
          type="button"
          className="visual-btn"
          disabled={activeCollapsed.size === 0}
          onClick={expandAll}
        >
          Expandir tudo
        </button>
        <button
          type="button"
          className="visual-btn"
          disabled={allBranchesCollapsed}
          onClick={collapseBranches}
        >
          Recolher ramos
        </button>
      </>
    ) : undefined;

  const stageKey = useMemo(
    () => [...activeCollapsed].sort().join(","),
    [activeCollapsed],
  );

  return (
    <Frame
      kind="mindmap"
      title={title}
      caption={caption}
      alt={alt ?? root.label}
      tools={tools}
      stageKey={stageKey}
      note={formatNote(selected, totalTopics)}
      noteKey={activeId}
    >
      <MindmapGraph
        layout={layout}
        selectedId={activeId}
        title={title}
        rootLabel={root.label}
        onSelect={setSelectedId}
        onToggle={toggleNode}
      />
      <MindmapList
        root={root}
        collapsedIds={activeCollapsed}
        selectedId={activeId}
        title={title}
        onSelect={setSelectedId}
        onToggle={toggleNode}
      />
    </Frame>
  );
}

function formatNote(selected: MapNode, totalTopics: number) {
  if (selected.note) {
    return (
      <>
        <strong>{selected.label}:</strong> {selected.note}
      </>
    );
  }

  const count = countDescendants(selected);

  if (count > 0) {
    const label = count === 1 ? "subtópico" : "subtópicos";

    return (
      <>
        <strong>{selected.label}:</strong> {count} {label}. Clique nos nós para explorar
        notas e ramos.
      </>
    );
  }

  const totalLabel = totalTopics === 1 ? "subtópico" : "subtópicos";

  return (
    <>
      <strong>{selected.label}:</strong> {totalTopics} {totalLabel} no mapa. Clique nos
      nós para explorar.
    </>
  );
}

function hasNode(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }

  return node !== undefined && node !== null && node !== false;
}
