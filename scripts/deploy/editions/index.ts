import { applyCalculations, calculations } from "../calculations";
import type { Table } from "../content/schema";
import { DivisionArchive, divisions } from "../divisions";
import { applyModels } from "../models";
import { completeRatings } from "../ratings";
import { completeSamples } from "../samples";
import { completeTotals } from "../totals";
import { applyReadings, reviews } from "../transcripts";
import { moveRows, updateCounts } from "./moves";
import { editionTables } from "./source";

export { installEditions } from "../publication";

export function editionArchive(tables: Table[], include = false) {
  const formats = calculations();
  const editions = include ? editionTables() : null;
  const records = editions ? reviews(formats, editions.notices) : [];

  if (editions) {
    addEditions(tables, records, editions);
  }

  const included = applyCalculations(tables, formats);

  return {
    tables,
    records,
    included,
    models: applyModels(tables),
    counts: completeTotals(tables),
    divisions: new DivisionArchive(tables, divisions(), include),
  };
}

function addEditions(
  tables: Table[],
  records: ReturnType<typeof reviews>,
  editions: ReturnType<typeof editionTables>,
) {
  const additions = new Map(editions.tables.map((table) => [table.name, table]));

  completeSamples(tables, editions.samples);
  completeRatings(tables, editions.tables);

  for (const table of tables) {
    const extra = additions.get(table.name);

    if (table.name === "questions" && editions.corrections.length) {
      moveRows(table, editions.corrections);
    }

    if (extra?.rows.length) {
      const known = new Set(table.rows.map((row) => table.key(row)));

      for (const row of extra.rows) {
        if (!known.has(table.key(row))) {
          table.rows.push(row);
        }
      }
    }
  }

  applyReadings(tables, records);
  updateCounts(tables, editions.keys);
}
