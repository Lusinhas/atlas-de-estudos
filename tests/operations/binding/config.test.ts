import { expect } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { databaseTest as test } from "../../inputs/bun";
import { Deployment } from "../fixtures";
import { runStorage } from "./command";

test.each([true, false])(
  "Wrangler seleciona o binding correto, local=%s",
  (local) => {
    using fixture = new Deployment();
    const disposeError = "Encerramento interrompido antes da importação D1.";

    const result = runStorage(
      fixture,
      { files: {}, puts: [], lists: [], ...(local ? {} : { disposeError }) },
      local,
      "previa",
    );

    expect(result.status, result.diagnostic).toBe(local ? 0 : 1);

    if (!local) {
      expect(result.profile.bun).toBe(false);
      expect(result.diagnostic).toContain(disposeError);
      expect(result.diagnostic).not.toContain("· iniciando");
    }

    expect(result.profile.remoteBindings).toBe(!local);
    expect(result.profile.bindings).toEqual([
      {
        binding: "R2",
        bucket_name: "atlas",
        jurisdiction: "eu",
        ...(local ? { preview_bucket_name: "previa" } : { remote: true }),
      },
    ]);
    expect(existsSync(result.profile.configPath)).toBe(local);
    const original = JSON.parse(
      readFileSync(join(fixture.root, "wrangler.json"), "utf8"),
    );
    expect(original.r2_buckets[0]).not.toHaveProperty("remote");
    expect(result.report.bucket).toBe(local ? "previa" : "atlas");
  },
  30_000,
);
