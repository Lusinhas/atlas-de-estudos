import { Institution, type Row, type Table } from "../content/schema";
import { batches } from "../revisions";
import { type Extent, extents } from "./records";

export { extents } from "./records";

export function completeTotals(tables: Table[]) {
  const catalog = extents();
  const boards = tables.find((table) => table.name === "institutions")?.rows ?? [];
  const slugs = new Map(boards.map((row) => [row.id, row.slug]));
  const exams = tables.find((table) => table.name === "exams")?.rows ?? [];
  const selected: Extent[] = [];

  for (const row of exams) {
    const extent = catalog.get(String(row.source_key));

    if (extent) {
      selected.push(extent);
      const id = row.institution_id;
      const slug = id instanceof Institution ? id.slug : slugs.get(id);
      match(row, extent, slug);
    }
  }

  return selected;
}

function match(row: Row, extent: Extent, slug: unknown) {
  const metadata = row.metadata as Row;

  if (
    row.source_url === extent.url &&
    row.year === extent.year &&
    slug === extent.board &&
    row.phase === extent.phase &&
    row.booklet === extent.booklet &&
    metadata &&
    typeof metadata === "object" &&
    !Array.isArray(metadata) &&
    !Object.hasOwn(metadata, "totalOriginal") &&
    (!Object.hasOwn(metadata, "originalQuestionCount") ||
      metadata.originalQuestionCount === extent.total ||
      metadata.originalQuestionCount === String(extent.total))
  ) {
    row.metadata = { ...metadata, totalOriginal: extent.total };
  }
}

export function totalStatements(rows: Extent[]) {
  const meta = "CASE WHEN json_valid(e.metadata) THEN e.metadata ELSE 'null' END";

  return batches(
    rows,
    (group) => `UPDATE exams AS e SET
    metadata=json_insert(e.metadata,'$.totalOriginal',r.value->>'$.total')
    FROM json_each(${group}) r WHERE e.source_key=r.value->>'$.key'
    AND e.year=r.value->>'$.year' AND e.phase=r.value->>'$.phase'
    AND e.booklet=r.value->>'$.booklet' AND e.source_url=r.value->>'$.url'
    AND e.institution_id=(SELECT id FROM institutions WHERE slug=r.value->>'$.board')
    AND json_type(${meta})='object' AND json_type(${meta},'$.totalOriginal') IS NULL
    AND (json_type(${meta},'$.originalQuestionCount') IS NULL
      OR ${meta}->>'$.originalQuestionCount'=r.value->>'$.total'
      OR ${meta}->>'$.originalQuestionCount'=CAST(r.value->>'$.total' AS TEXT));`,
  );
}
