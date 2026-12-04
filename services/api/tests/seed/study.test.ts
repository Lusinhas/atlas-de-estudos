import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { type StudyDocument, studyDocument } from "@atlas/db";
import { Seed } from "../../src/preparation/seed";

const hash = "3".repeat(64);
const layout = { start: 0, order: [1, 0], before: hash, after: hash };
const doc = studyDocument.parse({
  unit: null,
  concept: null,
  guided: null,
  examples: [],
  layout,
});
const examples = [{ sourceKey: "distancia", focus: "Compare os percursos." }];
const curated = [{ sourceKey: "onda" }, { sourceKey: "luz" }, { sourceKey: "som" }];
const edited = { ...layout, order: [0, 1], revised: true as const };

test("a carga do deploy conserva a abertura editorial e renova o restante do estudo", () => {
  const db = new Database(":memory:");

  try {
    db.run("CREATE TABLE lesson_studies(source_key TEXT PRIMARY KEY,document TEXT)");
    const insert = db.query("INSERT INTO lesson_studies VALUES(?,?)");
    const reviewed = {
      ...doc,
      layout: edited,
      bankExamples: examples,
      bankExamplesRevised: true,
      assessment: curated,
      assessmentRevised: true,
    };
    insert.run("revisada", JSON.stringify(reviewed));
    insert.run("original", JSON.stringify({ ...doc, courseTotal: 2 }));
    const incoming = {
      ...doc,
      layout: { ...layout, start: 2 },
      courseTotal: 5,
      assessment: [{ sourceKey: "ar" }, { sourceKey: "agua" }, { sourceKey: "terra" }],
      bankExamples: [{ sourceKey: "tempo", focus: "Compare a duração." }],
    };
    const seed = statements(incoming);

    db.exec(seed);
    db.exec(seed);

    const query = db.query<{ document: string }, [string]>(
      "SELECT document FROM lesson_studies WHERE source_key=?",
    );
    expect(JSON.parse(query.get("revisada")?.document ?? "null")).toEqual({
      ...incoming,
      layout: edited,
      bankExamples: examples,
      bankExamplesRevised: true,
      assessment: curated,
      assessmentRevised: true,
    });
    expect(JSON.parse(query.get("original")?.document ?? "null")).toEqual(incoming);
  } finally {
    db.close();
  }
});

function statements(doc: StudyDocument) {
  const seed = new Seed();
  seed.lesson("revisada", doc);
  seed.lesson("original", doc);

  return seed.build().sql;
}
