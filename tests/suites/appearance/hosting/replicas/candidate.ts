import { localOptions } from "@scripts/local/host";
import {
  convertV4MiniflareOptions,
  Miniflare,
  Response as WorkerResponse,
} from "miniflare";
import { migrate } from "~/platform/database/schema";
import { storageHost } from "~/platform/database/worker";
import { editor, seed, seedEditor } from "~/platform/fixtures/catalog";
import { snapshot } from "./snapshot";

export const student = "estudante@example.invalid";

export function candidateCatalog() {
  return snapshot(
    isolated,
    async (host) => {
      await migrate(await host.getD1Database("DB", "atlas-backend"));
      await seed(host);
    },
    async (state) => {
      const { workers } = await localOptions({ state, port: 0 });
      const database = workers.find((worker) => worker.d1Databases);
      if (!database) {
        throw new Error("A candidata precisa de um Worker com D1.");
      }

      return storageHost(state, database);
    },
  );
}

export async function identify(host: Miniflare, password: string, restricted: boolean) {
  await seedEditor(host, password);
  const db = await host.getD1Database("DB", "atlas-backend");
  if (restricted) {
    await db
      .prepare(`INSERT INTO student_users(id,email,password_hash,email_verified)
        SELECT 'replica-student',?,password_hash,1 FROM admin_users WHERE username=?`)
      .bind(student, editor)
      .run();
  } else {
    await db
      .prepare("UPDATE student_settings SET access_required = 0 WHERE id = 1")
      .run();
  }
}

async function isolated(state: string) {
  const options = await localOptions({ state, port: 0 });
  for (const worker of options.workers) {
    worker.outboundService = () => new WorkerResponse(null, { status: 403 });
  }

  const host = new Miniflare(convertV4MiniflareOptions(options));

  try {
    await host.ready;
    return host;
  } catch (error) {
    await host.dispose();
    throw error;
  }
}
