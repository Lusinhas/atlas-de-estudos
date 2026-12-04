import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";

test("merge mantém extras e replace remove chaves ausentes entre lotes", () => {
  using fixture = new Deployment();
  using db = new Database(":memory:");
  migrate(db);
  const slugs = Array.from({ length: 204 }, (_, i) => `tópico|${i}`);
  slugs.push("historia", "🌀", "ábaco", "a'gua");
  fixture.archive.subjects = slugs.map((slug, position) => ({
    slug,
    position,
    name: slug,
    area: "Humanas",
  }));
  const extras = ["manual", "tópico|2ab", "🌀x"];
  const add = db.prepare(`INSERT INTO subjects (id,slug,name,area,created_at)
    VALUES (?,?,'Extra','Humanas','hoje')`);

  for (const slug of extras) {
    add.run(slug, slug);
  }

  db.exec(`INSERT INTO questions (id,exam_id,number,statement,metadata,created_at)
    VALUES ('manual','prova',2,'[]','{}','hoje')`);
  const read = () =>
    db
      .query<{ slug: string }, []>("SELECT slug FROM subjects")
      .all()
      .map((row) => row.slug)
      .sort();
  const question = db.query("SELECT id FROM questions WHERE source_key IS NULL");

  fixture.generate();
  fixture.apply(db);
  expect(read()).toEqual([...slugs, ...extras].sort());
  expect(question.get()).toEqual({ id: "manual" });

  fixture.generate("--replace");
  fixture.apply(db);
  expect(read()).toEqual(slugs.sort());
  expect(question.get()).toBeNull();
});
