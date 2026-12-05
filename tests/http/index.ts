import { test } from "node:test";

import { download } from "./media/index.ts";
import { migrations } from "./migrations/index.ts";

import {
  client,
  editorial,
  empty,
  populated,
  simulatedExam,
  vault,
} from "./scenarios/index.ts";
import { start } from "./workers/index.ts";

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
  await scenario("catalog, pagination, filters and assessment", () => populated(api));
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
