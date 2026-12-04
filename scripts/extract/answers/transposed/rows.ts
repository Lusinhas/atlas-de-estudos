import type { Line, Page } from "../../model";
import { answer, type Cell, cells } from "../grid/cells";
import { levels } from "../grid/rows";
import type { Entry, Legend } from "../result";
import { plain } from "../versions";

import { type Column, columns } from "./columns";

export function transposed(page: Page, marks: Legend) {
  const rows = levels(page.lines);
  const header = rows.findIndex((row) =>
    /^(?:RESPOSTA(?: GRUPO){2,})(?: RESPOSTA(?: GRUPO){2,})*$/u.test(words(row)),
  );

  if (header < 0) {
    return;
  }

  const kinds = words(rows[header] ?? []).split(" ");
  const labels = (rows[header + 1] ?? []).flatMap(cells);
  const layout = columns(kinds, labels);

  return layout
    ? rows.slice(header + 2).flatMap((row) => entries(row, layout, marks))
    : [];
}

function words(row: Line[]) {
  return row
    .map((line) => plain(line.text))
    .join(" ")
    .replace(/\s+/gu, " ")
    .trim();
}

function entries(row: Line[], columns: Column[], marks: Legend): Entry[] {
  const parts = row.map(cells);
  const values = parts.flat();

  if (values.length !== columns.length || parts.some((part) => !part.length)) {
    return [];
  }

  const result: Entry[] = [];
  let response: Cell | undefined;

  for (const [i, column] of columns.entries()) {
    const cell = values[i];

    if (!column) {
      response = cell;
      continue;
    }

    if (!cell || !response || !/^\d{1,3}$/u.test(cell.value)) {
      return [];
    }

    const number = Number(cell.value);
    const value = answer(response.value, marks, number);
    const gap = column.x - response.x;

    const offset = Math.abs(column.x - cell.x);

    if (!number || !value || gap <= 0 || offset > Math.min(gap / 3, column.tolerance)) {
      return [];
    }

    result.push({ number, value, group: [column.group] });
  }

  return result;
}
