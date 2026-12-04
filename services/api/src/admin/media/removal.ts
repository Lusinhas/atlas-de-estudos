import { type Context, Failure, missing } from "../../runtime";
import { cleanRetired } from "../objects";
import { audit } from "../session";

const links = [
  ["courses", "cover_asset_id"],
  ["lessons", "cover_asset_id"],
  ["essay_prompts", "cover_asset_id"],
  ["question_choices", "asset_id"],
  ["training_tracks", "cover_asset_id"],
];

const documents = [
  ["lessons", "content"],
  ["questions", "statement"],
  ["questions", "context"],
  ["question_choices", "content"],
  ["question_solutions", "steps"],
  ["question_solutions", "parts"],
  ["essay_prompts", "context"],
  ["essay_models", "content"],
];

export async function removeAsset(ctx: Context, user: string, id: string, key: string) {
  const db = ctx.env.DB;
  const direct = links.map(
    ([table, column]) => `SELECT 1 FROM ${table} WHERE ${column}=?1`,
  );
  const embedded = documents.map(
    ([table, column]) => `
    SELECT 1 FROM ${table}
    WHERE (instr(${column},?1)>0 OR instr(${column},?2)>0)
    AND EXISTS (
      SELECT 1 FROM json_tree(${column})
      WHERE (key='assetId' AND value=?1) OR (key='key' AND value=?2)
    )
  `,
  );

  const unused = [...direct, ...embedded]
    .map((sql) => `NOT EXISTS (${sql})`)
    .join(" AND ");
  const next = `@atlas/${crypto.randomUUID()}`;
  const reservation = db
    .prepare(`INSERT INTO asset_generations(key,location,retired,asset_id)
    SELECT key,?3,coalesce(object_key,key),id FROM assets
    WHERE id=?1 AND key=?2 AND ${unused}`)
    .bind(id, key, next);
  const deletion = db
    .prepare(`DELETE FROM assets WHERE id=? AND key=?
    AND EXISTS(SELECT 1 FROM asset_generations WHERE location=?)`)
    .bind(id, key, next);
  const [removed] = await db.batch([reservation, deletion]);

  if (!removed?.meta.changes) {
    const exists = await db
      .prepare("SELECT id FROM assets WHERE id=?")
      .bind(id)
      .first();

    if (!exists) {
      missing();
    }

    throw new Failure(409, "IN_USE", "O arquivo ainda está em uso no acervo.");
  }

  await audit(ctx, user, "delete", "assets", id).run();
  await cleanRetired(ctx.env, id);

  return { id, deleted: true };
}
