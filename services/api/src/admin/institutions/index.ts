import { body, type Context, invalid, json, missing, rows } from "../../runtime";
import { fields, type Institution, projection } from "./fields";
import { makeInstitution } from "./registry";

export async function institutionDirectory(ctx: Context, admin: string) {
  if (ctx.request.method === "GET") {
    const items = await rows<Institution>(
      ctx.env.DB,
      `SELECT ${projection} FROM institutions ORDER BY short_name COLLATE NOCASE,slug`,
    );

    return json({ items });
  }

  if (ctx.request.method !== "POST") {
    missing();
  }

  const data = fields.safeParse(await body(ctx.request, 4096));

  if (!data.success) {
    invalid("Informe o identificador, o nome e a sigla da instituição.");
  }

  return makeInstitution(ctx, admin, data.data);
}
