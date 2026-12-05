import { type Context, Failure, invalid, type Row } from "../../../runtime";
import { audit } from "../../session";
import { children, mutation } from "../persistence";
import { type Changes, type Resource, schemas } from "./schemas";
import { questionSearch } from "./search";

export async function save(
  ctx: Context,
  user: string,
  name: Resource,
  id: string,
  input: Row,
  patch: boolean,
) {
  const schema = patch ? schemas[name].partial() : schemas[name];
  const parsed = schema.safeParse(input);

  if (!parsed.success) {
    invalid(parsed.error.issues[0]?.message);
  }

  const db = ctx.env.DB;
  const data: Changes = parsed.data;

  if (patch) {
    for (const key of Object.keys(data)) {
      if (!Object.hasOwn(input, key)) {
        delete data[key];
      }
    }
  }

  const search =
    patch && name === "questions" ? await questionSearch(db, id, data) : undefined;
  const statements = [mutation(db, name, id, data, patch, search)];

  if (name === "questions") {
    statements.push(...children(db, id, data));
  }

  statements.push(audit(ctx, user, patch ? "update" : "create", name, id));

  try {
    await db.batch(statements);
  } catch (error) {
    if (
      search &&
      error instanceof Error &&
      error.message.includes("NOT NULL constraint failed: questions.statement_text")
    ) {
      throw new Failure(
        409,
        "QUESTION_CHANGED",
        "A questão mudou durante a edição. Reabra a ficha e tente novamente.",
      );
    }

    throw error;
  }
}
