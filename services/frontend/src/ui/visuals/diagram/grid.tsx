import type { CSSProperties } from "react";
import { keyed } from "~/ui/common/keys";
import { type Tone, toneColor, toneSoft } from "~/ui/visuals/shared";

export type GridCell = {
  label: string;
  sublabel?: string;
  tone?: Tone;
  note?: string;
};

export type GridData = {
  corner?: string;
  columns: string[];
  rows: string[];
  cells: Array<Array<GridCell | null>>;
};

export function GridDiagram({
  data,
  selectedId,
  onSelect,
}: {
  data: GridData;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const columnCount = Math.max(
    data.columns.length,
    ...data.cells.map((row) => row.length),
    0,
  );
  const rowCount = Math.max(data.rows.length, data.cells.length);
  const showRowHeader = data.rows.length > 0 || data.corner !== undefined;
  const showColHeader = data.columns.length > 0 || data.corner !== undefined;
  const columnEntries = keyed(
    Array.from({ length: columnCount }, (_, index) => data.columns[index] ?? ""),
  );
  const rowEntries = keyed(
    Array.from({ length: rowCount }, (_, index) => data.rows[index] ?? ""),
  );

  return (
    <div className="diagram-grid-wrap">
      <table className="diagram-grid">
        {showColHeader && (
          <thead>
            <tr>
              {showRowHeader && (
                <th scope="col" className="diagram-grid-corner">
                  {data.corner ?? ""}
                </th>
              )}
              {columnEntries.map(({ key, value }) => (
                <th key={key} scope="col" className="diagram-grid-col">
                  {value}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rowEntries.map((rowEntry, rowIndex) => {
            const rowCells = data.cells[rowIndex] ?? [];

            return (
              <tr key={rowEntry.key}>
                {showRowHeader && (
                  <th scope="row" className="diagram-grid-row">
                    {rowEntry.value}
                  </th>
                )}
                {columnEntries.map((colEntry, colIndex) => {
                  const cell = rowCells[colIndex] ?? null;

                  if (!cell) {
                    return (
                      <td
                        key={`empty-${rowEntry.key}-${colEntry.key}`}
                        className="diagram-grid-empty"
                      />
                    );
                  }

                  const id = `${rowIndex}:${colIndex}`;
                  const selected = selectedId === id;

                  return (
                    <td key={id} className="diagram-grid-td">
                      <button
                        type="button"
                        className="diagram-cell"
                        data-tone={cell.tone}
                        aria-pressed={selected}
                        style={cellStyle(cell.tone)}
                        onClick={() => onSelect(id)}
                        onFocus={() => onSelect(id)}
                      >
                        <span className="diagram-cell-label">{cell.label}</span>
                        {cell.sublabel && (
                          <span className="diagram-cell-sub">{cell.sublabel}</span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function cellStyle(tone?: Tone): CSSProperties | undefined {
  if (!tone) {
    return undefined;
  }

  return {
    "--diagram-tone": toneColor(tone),
    "--diagram-tone-soft": toneSoft(tone),
  } as CSSProperties;
}
