import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { prepare } from "./fixture";

export { databaseId, installWrangler } from "./fixture";

export class Workspace {
  readonly root = mkdtempSync(join(tmpdir(), "atlas-release-"));

  constructor(steps: Record<string, string> = {}) {
    prepare(this.root, steps);
  }

  run(
    command: "configure" | "deploy",
    args: string[] = [],
    overrides: NodeJS.ProcessEnv = {},
  ) {
    return spawnSync(process.execPath, ["run", command, ...args], {
      cwd: this.root,
      encoding: "utf8",
      env: { HOME: this.root, PATH: process.env.PATH, ...overrides },
      timeout: 20_000,
    });
  }

  config(service: "api" | "web") {
    const path = join(this.root, "services", service, "wrangler.jsonc");

    return readFileSync(path, "utf8");
  }

  [Symbol.dispose]() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
