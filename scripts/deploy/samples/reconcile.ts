import { Institution, type Row, type Table } from "../content/schema";
import { literal } from "../database/sql/value";
import type { Sample } from "./source";

export function completeSamples(tables: Table[], samples: Sample[]) {
  const exams = tables.find((table) => table.name === "exams");
  const sources = new Map(samples.map((sample) => [sample.key, sample]));

  for (const row of exams?.rows ?? []) {
    const sample = sources.get(String(row.source_key));
    const fields = row.metadata as Row | undefined;
    const board = row.institution_id;

    if (
      sample &&
      fields?.group === "treino" &&
      fields.external === true &&
      board instanceof Institution &&
      board.slug === sample.board &&
      row.year === sample.year &&
      row.kind === sample.kind &&
      row.phase === sample.phase &&
      row.source_url === sample.previous
    ) {
      row.source_url = sample.source;
      row.metadata = { ...sample.fields, ...fields };
    }
  }
}

export function sampleStatements(samples: Sample[]) {
  return samples.map((sample) => {
    const fields = Object.entries(sample.fields).map(([key, value]) => {
      const path = literal("$." + JSON.stringify(key));

      return `${path}, json(${literal(JSON.stringify(value))})`;
    });

    return `UPDATE exams SET source_url=${literal(sample.source)},
      metadata=json_insert(metadata,${fields.join(",")})
      WHERE source_key=${literal(sample.key)} AND source_url=${literal(sample.previous)}
      AND institution_id=(
        SELECT id FROM institutions WHERE slug=${literal(sample.board)}
      )
      AND year=${literal(sample.year)} AND phase=${literal(sample.phase)}
      AND kind=${literal(sample.kind)} AND metadata->>'$.group'='treino'
      AND json_type(metadata,'$.external')='true';`;
  });
}
