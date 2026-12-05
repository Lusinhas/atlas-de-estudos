import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../../inputs/bun";
import { migrate } from "../../fixtures";
import { dividedSource, seedDivision } from "../fixtures";

test("repara apenas as passagens iguais à versão distribuída", () => {
  const { job, pair, parent } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  seedDivision(db, pair);
  archive.increment(db);

  const edits = parent.revisions ?? [];
  const custom = edits[0]?.block;

  if (custom === undefined || edits.length < 2) {
    throw new Error("Faltam as passagens da versão anterior da aula.");
  }

  const before = structuredClone(parent.content);
  const expected = structuredClone(parent.content);

  for (const { block, from } of edits) {
    const item = before[block];

    if (!item || !("text" in item)) {
      throw new Error("Passagem da revisão sem texto.");
    }

    item.text = block === custom ? "Explicação editada." : from;

    if (block === custom) {
      expected[block] = item;
    }
  }

  db.query("UPDATE lessons SET content=? WHERE id=?").run(
    JSON.stringify(before),
    parent.id,
  );
  archive.increment(db);
  archive.increment(db);
  const row = db
    .query<{ content: string }, [string]>("SELECT content FROM lessons WHERE id=?")
    .get(parent.id);

  expect(JSON.parse(row?.content ?? "null")).toEqual(expected);
}, 120_000);
