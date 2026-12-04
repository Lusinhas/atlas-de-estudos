import type { Row } from "../../runtime";
import { type Grid, printedGrid } from "./catalog";
import { fixPassages } from "./passages";
import { fingerprint } from "./signature";

export async function restoreGrid(source: unknown, material: Row, choices: Row[]) {
  const grid = printedGrid(source);

  if (!grid) {
    return { material, choices };
  }

  const options = await Promise.all(choices.map((choice) => option(grid, choice)));
  const complete =
    options.length === Object.keys(grid.options).length &&
    options.every((choice, i) => choice !== choices[i]);
  const ranges = [...(grid.passages ?? [])];

  if (complete && grid.header) {
    ranges.push(grid.header);
  }

  const statement = await fixPassages(material.statement, ranges);

  return { material: { ...material, statement }, choices: options };
}

async function option(grid: Grid, choice: Row) {
  const { letter, content } = choice;
  const cells =
    typeof letter === "string" && Object.hasOwn(grid.options, letter)
      ? grid.options[letter]
      : undefined;

  if (
    !cells ||
    !Array.isArray(content) ||
    (await fingerprint(content)) !== cells.digest
  ) {
    return choice;
  }

  const table = { type: "table", headers: grid.headers, rows: cells.rows };

  return {
    ...choice,
    content: [grid.caption ? { ...table, caption: grid.caption } : table],
  };
}
