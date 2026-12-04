import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import { readAssets } from "./assets.ts";

const run = promisify(execFile);

export async function compile(root: string) {
  const directory = await mkdtemp(join(tmpdir(), "atlas-offline-"));
  const entry = resolve(root, "../../scripts/offline/index.ts");

  try {
    const { stdout } = await run("bun", [entry, directory], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
    });

    return await readAssets(directory, stdout);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
