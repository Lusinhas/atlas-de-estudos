import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Deployment } from "../fixtures";
import { editionBucket } from "../inventory/fixtures";
import { runStorage } from "./command";

test.each([true, false])("Wrangler seleciona o binding correto, local=%s", (local) => {
  using fixture = new Deployment();
  const result = runStorage(
    fixture,
    { files: {}, puts: [], lists: [] },
    local,
    "previa",
  );

  expect(result.status, result.diagnostic).toBe(0);

  if (!local) {
    expect(result.profile.bun).toBe(false);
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
});

test("a carga remota de edições chega ao R2 em Node e propaga a falha antes do D1", () => {
  using fixture = new Deployment();
  const listError = "Inventário indisponível na fixture de edições.";
  const state = { files: {}, puts: [], lists: [], listError };
  const result = runStorage(fixture, state, false, undefined, editionBucket(fixture));

  expect(result.profile).toMatchObject({ remoteBindings: true, bun: false });
  expect(result.report.errors).toContain(listError);
  expect(result.status).toBe(1);
}, 30_000);
