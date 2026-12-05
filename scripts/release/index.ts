import { unlink } from "node:fs/promises";

import { wrangler } from "./command";
import { target } from "./options";

type Operation = "plan" | "deploy" | "migrate-remote";

export async function release(action: Operation, execute = wrangler) {
  const setup = target();
  const cleanup: string[] = [];

  try {
    const backend = await stage(
      "backend",
      {
        name: setup.backend,
        keep_vars: true,
        vars: setup.origin ? { WEB_ORIGIN: setup.origin } : {},
        d1_databases: [
          { binding: "DB", database_id: setup.database, migrations_dir: "migrations" },
        ],
        r2_buckets: [{ binding: "MEDIA", bucket_name: setup.bucket }],
      },
      cleanup,
    );

    if (action === "migrate-remote") {
      await execute([
        "d1",
        "migrations",
        "apply",
        "DB",
        "--remote",
        "--config",
        backend,
      ]);

      return;
    }

    const frontend = await stage(
      "frontend",
      {
        name: setup.frontend,
        workers_dev: true,
        services: [{ binding: "API", service: setup.backend }],
      },
      cleanup,
    );

    for (const config of [backend, frontend]) {
      const flags = action === "plan" ? ["--dry-run"] : [];
      await execute(["deploy", "--config", config, ...flags]);
    }
  } finally {
    await Promise.all(cleanup.map((path) => unlink(path)));
  }
}

async function stage(service: string, changes: object, cleanup: string[]) {
  const folder = `services/${service}`;
  const config = Bun.JSONC.parse(await Bun.file(`${folder}/wrangler.jsonc`).text());

  if (!config || typeof config !== "object" || Array.isArray(config)) {
    throw new Error(`A configuração do Worker ${service} é inválida.`);
  }

  const path = `${folder}/wrangler.task.${crypto.randomUUID()}.json`;

  await Bun.write(path, JSON.stringify({ ...config, ...changes }));
  cleanup.push(path);

  return path;
}
