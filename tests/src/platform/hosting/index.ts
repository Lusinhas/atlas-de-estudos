import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { root } from "@scripts/local/config";
import { startLocal } from "@scripts/local/host";
import { seed, seedEditor } from "~/platform/fixtures/catalog";

export async function fixture(port = 0, catalog = true, accessRequired = false) {
  const previous = { STATE: Bun.env.STATE, PORT: Bun.env.PORT };
  const state = await mkdtemp(join(tmpdir(), "atlas-suite-"));
  Bun.env.STATE = state;
  Bun.env.PORT = String(port);

  let host: Awaited<ReturnType<typeof startLocal>> | undefined;

  const close = async () => {
    await host?.dispose();
    await rm(state, { force: true, recursive: true });

    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete Bun.env[key];
      } else {
        Bun.env[key] = value;
      }
    }
  };

  try {
    const migrations = Bun.spawn([process.execPath, "scripts/index.ts", "migrate"], {
      cwd: root,
      stdout: "ignore",
      stderr: "inherit",
      env: {
        ...Bun.env,
        WRANGLER_LOG_PATH: join(state, "wrangler.log"),
        WRANGLER_SEND_METRICS: "false",
      },
    });

    if (await migrations.exited) {
      throw new Error("As migrações locais da suíte falharam.");
    }

    host = await startLocal();

    const password = randomBytes(20).toString("hex");
    await seedEditor(host, password);

    if (!accessRequired) {
      const db = await host.getD1Database("DB", "atlas-backend");
      await db
        .prepare("UPDATE student_settings SET access_required = 0 WHERE id = 1")
        .run();
    }

    if (catalog) {
      await seed(host);
    }

    return { origin: (await host.ready).origin, password, close, host };
  } catch (error) {
    await close();
    throw error;
  }
}
