import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const regions = "tests/suites/appearance/parity/index.ts";
const interactions = "tests/suites/appearance/parity/traversal/index.ts";

for (const [failure, expected] of [
  [regions, [regions]],
  [interactions, [regions, interactions]],
  ["", [regions, interactions]],
] as const) {
  test(`make parity preserva o resultado das etapas com falha em ${failure || "nenhuma"}`, () => {
    const directory = mkdtempSync(join(tmpdir(), "atlas-paridade-"));
    const record = join(directory, "etapas");
    const runner = join(directory, "executor");
    writeFileSync(
      runner,
      '#!/bin/sh\nprintf "%s\\n" "$1" >> "$ATLAS_ORDER"\ntest "$1" != "$ATLAS_FAIL"\n',
      { mode: 0o700 },
    );

    try {
      const run = Bun.spawnSync(["make", "PREBUILT=1", `BUN=${runner}`, "parity"], {
        cwd: root,
        env: { ...process.env, ATLAS_ORDER: record, ATLAS_FAIL: failure },
      });
      expect(run.exitCode === 0).toBe(!failure);
      expect(readFileSync(record, "utf8").trim().split("\n")).toEqual([...expected]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
