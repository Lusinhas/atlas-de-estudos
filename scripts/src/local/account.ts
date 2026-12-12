import { join } from "node:path";

import { convertV4MiniflareOptions, Miniflare } from "miniflare";

import { accounts } from "../bootstrap";
import { configFor } from "../workers";
import { location } from "./config";

export async function provision() {
  const users = await accounts(true);
  const host = await localDatabase();

  try {
    const database = await host.getD1Database("DB");
    const results = await database.batch(
      users.map(({ sql, fields }) => database.prepare(sql).bind(...fields)),
    );
    const [first, legacy] = results;
    const [admin, editor] = users;
    if (!first.meta.changes) {
      throw new Error(
        "Não foi possível criar o primeiro administrador. Confira se já existe um " +
          "administrador, se o e-mail está em uso ou se o nome editorial pertence " +
          "a uma conta desativada sem outro editor ativo.",
      );
    }

    console.log(`Administrador local: ${admin.name}\nSenha: ${admin.password}`);
    if (legacy.meta.changes) {
      console.log(`Editor do modo aberto: ${editor.name}\nSenha: ${editor.password}`);
    } else {
      console.log(
        "A instalação já possui um editor ativo ou o nome editorial está em uso.",
      );
    }
  } finally {
    await host.dispose();
  }
}

async function localDatabase() {
  const { value } = await configFor("backend");
  const database = value.d1_databases?.[0];

  if (!database) {
    throw new Error("Confira o binding DB do backend em wrangler.jsonc.");
  }

  return new Miniflare(
    convertV4MiniflareOptions({
      resourcePersistencePath: join(location().state, "v3"),
      name: value.name,
      compatibilityDate: value.compatibility_date,
      modules: true,
      script: "export default {};",
      d1Databases: { DB: database.database_id || database.database_name },
    }),
  );
}
