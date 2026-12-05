import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../inputs/bun";
import { migrate } from "../fixtures";
import { modelRevisions, modelStatements } from "../../../scripts/deploy/models";
import { firstModel } from "./index";

test("o deploy revisa o modelo do Atlas e preserva os comentários do editor", () => {
  using db = new Database(":memory:");
  const edit = firstModel();
  migrate(db);
  db.query(`INSERT INTO essay_models(id,source_key,slug,year,title,theme,author,
    content,comments,created_at) VALUES('m',?,'modelo',2020,'Modelo','Tema','Atlas',?,?,'2020')`).run(
    edit.sourceKey,
    JSON.stringify(edit.before.content),
    JSON.stringify(edit.before.comments),
  );
  const statements = modelStatements(modelRevisions()).join("\n");
  db.exec(statements);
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
  db.exec(statements);
  expect(JSON.parse(read.get()?.content ?? "null")).toEqual(edit.before.content);
  expect(read.get()?.comments).toBe(personal);
});
