import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Page } from "@playwright/test";
import { startLocal } from "@scripts/local/host";
import { copySchema } from "~/platform/database/copy";
import { migrate } from "~/platform/database/schema";
import { seed, seedEditor } from "~/platform/fixtures/catalog";

export async function fixture(
  port = 0,
  catalog = true,
  accessRequired = false,
  create: (site: {
    state: string;
    port: number;
  }) => ReturnType<typeof startLocal> = startLocal,
) {
  const state = await mkdtemp(join(tmpdir(), "atlas-suite-"));
  let host: Awaited<ReturnType<typeof startLocal>> | undefined;

  const close = async () => {
    try {
      await host?.dispose();
    } finally {
      await rm(state, { force: true, recursive: true });
    }
  };

  try {
    const copied = await copySchema(state);
    host = await create({ state, port });
    const db = await host.getD1Database("DB", "atlas-backend");
    if (!copied) {
      await migrate(db);
    }

    const password = randomBytes(20).toString("hex");
    await seedEditor(host, password);

    if (!accessRequired) {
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

export async function closeBrowser(page: Page, site: { close(): Promise<void> }) {
  try {
    await page.close();
  } finally {
    await site.close();
  }
}
