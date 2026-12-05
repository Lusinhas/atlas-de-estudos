import { unlink } from "node:fs/promises";

import { sender } from "../identity";
import { wrangler } from "./command";
import { monitoring } from "./monitoring";
import { target } from "./options";

type Operation = "plan" | "deploy" | "migrate-remote";

export async function release(action: Operation, execute = wrangler) {
  const setup = target();
  const email = sender();
  const { flag, observability } = monitoring();
  const cleanup: string[] = [];

  try {
    const backend = await stage(
      "backend",
      {
        name: setup.backend,
        keep_vars: true,
        ...(email.binding && { send_email: [email.binding] }),
        vars: {
          ATLAS_MONITORING: flag,
          ...(email.address && { STUDENT_EMAIL_FROM: email.address }),
          ...(setup.origin && { WEB_ORIGIN: setup.origin }),
        },
        observability,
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
        vars: { ATLAS_MONITORING: flag },
        observability,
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
