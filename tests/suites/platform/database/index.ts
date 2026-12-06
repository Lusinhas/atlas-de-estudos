import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { configFor } from "@scripts/workers";
import { migrate } from "./schema";
import { storageHost } from "./worker";

export default async function prepareBrowserDatabase() {
  const { value } = await configFor("backend");
  const database = value.d1_databases?.[0];
  if (!database) {
    throw new Error("A preparação da suíte precisa do banco D1 do backend.");
  }

  const state = await mkdtemp(join(tmpdir(), "atlas-esquema-"));
  const directory = join(state, "v3", "d1");
  const clear = () => rm(state, { recursive: true, force: true });
  try {
    const host = await storageHost(state, {
      name: value.name,
      compatibilityDate: value.compatibility_date,
      d1Databases: { DB: database.database_id || database.database_name },
    });
    try {
      await migrate(await host.getD1Database("DB", value.name));
    } finally {
      await host.dispose();
    }

    process.env.ATLAS_TEST_SCHEMA = directory;
    return async () => {
      if (process.env.ATLAS_TEST_SCHEMA === directory) {
        delete process.env.ATLAS_TEST_SCHEMA;
      }

      await clear();
    };
  } catch (error) {
    await clear();
    throw error;
  }
}
