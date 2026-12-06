import { account, address, editorial, insert } from "./account";

export async function accounts(local: boolean) {
  const fallback = local ? "admin@atlas.test" : "";
  const email = address(Bun.env.ATLAS_ADMIN_EMAIL ?? fallback);
  const username = (Bun.env.ATLAS_ADMIN_USER ?? "editor").trim();

  if (!username || username.length > 64 || /[\p{C}]/u.test(username)) {
    throw new Error("Informe um nome editorial de até 64 caracteres.");
  }

  const [admin, editor] = await Promise.all([account(email), account(username)]);

  return [
    { ...admin, sql: insert, fields: [admin.id, admin.name, admin.hash, editor.name] },
    {
      ...editor,
      sql: editorial,
      fields: [editor.id, editor.name, editor.hash, new Date().toISOString(), admin.id],
    },
  ] as const;
}
