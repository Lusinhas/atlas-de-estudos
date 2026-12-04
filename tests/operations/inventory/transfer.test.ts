import { expect, test } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runStorage } from "../binding/command";
import { Deployment } from "../fixtures";
import { asset } from "./fixtures";

test("a CLI recupera o prefixo antigo, confirma a escrita e retoma o lote", () => {
  using fixture = new Deployment();
  const rows = Array.from({ length: 73 }, (_, i) => asset("media/" + i));
  fixture.archive.assets = rows;
  mkdirSync(fixture.archive.root, { recursive: true });
  writeFileSync(join(fixture.archive.root, "file"), "abc");
  const files = Object.fromEntries(rows.slice(2).map((r) => ["atlas/" + r.key, "abc"]));
  files["media/0"] = "abc";

  const first = runStorage(fixture, {
    files,
    unconfirmed: "media/2",
    puts: [],
    lists: [],
  });
  expect(first.report).toMatchObject({
    uploaded: 71,
    copied: 70,
    skipped: 1,
    failed: 1,
  });
  expect(first.status).toBe(1);
  expect(first.stored.lists).toEqual(["media/", "atlas/media/", "media/"]);
  expect(first.stored.files["atlas/media/2"]).toBe("abc");

  const next = runStorage(fixture, { files: first.stored.files, puts: [], lists: [] });
  expect(next.status, next.diagnostic).toBe(0);
  expect(next.report).toMatchObject({ uploaded: 1, copied: 1, skipped: 72, failed: 0 });
  expect(next.stored.puts).toEqual(["media/2"]);
}, 30_000);
