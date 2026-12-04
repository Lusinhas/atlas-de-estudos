import type { Row, Table } from "../../content";
import type { DivisionArchive } from "../../divisions";
import type { ReviewedSeed } from "../../transcripts";

export function seedRows(
  table: Table,
  reviewed?: ReviewedSeed,
  divisions?: DivisionArchive,
) {
  const normal: Row[] = [];
  const protectedSql: string[] = [];

  for (const row of table.rows) {
    if (divisions?.owns(row)) {
      protectedSql.push(...divisions.insert(table, row));
    } else if (reviewed?.owns(table, row)) {
      protectedSql.push(reviewed.insert(table, row));
    } else {
      normal.push(row);
    }
  }

  return { normal, protectedSql };
}
