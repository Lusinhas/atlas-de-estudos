import type { ReactNode } from "react";
import { useState } from "react";
import {
  Frame,
  flag,
  formatNumber,
  list,
  number,
  parseTone,
  point2,
  record,
  records,
  type Tone,
  text,
} from "~/ui/visuals/shared";
import {
  type CycleData,
  CycleDiagram,
  type FlowData,
  FlowDiagram,
  type FlowEdge,
  type FlowStep,
} from "./flow";
import { type GridCell, type GridData, GridDiagram } from "./grid";
import {
  resultantVector,
  type ScaleData,
  ScaleDiagram,
  type ScaleStop,
  type VectorItem,
  type VectorsData,
  VectorsDiagram,
} from "./vectors";

export type DiagramProps = {
  item: unknown;
  caption?: ReactNode;
};

type ParsedDiagram =
  | { layout: "flow"; data: FlowData }
  | { layout: "cycle"; data: CycleData }
  | { layout: "grid"; data: GridData }
  | { layout: "vectors"; data: VectorsData }
  | { layout: "scale"; data: ScaleData };

const defaultTones: Tone[] = ["accent", "area", "success", "warning", "danger"];

export function Diagram({ item, caption }: DiagramProps) {
  const source = record(item);
  const title = text(source?.title);
  const alt = text(source?.alt);
  const resolvedCaption = hasNode(caption) ? caption : text(source?.caption);
  const parsed = source ? parseDiagram(source) : null;
  const [selection, setSelection] = useState<{ item: unknown; id: string } | null>(
    null,
  );
  const [resultantState, setResultantState] = useState<{
    item: unknown;
    value: boolean;
  } | null>(null);
  const selectedId =
    selection !== null && selection.item === item ? selection.id : null;
  const select = (id: string) => setSelection({ item, id });
  const initialResultant = parsed?.layout === "vectors" ? parsed.data.resultant : false;
  const showResultant =
    resultantState !== null && resultantState.item === item
      ? resultantState.value
      : initialResultant;

  if (!parsed) {
    return (
      <Frame kind="diagram" title={title} alt={alt} caption={resolvedCaption}>
        <p className="diagram-empty">Sem dados para exibir o diagrama.</p>
      </Frame>
    );
  }

  const tools =
    parsed.layout === "vectors" && parsed.data.vectors.length >= 2 ? (
      <button
        type="button"
        className="visual-btn"
        aria-pressed={showResultant}
        onClick={() => setResultantState({ item, value: !showResultant })}
      >
        {showResultant ? "Ocultar resultante" : "Mostrar resultante"}
      </button>
    ) : undefined;

  const note = resolveNote(parsed, selectedId, showResultant);

  return (
    <Frame
      kind="diagram"
      title={title}
      alt={alt}
      caption={resolvedCaption}
      tools={tools}
      note={note}
    >
      {parsed.layout === "flow" && (
        <FlowDiagram data={parsed.data} selectedId={selectedId} onSelect={select} />
      )}
      {parsed.layout === "cycle" && (
        <CycleDiagram data={parsed.data} selectedId={selectedId} onSelect={select} />
      )}
      {parsed.layout === "grid" && (
        <GridDiagram data={parsed.data} selectedId={selectedId} onSelect={select} />
      )}
      {parsed.layout === "vectors" && (
        <VectorsDiagram
          data={parsed.data}
          showResultant={showResultant}
          selectedId={selectedId}
          onSelect={select}
        />
      )}
      {parsed.layout === "scale" && (
        <ScaleDiagram data={parsed.data} selectedId={selectedId} onSelect={select} />
      )}
    </Frame>
  );
}

function parseDiagram(source: Record<string, unknown>): ParsedDiagram | null {
  const layout = text(source.layout);

  if (layout === "flow") {
    const data = parseFlow(source);

    return data ? { layout, data } : null;
  }

  if (layout === "cycle") {
    const data = parseCycle(source);

    return data ? { layout, data } : null;
  }

  if (layout === "grid") {
    const data = parseGrid(source);

    return data ? { layout, data } : null;
  }

  if (layout === "vectors") {
    const data = parseVectors(source);

    return data ? { layout, data } : null;
  }

  if (layout === "scale") {
    const data = parseScale(source);

    return data ? { layout, data } : null;
  }

  return null;
}

function parseFlow(source: Record<string, unknown>): FlowData | null {
  const seen = new Set<string>();
  const steps: FlowStep[] = [];

  for (const entry of records(source.steps)) {
    const label = text(entry.label);

    if (!label) {
      continue;
    }

    const baseId = text(entry.id) ?? `step-${steps.length + 1}`;
    const id = uniqueId(baseId, seen);

    seen.add(id);
    steps.push({
      id,
      label,
      sublabel: text(entry.sublabel),
      note: text(entry.note),
      tone: entry.tone !== undefined ? parseTone(entry.tone) : undefined,
      arrow: text(entry.arrow),
    });
  }

  if (steps.length === 0) {
    return null;
  }

  let edges: FlowEdge[] = [];

  if (source.edges === undefined) {
    edges = steps.slice(0, -1).map((step, index) => ({
      from: step.id,
      to: steps[index + 1].id,
      label: step.arrow,
      dashed: false,
    }));
  } else {
    for (const entry of records(source.edges)) {
      const from = text(entry.from);
      const to = text(entry.to);

      if (!from || !to || from === to || !seen.has(from) || !seen.has(to)) {
        continue;
      }

      edges.push({
        from,
        to,
        label: text(entry.label),
        dashed: flag(entry.dashed) ?? false,
      });
    }
  }

  return { steps, edges };
}

function parseCycle(source: Record<string, unknown>): CycleData | null {
  const steps = records(source.steps).flatMap((entry, index) => {
    const label = text(entry.label);

    if (!label) {
      return [];
    }

    return [
      {
        id: `cycle-${index + 1}`,
        label,
        sublabel: text(entry.sublabel),
        note: text(entry.note),
        tone: entry.tone !== undefined ? parseTone(entry.tone) : undefined,
        arrow: text(entry.arrow),
      },
    ];
  });

  if (steps.length === 0) {
    return null;
  }

  return {
    center: text(source.center),
    steps,
  };
}

function parseGrid(source: Record<string, unknown>): GridData | null {
  const columns = list(source.columns, text);
  const rows = list(source.rows, text);
  const cells = list(source.cells, parseGridRow);
  const hasContent = cells.some((row) => row.some((cell) => cell !== null));

  if (!hasContent) {
    return null;
  }

  return {
    corner: text(source.corner),
    columns,
    rows,
    cells,
  };
}

function parseGridRow(value: unknown): Array<GridCell | null> | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.map((entry) => {
    if (typeof entry === "string") {
      const label = text(entry);

      return label ? { label } : null;
    }

    const obj = record(entry);

    if (!obj) {
      return null;
    }

    const label = text(obj.label);

    if (!label) {
      return null;
    }

    return {
      label,
      sublabel: text(obj.sublabel),
      tone: obj.tone !== undefined ? parseTone(obj.tone) : undefined,
      note: text(obj.note),
    };
  });
}

function parseVectors(source: Record<string, unknown>): VectorsData | null {
  const vectors: VectorItem[] = [];

  for (const entry of records(source.vectors)) {
    const to = point2(entry.to);

    if (!to) {
      continue;
    }

    const from = point2(entry.from) ?? [0, 0];
    const index = vectors.length;
    const fallbackTone = defaultTones[index % defaultTones.length];

    vectors.push({
      id: `vec-${index + 1}`,
      from,
      to,
      label: text(entry.label) ?? `v${index + 1}`,
      tone: parseTone(entry.tone, fallbackTone),
      note: text(entry.note),
    });
  }

  if (vectors.length === 0) {
    return null;
  }

  return {
    xRange: parseRange(source.xRange),
    yRange: parseRange(source.yRange),
    xLabel: text(source.xLabel),
    yLabel: text(source.yLabel),
    resultant: flag(source.resultant) ?? false,
    vectors,
  };
}

function parseScale(source: Record<string, unknown>): ScaleData | null {
  const min = number(source.min);
  const max = number(source.max);

  if (min === undefined || max === undefined || max <= min) {
    return null;
  }

  const stops: ScaleStop[] = [];

  for (const entry of records(source.stops)) {
    const at = number(entry.at);
    const label = text(entry.label);

    if (at === undefined || !label) {
      continue;
    }

    stops.push({
      id: `stop-${stops.length + 1}`,
      at,
      label,
      note: text(entry.note),
      tone: parseTone(entry.tone, "accent"),
    });
  }

  if (stops.length === 0) {
    return null;
  }

  return {
    min,
    max,
    unit: text(source.unit),
    stops,
  };
}

function resolveNote(
  parsed: ParsedDiagram,
  selectedId: string | null,
  showResultant: boolean,
): ReactNode {
  if (parsed.layout === "flow" || parsed.layout === "cycle") {
    const active = parsed.data.steps.find((step) => step.id === selectedId);

    if (active) {
      const detail = active.note ?? active.sublabel;

      return detail ? (
        <>
          <strong>{active.label}</strong>: {detail}
        </>
      ) : (
        <strong>{active.label}</strong>
      );
    }

    return parsed.data.steps.some((step) => Boolean(step.note))
      ? "Clique em qualquer etapa para ver os detalhes."
      : undefined;
  }

  if (parsed.layout === "grid") {
    if (selectedId) {
      const [rowStr, colStr] = selectedId.split(":");
      const rowIndex = Number(rowStr);
      const colIndex = Number(colStr);
      const cell = parsed.data.cells[rowIndex]?.[colIndex] ?? null;

      if (cell) {
        const rowHead = parsed.data.rows[rowIndex];
        const colHead = parsed.data.columns[colIndex];
        const pair = rowHead && colHead ? ` (${rowHead} × ${colHead})` : "";
        const detail = cell.note ?? cell.sublabel;

        return detail ? (
          <>
            <strong>{cell.label}</strong>
            {pair}: {detail}
          </>
        ) : (
          <>
            <strong>{cell.label}</strong>
            {pair}
          </>
        );
      }
    }

    const hasNotes = parsed.data.cells.some((row) =>
      row.some((cell) => Boolean(cell?.note)),
    );

    return hasNotes ? "Clique em uma célula para ver os detalhes." : undefined;
  }

  if (parsed.layout === "vectors") {
    if (
      selectedId === "resultant" &&
      showResultant &&
      parsed.data.vectors.length >= 2
    ) {
      const res = resultantVector(parsed.data.vectors);

      return (
        <>
          <strong>Resultante</strong>: |R| = {formatNumber(res.magnitude)} · (Δx, Δy) =
          ({formatNumber(res.dx)}, {formatNumber(res.dy)})
        </>
      );
    }

    const active = parsed.data.vectors.find((vector) => vector.id === selectedId);

    if (active) {
      const dx = active.to[0] - active.from[0];
      const dy = active.to[1] - active.from[1];
      const mag = Math.hypot(dx, dy);

      return (
        <>
          <strong>{active.label}</strong>: |v| = {formatNumber(mag)} · (Δx, Δy) = (
          {formatNumber(dx)}, {formatNumber(dy)})
          {active.note ? ` — ${active.note}` : ""}
        </>
      );
    }

    return "Clique em um vetor para ver módulo e componentes.";
  }

  const stop = parsed.data.stops.find((entry) => entry.id === selectedId);

  if (stop) {
    const unit = parsed.data.unit ? ` ${parsed.data.unit}` : "";

    return (
      <>
        <strong>{stop.label}</strong>: {formatNumber(stop.at)}
        {unit}
        {stop.note ? ` — ${stop.note}` : ""}
      </>
    );
  }

  return "Clique em um marcador para ver os detalhes.";
}

function parseRange(value: unknown): [number, number] | undefined {
  const pair = point2(value);

  if (!pair || pair[1] <= pair[0]) {
    return undefined;
  }

  return pair;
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

function hasNode(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}
