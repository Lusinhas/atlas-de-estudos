import { copyFile, cp, readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

import { compileReader } from "./reader";

export async function publish() {
  const frontend = resolve(import.meta.dir, "..");
  const output = join(frontend, "dist");
  const build = join(frontend, "build");
  const client = join(build, "client");
  const server = join(build, "server");

  await rm(output, { force: true, recursive: true });
  await cp(client, output, { recursive: true });
  await compileReader(frontend, output);
  await rm(join(build, "assets"), { force: true, recursive: true });

  for (const name of await readdir(server)) {
    const source = join(server, name);
    const target = join(build, name);

    if (name === "wrangler.json") {
      continue;
    }
    if (name === "index.js" || name === "index.js.map") {
      await copyFile(source, target);
    } else {
      await cp(source, target, { recursive: true });
    }
  }
  await rm(client, { force: true, recursive: true });
  await rm(server, { force: true, recursive: true });
}
