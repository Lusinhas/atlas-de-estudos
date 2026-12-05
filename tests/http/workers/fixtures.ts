import { join } from "node:path";

import { catalog, simulation } from "../fixtures/index.ts";
import { apiConfig, run } from "./commands.ts";
import { seedObjects } from "./objects.ts";

export function fixtureCommands(state: string) {
  const storage = join(state, "storage");
  const local = ["--config", apiConfig, "--local", "--persist-to", storage];
  const logPath = join(state, "wrangler.log");
  const execute = (...args: string[]) =>
    run(["d1", "execute", "DB", ...args, ...local], logPath);

  return {
    storage,
    logPath,
    migrate: () => run(["d1", "migrations", "apply", "DB", ...local], logPath),
    async populate() {
      await execute("--file", catalog);
      await seedObjects(storage);
    },
    prepareSimulation: () => execute("--file", simulation),
    async changeSimulation() {
      const sql = "UPDATE question_choices SET content='[]' WHERE id='sim-choice-a'";
      await execute("--command", sql);
    },
  };
}
