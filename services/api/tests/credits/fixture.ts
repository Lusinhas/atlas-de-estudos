import type { Client } from "../fixtures";

export const opening = { type: "paragraph", role: "body", text: "O meu ensino…" };
export const task = { type: "paragraph", role: "body", text: "Explique o excerto." };

export async function passages(
  client: Client,
  id: string,
  source: string,
  first: string,
  rest = [task],
) {
  const credit = { type: "source", text: source, provider: "Arquivo", page: 26 };
  const context = [opening, credit];
  const statement = [{ type: "paragraph", role: "body", text: first }, ...rest];

  await client.env.DB.prepare("UPDATE questions SET context=?,statement=? WHERE id=?")
    .bind(JSON.stringify(context), JSON.stringify(statement), id)
    .run();

  return { context, statement };
}
