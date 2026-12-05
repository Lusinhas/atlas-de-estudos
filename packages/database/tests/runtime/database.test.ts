import { expect } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { databaseTest as test } from "../../../../tests/inputs/bun";
import { createStatement } from "../../src/admin/account";
import { migrationStatements } from "./migrations";

test("D1 aplica migrações, pagina o acervo e protege a conta existente", async () => {
  const directory = mkdtempSync(join(tmpdir(), "atlas-database-"));

  try {
    await prepareRuntime(directory);
    const binary = require.resolve("workerd/bin/workerd");
    const run = spawnSync(binary, ["test", "--experimental", "local.capnp"], {
      cwd: directory,
      encoding: "utf8",
    });

    expect(run.status, run.stderr).toBe(0);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

async function prepareRuntime(directory: string) {
  const build = await Bun.build({
    entrypoints: [join(import.meta.dir, "worker.ts")],
    outdir: directory,
    target: "browser",
    external: ["node:*"],
  });
  expect(build.success, build.logs.join("\n")).toBe(true);
  const sql = await createStatement("d'água", "conta descartável de teste");

  mkdirSync(join(directory, "state"));
  cpSync(join(import.meta.dir, "local.capnp"), join(directory, "local.capnp"));
  writeFileSync(join(directory, "account.sql"), sql, { mode: 0o600 });
  writeFileSync(
    join(directory, "migrations.json"),
    JSON.stringify(migrationStatements()),
  );
}
