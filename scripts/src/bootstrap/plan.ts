import { writeFile } from "node:fs/promises";

import { accounts } from "./identities";

export async function plan() {
  const path = Bun.env.ATLAS_ADMIN_SQL?.trim();

  if (!path) {
    throw new Error("Indique um arquivo novo em ATLAS_ADMIN_SQL.");
  }

  const users = await accounts(false);
  const sql = users
    .map(({ sql, fields }) =>
      sql.replace(/\?(\d+)/gu, (_, n: string) => {
        const value = fields[Number(n) - 1];
        return `'${value.replaceAll("'", "''")}'`;
      }),
    )
    .join(";\n");
  await writeFile(path, `${sql};\n`, { mode: 0o600, flag: "wx" });

  const [admin, editor] = users;
  console.log(
    `Plano para o administrador ${admin.name} (ID ${admin.id}).\n` +
      `Senha administrativa inicial: ${admin.password}\n` +
      `Editor do modo aberto caso esteja ausente: ${editor.name} (ID ${editor.id}).\n` +
      `Senha editorial inicial: ${editor.password}`,
  );
}
