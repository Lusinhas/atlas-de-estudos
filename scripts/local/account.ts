import { join } from "node:path";

import type { Miniflare } from "miniflare";

import { accounts } from "../bootstrap";
import { wrangler } from "../release/command";
import { configFor, location } from "./config";

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

export async function provision() {
  const users = await accounts(true);
  const { getPlatformProxy } = await import("wrangler");
  const { path } = await configFor("backend");
  const host = await getPlatformProxy<{ DB: Database }>({
    configPath: path,
    envFiles: [],
    remoteBindings: false,
    persist: { path: join(location().state, "v3") },
  });

  try {
    const results = await host.env.DB.batch(
      users.map(({ sql, fields }) => host.env.DB.prepare(sql).bind(...fields)),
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

export async function localDatabase(command: string[]) {
  const { state } = location();
  const { path } = await configFor("backend");
  await wrangler([
    "d1",
    ...command,
    "--config",
    path,
    "--local",
    "--persist-to",
    state,
  ]);
}
