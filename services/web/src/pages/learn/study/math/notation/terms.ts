import type { TableBlock } from "@atlas/core";
import { notation } from "@atlas/core/notation";

export function matchesTerms(
  table: TableBlock,
  terms: [string, string][],
  heading: "Símbolo" | "Termo",
) {
  return (
    terms.length > 0 &&
    !table.caption &&
    table.headers.length === 2 &&
    table.headers[0] === heading &&
    table.headers[1] === "Significado" &&
    table.rows.length === terms.length &&
    table.rows.every(
      (cells, index) =>
        cells.length === 2 &&
        cells[1] === terms[index]?.[1] &&
        sameSymbol(cells[0], terms[index]?.[0]),
    )
  );
}

function sameSymbol(cell?: string, tex?: string) {
  if (cell === tex) {
    return true;
  }

  return Boolean(
    cell &&
      tex &&
      cell.includes("\\(") &&
      (cell === notation(tex, "fisica") || cell === notation(tex, "matematica")),
  );
}
