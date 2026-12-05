import { type AssetRow, assetFields, presentAsset } from "../../media";
import { body, type Context, first, invalid, json, missing, page } from "../../runtime";
import { searchFilter } from "../lookup";
import { cleanRetired, removedAsset } from "../objects";
import { audit } from "../session";
import { removeAsset } from "./removal";
import { upload } from "./upload";

export async function media(ctx: Context, user: string) {
  let id = ctx.path[2];
  const db = ctx.env.DB;
  const method = ctx.request.method;

  const created = !id && method === "POST";

  if (created) {
    id = await upload(ctx, user);
  }

  if (!id && method === "GET") {
    const filter = searchFilter(ctx.query, ["id"], "alt||key");
    const list = await page<AssetRow>(db, ctx.query, {
      fields: assetFields,
      from: "assets",
      filter,
      order: "created_at DESC,id",
    });

    return json({ ...list, items: list.items.map(presentAsset) });
  }

  if (!id) {
    missing();
  }

  if (method === "DELETE" && (await cleanRetired(ctx.env, id))) {
    return json({ id, deleted: true });
  }

  const row = await first<AssetRow>(
    db,
    `SELECT ${assetFields} FROM assets WHERE id=?`,
    id,
  );

  if (!row) {
    if (method === "DELETE" && (await removedAsset(db, id))) {
      return json({ id, deleted: true });
    }

    missing();
  }

  if (method === "GET" || created) {
    return json({ asset: presentAsset(row) }, method === "POST" ? 201 : 200);
  }

  if (method === "PATCH") {
    const input = await body(ctx.request);
    const fields = Object.keys(input);

    if (
      !fields.length ||
      fields.some(
        (key) =>
          !["alt", "caption", "credit"].includes(key) ||
          (typeof input[key] !== "string" && (key === "alt" || input[key] !== null)),
      )
    ) {
      invalid();
    }

    await db.batch([
      db
        .prepare(`UPDATE assets SET ${fields.map((key) => `${key}=?`)} WHERE id=?`)
        .bind(...fields.map((key) => input[key]), id),
      audit(ctx, user, "update", "assets", id),
    ]);

    return json({ asset: presentAsset({ ...row, ...input }) });
  }

  if (method === "DELETE") {
    return json(await removeAsset(ctx, user, id, row.key));
  }

  return missing();
}
