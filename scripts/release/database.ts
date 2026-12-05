import { dirname, join } from "node:path";

import { projectRoot } from "../../packages/database/src/environment";
import { configure } from "../cloudflare";
import { settings } from "../cloudflare/settings";

async function ensureDatabase() {
  const { database } = settings(projectRoot, process.env);
  const directory = dirname(configure("api"));
  const wrangler = join(directory, "node_modules/.bin/wrangler");
  const list = Bun.spawn([wrangler, "d1", "list", "--json"], {
    cwd: directory,
    stdout: "pipe",
    stderr: "inherit",
  });
  const response = new Response(list.stdout);
  const [output, status] = await Promise.all([response.text(), list.exited]);

  if (status !== 0) {
    throw new Error("O Wrangler não conseguiu consultar os bancos D1.");
  }

  const databases: unknown = JSON.parse(output);

  if (
    !Array.isArray(databases) ||
    databases.some((entry) => typeof entry?.name !== "string")
  ) {
    throw new Error("A lista de bancos D1 recebida do Wrangler é inválida.");
  }

  if (databases.some((entry) => entry.name === database)) {
    return;
  }

  const create = Bun.spawn([wrangler, "d1", "create", database, "--no-update-config"], {
    cwd: directory,
    stdio: ["inherit", "inherit", "inherit"],
  });

  if ((await create.exited) !== 0) {
    throw new Error("O Wrangler não conseguiu provisionar o banco D1.");
  }
}

if (import.meta.main) {
  await ensureDatabase();
}
