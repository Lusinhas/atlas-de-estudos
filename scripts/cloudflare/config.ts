import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { projectRoot } from "../../packages/database/src/environment";
import { type Service, settings } from "./settings";
import { worker } from "./workers";

export function configure(
  service: Service,
  environment: NodeJS.ProcessEnv = process.env,
  root = projectRoot,
) {
  const path = join(root, "services", service, "wrangler.jsonc");
  const config = worker(service, settings(root, environment));
  const output = JSON.stringify(config, null, 2) + "\n";

  if (existsSync(path) && readFileSync(path, "utf8") === output) {
    return path;
  }

  const temporary = path + "." + randomUUID();

  try {
    writeFileSync(temporary, output, { flag: "wx" });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }

  return path;
}
