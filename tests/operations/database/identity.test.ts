import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";

test.each([false, true])(
  "conflito de UUID aborta antes da carga, replace=%s",
  (replace) => {
    using fixture = new Deployment();
    using db = new Database(":memory:");
    migrate(db);
    db.run("INSERT INTO institutions VALUES ('escola','enem','Antes','EC','antes')");
    db.run(`INSERT INTO exams (id,source_key,institution_id,year,title,metadata,created_at)
    VALUES ('uuid-administrativo','prova','escola',2026,'Antes','{}','antes')`);
    const report = fixture.generate(...(replace ? ["--replace"] : []));
    expect(report.replace).toBe(replace);

    expect(() => fixture.apply(db)).toThrow(/Identidade incompatível em exams/);
    expect(db.query("SELECT name FROM institutions").all()).toEqual([
      { name: "Antes" },
    ]);
    expect(db.query("SELECT id,title FROM exams").all()).toEqual([
      { id: "uuid-administrativo", title: "Antes" },
    ]);
    expect(db.query("SELECT count(*) AS n FROM questions").get()).toEqual({ n: 0 });
  },
);

test("o plano identifica o módulo pelo curso e pelo slug juntos", () => {
  using fixture = new Deployment();
  using db = new Database(":memory:");
  migrate(db);
  const common = { title: "Base", description: "", position: 0 };
  fixture.archive.courses = ["arte", "ciencias"].map((slug) => ({
    ...common,
    slug,
    area: "linguagens",
    level: "livre",
  }));
  fixture.archive.modules = [{ ...common, slug: "base", courseSlug: "arte" }];
  fixture.generate();
  const courses = fixture.rows<{ id: string; slug: string }>("courses");
  const arte = courses.find((row) => row.slug === "arte")?.id;
  const ciencias = courses.find((row) => row.slug === "ciencias")?.id;
  const moduleId = fixture.rows<{ id: string }>("modules")[0]?.id;

  if (!arte || !ciencias || !moduleId) {
    throw new Error("Chaves ausentes no NDJSON de cursos e módulos.");
  }

  db.prepare(`INSERT INTO modules (id,course_id,slug,title,created_at)
    VALUES ('editor',?,'base','Módulo de ciências','antes')`).run(ciencias);
  fixture.apply(db);
  expect(db.query("SELECT count(*) AS n FROM modules").get()).toEqual({ n: 2 });

  db.run("DELETE FROM modules WHERE course_id=?", [arte]);
  db.run("UPDATE modules SET course_id=?", [arte]);
  expect(() => fixture.apply(db)).toThrow(/Identidade incompatível em modules/);

  db.run("UPDATE modules SET id=?,course_id=?", [moduleId, ciencias]);
  expect(() => fixture.apply(db)).toThrow(/Identidade incompatível em modules/);
});
