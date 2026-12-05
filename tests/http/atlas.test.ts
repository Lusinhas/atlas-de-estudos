import { test } from "node:test";

import { client } from "./client.ts";
import { download } from "./media.ts";
import { migrations } from "./migrations.ts";
import { editorial } from "./private/editorial.ts";
import { vault } from "./private/vault.ts";
import { assessment } from "./public/assessment.ts";
import { catalog, empty } from "./public/catalog.ts";
import { simulatedExam } from "./public/simulation.ts";
import { start } from "./workers/runtime.ts";

test("reapplied D1 migrations preserve records and trigger behavior", migrations);

test("isolated HTTP integration on Workers", { timeout: 120_000 }, async (t) => {
  const worker = await start();
  const api = client(worker.origin);
  const scenario = (name: string, run: () => Promise<void>) =>
    t.test(name, async (step) => {
      try {
        await run();
      } catch (error) {
        step.diagnostic(worker.logs());
        throw error;
      }
    });

  t.after(() => worker.stop());
  await scenario("health and empty D1 catalog", () => empty(api));
  await worker.fixtures.populate();
  await scenario("catalog, pagination, filters and assessment", async () => {
    await catalog(api);
    await assessment(api);
  });
  await scenario("published R2 media and unpublished object protection", () => {
    return download(api);
  });
  await scenario("editorial login, origin, CSRF and logout", () => {
    return editorial(api, worker.origin);
  });
  await scenario("vault access requires a bearer token", () => vault(api));
  await worker.fixtures.prepareSimulation();
  await scenario("simulation excludes reserved items and detects changes", () =>
    simulatedExam(api, worker.fixtures.changeSimulation),
  );
});
