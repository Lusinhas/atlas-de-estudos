import { type Context, Failure, json, now } from "../../runtime";
import { audit } from "../session";
import { type Institution, projection } from "./fields";

export async function makeInstitution(
  ctx: Context,
  admin: string,
  input: Omit<Institution, "id">,
) {
  const { DB: db } = ctx.env;
  const id = crypto.randomUUID();
  const add = db
    .prepare(`INSERT INTO institutions(id,slug,name,short_name,created_at)
    SELECT ?,?,?,?,? WHERE NOT EXISTS(
      SELECT 1 FROM institutions WHERE short_name=? COLLATE NOCASE
    ) ON CONFLICT(slug) DO NOTHING`)
    .bind(id, input.slug, input.name, input.shortName, now(), input.shortName);
  const lookup = db
    .prepare(`SELECT ${projection} FROM institutions WHERE slug=?`)
    .bind(input.slug);
  const [created, , selected] = await db.batch<Institution>([
    add,
    audit(ctx, admin, "create", "institutions", id, "changed"),
    lookup,
  ]);
  const institution = selected?.results[0];

  if (
    !institution ||
    institution.name !== input.name ||
    institution.shortName !== input.shortName
  ) {
    throw new Failure(
      409,
      "CONFLICT",
      "O identificador ou a sigla já pertence a outro cadastro.",
    );
  }

  return json({ institution }, created?.meta.changes ? 201 : 200);
}
