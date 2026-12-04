import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { config } from "./config";

const root = resolve(import.meta.dir, "../..");
const wrangler = createRequire(import.meta.resolve("wrangler"));
const miniflare = createRequire(wrangler.resolve("miniflare"));
const engine = miniflare.resolve("workerd/bin/workerd");

export async function run(scenario: string) {
  const folder = await mkdtemp(join(tmpdir(), "atlas-api-"));

  try {
    await mkdir(join(folder, "state"));
    await writeFile(join(folder, "test.capnp"), config);
    await bundle(folder);

    const process = Bun.spawnSync(
      [engine, "test", "--experimental", "test.capnp", `worker:${scenario}`],
      { cwd: folder },
    );

    if (process.exitCode !== 0) {
      throw new Error(process.stderr.toString() + process.stdout.toString());
    }
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

async function bundle(folder: string) {
  const migrations = join(root, "../../packages/database/data/migrations");
  const names = (await readdir(migrations))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const sql = await Promise.all(
    names.map((name) => readFile(join(migrations, name), "utf8")),
  );
  const statements = sql
    .join("--> statement-breakpoint")
    .split("--> statement-breakpoint");

  const result = await Bun.build({
    entrypoints: [join(root, "tests/index.ts")],
    target: "browser",
    minify: true,
    define: { __MIGRATIONS__: JSON.stringify(statements) },
  });

  const [output] = result.outputs;

  if (!result.success || !output) {
    throw new Error(result.logs.join("\n"));
  }

  await Bun.write(join(folder, "main.js"), output);
}
