import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";
import { generate, restore, review } from "./fixture";

const solution = `SELECT s.id,s.kind,s.author,s.steps,q.id AS question
  FROM question_solutions s JOIN questions q ON q.id=s.question_id WHERE q.source_key=?`;

test.each(["incremental", "integral"])(
  "%s confere o enunciado e a resolução antes de publicar a questão",
  (mode) => {
    if (!review) {
      throw new Error("Falta uma resolução conferida na UERJ.");
    }

    using job = new Deployment();
    const files = generate(job, mode);
    using db = new Database(":memory:");
    migrate(db);
    const apply = () => {
      for (const file of files) {
        db.exec(file);
      }
    };
    apply();

    const saved = db.query<
      { id: string; kind: string; author: string; steps: string; question: string },
      [string]
    >(solution);
    const visible = db.query(
      "SELECT has_solution FROM student_questions WHERE source_key=?",
    );
    const entry = saved.get(review.key);

    if (!entry) {
      throw new Error("Resolução ausente.");
    }

    expect(visible.values(review.key)).toEqual([[1]]);
    expect(JSON.parse(entry.steps)).toEqual(review.solution.original.steps);
    expect(entry.kind).toBe("editorial");
    expect(entry).toMatchObject({ author: review.solution.original.author });
    const notice = db.query("SELECT metadata->>'$.wording' FROM questions WHERE id=?");
    expect(notice.values(entry.question)).toEqual([[null]]);
    db.query(
      "UPDATE questions SET metadata=json_set(metadata,'$.wording',?) WHERE id=?",
    ).run("Nota própria", entry.question);

    const altered = "Crédito preservado";
    db.query("UPDATE question_solutions SET author=? WHERE id=?").run(
      altered,
      entry.id,
    );
    apply();
    expect(saved.get(review.key)).toMatchObject({ id: entry.id, author: altered });
    expect(visible.get(review.key)).toBeNull();

    const edit = db.query("UPDATE question_solutions SET steps=? WHERE id=?");
    db.query("UPDATE question_solutions SET author=? WHERE id=?").run(
      entry.author,
      entry.id,
    );
    edit.run(
      JSON.stringify([{ type: "paragraph", role: "body", text: "Análise editada" }]),
      entry.id,
    );
    apply();
    expect(saved.get(review.key)?.steps).toContain("Análise editada");
    expect(visible.get(review.key)).toBeNull();
    edit.run(entry.steps, entry.id);
    apply();
    expect(visible.values(review.key)).toEqual([[1]]);
    expect(saved.get(review.key)).toEqual(entry);
    expect(notice.values(entry.question)).toEqual([["Nota própria"]]);

    db.query("UPDATE questions SET statement='[]' WHERE id=?").run(entry.question);
    restore(db, entry.id, review.solution.before);
    apply();
    expect(visible.get(review.key)).toBeNull();
    expect(JSON.parse(saved.get(review.key)?.steps ?? "null")).toEqual(
      review.solution.before.steps,
    );
  },
  150_000,
);
