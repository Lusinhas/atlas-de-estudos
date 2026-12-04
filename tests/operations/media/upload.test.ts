import { expect, test } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runStorage } from "../binding/command";
import { Deployment } from "../fixtures";
import { asset } from "../inventory/fixtures";

test("a CLI confere o tamanho e relata falha de acesso na chave afetada", () => {
  using fixture = new Deployment();
  const keys = ["media/presente", "media/incompleto", "media/proibido"];
  fixture.archive.assets = keys.map(asset);
  mkdirSync(fixture.archive.root, { recursive: true });
  writeFileSync(join(fixture.archive.root, "file"), "abc");

  const result = runStorage(fixture, {
    files: { "media/presente": "abc", "media/incompleto": "x" },
    denied: "media/proibido",
    lists: [],
    puts: [],
  });
  expect(result.status).toBe(1);
  expect(result.stored.puts).toEqual(["media/incompleto"]);
  expect(result.report).toMatchObject({ uploaded: 1, skipped: 1, failed: 1 });
  expect(result.report.errors[0]).toContain("media/proibido");
});
