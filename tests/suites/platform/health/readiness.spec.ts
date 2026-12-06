import { expect, test } from "@playwright/test";
import { localOptions } from "@scripts/local/host";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { fixture } from "~/platform/hosting";
import { health } from "./index";

test("a prontidão exige a configuração mínima do D1, mesmo com acervo vazio", async ({
  request,
}) => {
  const site = await fixture(0, false, true);

  try {
    const ok = await health(request, site.origin, 200);

    expect(ok.status).toBe("ok");
    expect(ok.services).toEqual({ database: "up", storage: "configured" });

    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.prepare("DELETE FROM student_settings WHERE id=1").run();
    const empty = await health(request, site.origin, 503);

    expect(empty.status).toBe("degraded");
    expect(empty.services).toEqual({ database: "down", storage: "configured" });
  } finally {
    await site.close();
  }
});

test("a prontidão identifica a falta de armazenamento sem expor bindings", async ({
  request,
}) => {
  const site = await fixture(0, false, true, async (settings) => {
    const options = await localOptions(settings);
    const worker = options.workers.find(
      (candidate) => candidate.name === "atlas-backend",
    );
    if (!worker) {
      throw new Error("A fixture depende do Worker do backend.");
    }

    delete worker.r2Buckets;
    return new Miniflare(convertV4MiniflareOptions(options));
  });

  try {
    const missing = await health(request, site.origin, 503);
    expect(missing.status).toBe("degraded");
    expect(missing.services).toEqual({ database: "up", storage: "missing" });
  } finally {
    await site.close();
  }
});
