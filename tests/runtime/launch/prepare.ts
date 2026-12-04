import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { configuration } from "../config";
import { statements } from "../fixtures";
import { apiWorker, client, database, server } from "./paths";

export async function prepare(directory: string, serve: boolean) {
  mkdirSync(join(directory, "state"));
  cpSync(client, join(directory, "client"), { recursive: true });
  cpSync(apiWorker, join(directory, "api.js"));
  writeFileSync(join(directory, "queries.json"), JSON.stringify(statements(database)));
  const worker = join(import.meta.dir, "../worker");
  const build = await Bun.build({
    entrypoints: [join(worker, "driver.ts"), join(worker, "assets.ts")],
    target: "browser",
    external: ["node:*"],
    outdir: directory,
  });

  if (!build.success) {
    throw new Error(build.logs.join("\n"));
  }

  configuration(directory, server, serve);
}
