import { expect, test } from "bun:test";
import { copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("downloads and revalidation on a native R2 binding", async () => {
  const directory = await mkdtemp(join(tmpdir(), "atlas-storage-"));

  try {
    await prepare(directory);
    const binary = require.resolve("workerd/bin/workerd");
    const command = [binary, "test", "--experimental", "test.capnp"];
    const result = Bun.spawnSync(command, { cwd: directory });
    const diagnostics = result.stderr.toString() + result.stdout.toString();

    expect(result.exitCode, diagnostics).toBe(0);
    expect(diagnostics).toContain("[ PASS ]");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}, 20000);

async function prepare(directory: string) {
  const folder = import.meta.dir;
  const entry = join(folder, "../scenarios/index.ts");
  const build = await Bun.build({
    entrypoints: [entry],
    external: ["node:assert/strict"],
    target: "node",
  });

  if (!build.success || !build.outputs[0]) {
    throw new Error(build.logs.join("\n"));
  }

  await mkdir(join(directory, "state"));
  await copyFile(join(folder, "test.capnp"), join(directory, "test.capnp"));
  await Bun.write(join(directory, "worker.js"), build.outputs[0]);
}
