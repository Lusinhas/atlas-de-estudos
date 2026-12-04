import { type Context, Failure, invalid } from "../../../../runtime";
import { audit } from "../../../session";
import type { changes } from "../changes";
import { writeExamples } from "../examples/storage";
import { groups } from "./groups";
import { contentUpdate, layoutUpdate } from "./queries";

type Selection = Awaited<ReturnType<typeof changes>>;

export async function commit(
  ctx: Context,
  user: string,
  { cursor, updates }: Selection,
  media: string[],
) {
  const db = ctx.env.DB;
  await present(db, media);
  const examples = await writeExamples(db, updates);

  const guard = db
    .prepare(`UPDATE export_revision SET version=CASE
    WHEN generation||'-'||version=? THEN version END WHERE id=1`)
    .bind(cursor);
  const writes = Array.from(groups(updates), (group) => contentUpdate(db, group));

  try {
    await db.batch([
      guard,
      ...writes,
      ...layoutUpdate(db, updates),
      ...examples,
      audit(ctx, user, "import", "package", "lesson-edits"),
    ]);
  } catch (error) {
    if (String(error).includes("export_revision.version")) {
      throw new Failure(
        409,
        "LESSON_CONFLICT",
        "O acervo mudou durante a importação. Repita a operação.",
      );
    }

    throw error;
  }
}

async function present(db: D1Database, media: string[]) {
  if (!media.length) {
    return;
  }

  const absent = await db
    .prepare(`SELECT r.value FROM json_each(?) r WHERE NOT EXISTS(
      SELECT 1 FROM assets a WHERE a.key=r.value OR a.id=r.value) LIMIT 1`)
    .bind(JSON.stringify(media))
    .first<string>("value");

  if (absent) {
    invalid(`Arquivo de aula ausente: ${absent}.`);
  }
}
