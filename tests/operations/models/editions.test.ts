import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";
import { firstModel } from "./index";

test("o deploy revisa o modelo do Atlas e preserva os comentários do editor", () => {
  using job = new Deployment();
  using db = new Database(":memory:");
  const edit = firstModel();
  job.archive.models.push({
    sourceKey: edit.sourceKey,
    slug: edit.sourceKey,
    title: "Modelo",
    theme: "Tema",
    institutionSlug: "enem",
    board: "Enem",
    year: 2020,
    promptSourceKey: null,
    genre: "Dissertação argumentativa",
    author: "Atlas",
    score: null,
    maxScore: null,
    sourceUrl: null,
    criteriaUrl: null,
    ...edit.before,
  });

  migrate(db);
  job.generate("--local");
  job.apply(db);
  const read = db.query<{ content: string; comments: string }, []>(
    "SELECT content,comments FROM essay_models",
  );
  expect(JSON.parse(read.get()?.content ?? "null")).toEqual(edit.after.content);
  expect(JSON.parse(read.get()?.comments ?? "null")).toEqual(edit.after.comments);

  const personal = JSON.stringify([{ texto: "Comentário escrito na escola." }]);
  db.query("UPDATE essay_models SET content=?, comments=?").run(
    JSON.stringify(edit.before.content),
    personal,
  );
  job.apply(db);
  expect(JSON.parse(read.get()?.content ?? "null")).toEqual(edit.before.content);
  expect(read.get()?.comments).toBe(personal);
});
