import { body, type Context, Failure, first, json, missing } from "../../runtime";
import { audit } from "../session";
import { list } from "./read/list";
import { details } from "./read/results";
import { save } from "./write/changes";
import { type Resource, table } from "./write/schemas";

const related: Record<Resource, string> = {
  questions: "SELECT id FROM training_items WHERE question_id=?",
  lessons: "SELECT id FROM training_items WHERE lesson_id=?",
  essays: `SELECT id FROM training_items WHERE essay_prompt_id=?1
    UNION ALL SELECT id FROM essay_models WHERE prompt_id=?1`,
  exams: "SELECT id FROM questions WHERE exam_id=?",
};

export { resource } from "./write/schemas";

export async function editor(ctx: Context, user: string, name: Resource) {
  const id = ctx.path[2];
  const method = ctx.request.method;
  const db = ctx.env.DB;

  if (method === "GET") {
    return json(id ? await details(db, name, id) : await list(db, name, ctx.query));
  }

  if (id && method === "DELETE") {
    return json(await remove(ctx, user, name, id));
  }

  if ((!id && method === "POST") || (id && method === "PATCH")) {
    if (id && !(await first(db, `SELECT id FROM ${table(name)} WHERE id=?`, id))) {
      missing();
    }

    const key = id ?? crypto.randomUUID();
    await save(ctx, user, name, key, await body(ctx.request), !!id);

    return json(await details(db, name, key), id ? 200 : 201);
  }

  return missing();
}

async function remove(ctx: Context, user: string, name: Resource, id: string) {
  const db = ctx.env.DB;
  const blocked = related[name];
  const statements = [
    db
      .prepare(`DELETE FROM ${table(name)} WHERE id=?1
    AND NOT EXISTS (${blocked.replaceAll(/\?(?!1)/g, "?1")})`)
      .bind(id),
  ];

  if (name === "questions") {
    for (const table of ["question_choices", "question_solutions"]) {
      statements.push(
        db
          .prepare(`DELETE FROM ${table} WHERE question_id=?
        AND NOT EXISTS(SELECT 1 FROM questions WHERE id=?)`)
          .bind(id, id),
      );
    }
  }

  if (name === "lessons") {
    statements.push(
      db
        .prepare(`DELETE FROM course_lessons WHERE lesson_id=?
      AND NOT EXISTS(SELECT 1 FROM lessons WHERE id=?)`)
        .bind(id, id),
    );
  }

  const [result] = await db.batch(statements);

  if (!result?.meta.changes) {
    if (!(await first(db, `SELECT id FROM ${table(name)} WHERE id=?`, id))) {
      missing();
    }

    throw new Failure(409, "IN_USE", "O conteúdo está vinculado a outro item.");
  }

  await audit(ctx, user, "delete", name, id).run();

  return { id, deleted: true };
}
