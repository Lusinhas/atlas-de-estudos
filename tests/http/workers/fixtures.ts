import { join } from "node:path";

import { catalog, media, simulation } from "../fixtures/index.ts";
import { apiConfig, run } from "./commands.ts";

export function fixtureCommands(state: string) {
  const persist = ["--persist-to", join(state, "storage")];
  const local = ["--config", apiConfig, "--local", ...persist];
  const logPath = join(state, "wrangler.log");
  const execute = (...args: string[]) =>
    run(["d1", "execute", "DB", ...args, ...local], logPath);

  const object = (key: string) =>
    run(
      [
        "r2",
        "object",
        "put",
        `atlas-rewrite-media/${key}`,
        "--file",
        media,
        "--content-type",
        "image/svg+xml",
        ...local,
      ],
      logPath,
    );

  return {
    persist,
    logPath,
    migrate: () => run(["d1", "migrations", "apply", "DB", ...local], logPath),
    async populate() {
      await execute("--file", catalog);
      await object("stage/test-http.svg");
      await object("media/test-private.svg");
    },
    prepareSimulation: () => execute("--file", simulation),
    async changeSimulation() {
      const sql = "UPDATE question_choices SET content='[]' WHERE id='sim-choice-a'";
      await execute("--command", sql);
    },
  };
}
