import { expect, test } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const service = resolve(import.meta.dir, "../..");

test("o comando preserva a carga existente quando faltam as fontes", async () => {
  const folder = await mkdtemp(join(tmpdir(), "atlas-study-command-"));
  const output = join(folder, "study.sql");
  const snapshot = "SELECT 1;\n";

  try {
    await writeFile(output, snapshot);
    const result = Bun.spawnSync(
      [process.execPath, "run", "study:generate", folder, folder, output],
      { cwd: service },
    );

    expect(result.exitCode).not.toBe(0);
    expect(result.stderr.toString()).toContain("courses.ndjson");
    expect(await readFile(output, "utf8")).toBe(snapshot);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
