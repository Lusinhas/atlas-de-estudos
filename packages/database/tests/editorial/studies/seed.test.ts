import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { openingPlan } from "../../../src";
import { instrument } from "../examples";

const data = resolve(import.meta.dir, "../../../data");
const seed = readFileSync(resolve(data, "study.sql"), "utf8");
const order = {
  start: 0,
  order: [0, 1],
  before: "1".repeat(64),
  after: "2".repeat(64),
};

test("valida os planos originais e mantém a marca de revisão booleana", () => {
  expect(openingPlan.parse(order)).toEqual(order);
  const revised = { ...order, revised: true as const };
  expect(openingPlan.parse(revised)).toEqual(revised);
  expect(openingPlan.safeParse({ ...order, revised: "true" }).success).toBe(false);
});

test("a carga atualiza o suplemento e preserva cada revisão independentemente", () => {
  using db = new Database(":memory:");

  for (const name of ["0003_studies", "0004_reading"]) {
    db.exec(readFileSync(resolve(data, "migrations", `${name}.sql`), "utf8"));
  }

  db.exec(seed);
  const rows = db
    .query<{ source_key: string; document: string }, []>(
      `SELECT * FROM lesson_studies WHERE json_type(document,'$.layout')='object'
       ORDER BY source_key LIMIT 8`,
    )
    .all();
  expect(rows).toHaveLength(8);
  const update = db.prepare("UPDATE lesson_studies SET document=? WHERE source_key=?");
  const read = db.query<{ document: string }, [string]>(
    "SELECT document FROM lesson_studies WHERE source_key=?",
  );

  for (const [index, row] of rows.entries()) {
    const revised = revisions(index);
    const stale = { stale: true, layout: order, bankExamples: [], assessment: [] };

    update.run(JSON.stringify({ ...stale, ...revised }), row.source_key);
  }

  db.exec(seed);
  db.exec(seed);

  for (const [index, row] of rows.entries()) {
    const expected = { ...JSON.parse(row.document), ...revisions(index) };

    expect(JSON.parse(read.get(row.source_key)?.document ?? "null")).toEqual(expected);
  }
});

function revisions(index: number) {
  const linked = [{ sourceKey: "prism", focus: "Leia o ângulo de incidência." }];

  return {
    ...(index % 2 === 1 && { layout: { ...order, revised: true } }),
    ...([2, 3, 6, 7].includes(index) && {
      bankExamples: linked,
      bankExamplesRevised: true,
    }),
    ...(index >= 4 && { assessment: instrument, assessmentRevised: true }),
  };
}
