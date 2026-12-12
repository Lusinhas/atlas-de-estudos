import type { ReactNode } from "react";
import { useState } from "react";
import { Frame, record, text } from "~/ui/visuals/shared";
import {
  type CladogramData,
  CladogramGraph,
  cladogramNote,
  hasCladoNode,
  parseCladogram,
} from "./cladogram";
import { type NetworkData, NetworkGraph, networkNote, parseNetwork } from "./network";
import {
  hasPedigreeMember,
  type PedigreeData,
  PedigreeGraph,
  parsePedigree,
  pedigreeNote,
} from "./pedigree";

export type GraphLayout = "network" | "cladogram" | "pedigree";

export type GraphProps = {
  item?: unknown;
  caption?: ReactNode;
  layout?: GraphLayout | (string & {});
  title?: string;
  alt?: string;
  nodes?: unknown;
  edges?: unknown;
  showDegrees?: boolean;
  root?: unknown;
  generations?: unknown;
};

type ParsedGraph =
  | { layout: "network"; data: NetworkData }
  | { layout: "cladogram"; data: CladogramData }
  | { layout: "pedigree"; data: PedigreeData };

export function Graph(props: GraphProps) {
  const source = props.item !== undefined ? record(props.item) : record(props);
  const title = text(source?.title);
  const alt = text(source?.alt);
  const resolvedCaption = hasNode(props.caption)
    ? props.caption
    : text(source?.caption);
  const parsed = source ? parseGraph(source) : null;
  const [selection, setSelection] = useState<{
    item: unknown;
    id: string;
  } | null>(null);
  const selectionMatches =
    selection !== null && (props.item === undefined || selection.item === props.item);
  const rawSelectedId = selectionMatches ? selection.id : null;
  const selectedId =
    rawSelectedId && parsed && hasSelectable(parsed, rawSelectedId)
      ? rawSelectedId
      : null;
  const select = (id: string) => setSelection({ item: props.item, id });
  const clear = () => setSelection(null);

  if (!parsed) {
    return (
      <Frame kind="graph" title={title} alt={alt} caption={resolvedCaption}>
        <p className="graph-empty">{emptyMessage(text(source?.layout))}</p>
      </Frame>
    );
  }

  const tools =
    selectedId !== null ? (
      <button type="button" className="visual-btn" onClick={clear}>
        Limpar seleção
      </button>
    ) : undefined;
  const note = resolveNote(parsed, selectedId);

  return (
    <Frame
      kind="graph"
      title={title}
      alt={alt}
      caption={resolvedCaption}
      tools={tools}
      note={note}
      noteKey={selectedId ?? "default"}
      className={`visual-graph-${parsed.layout}`}
    >
      {parsed.layout === "network" && (
        <NetworkGraph
          data={parsed.data}
          selectedId={selectedId}
          onSelect={select}
          onClear={clear}
        />
      )}
      {parsed.layout === "cladogram" && (
        <CladogramGraph
          data={parsed.data}
          selectedId={selectedId}
          onSelect={select}
          onClear={clear}
        />
      )}
      {parsed.layout === "pedigree" && (
        <PedigreeGraph
          data={parsed.data}
          selectedId={selectedId}
          onSelect={select}
          onClear={clear}
        />
      )}
    </Frame>
  );
}

function parseGraph(source: Record<string, unknown>): ParsedGraph | null {
  const explicit = text(source.layout);
  const layout = explicit ?? inferLayout(source);

  if (layout === "network") {
    const data = parseNetwork(source);

    return data ? { layout, data } : null;
  }

  if (layout === "cladogram") {
    const data = parseCladogram(source);

    return data ? { layout, data } : null;
  }

  if (layout === "pedigree") {
    const data = parsePedigree(source);

    return data ? { layout, data } : null;
  }

  return null;
}

function inferLayout(source: Record<string, unknown>): GraphLayout | null {
  if (source.root !== undefined) {
    return "cladogram";
  }

  if (source.generations !== undefined) {
    return "pedigree";
  }

  if (source.nodes !== undefined) {
    return "network";
  }

  return null;
}

function hasSelectable(parsed: ParsedGraph, id: string): boolean {
  if (parsed.layout === "network") {
    return parsed.data.nodes.some((node) => node.id === id);
  }

  if (parsed.layout === "cladogram") {
    return hasCladoNode(parsed.data.root, id);
  }

  return hasPedigreeMember(parsed.data, id);
}

function resolveNote(parsed: ParsedGraph, selectedId: string | null) {
  if (parsed.layout === "network") {
    return networkNote(parsed.data, selectedId);
  }

  if (parsed.layout === "cladogram") {
    return cladogramNote(parsed.data, selectedId);
  }

  return pedigreeNote(parsed.data, selectedId);
}

function emptyMessage(layout?: string): string {
  if (layout === "cladogram") {
    return "Sem dados para exibir o cladograma.";
  }

  if (layout === "pedigree") {
    return "Sem dados para exibir o heredograma.";
  }

  return "Sem dados para exibir o grafo.";
}

function hasNode(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }

  return node !== undefined && node !== null && node !== false;
}
