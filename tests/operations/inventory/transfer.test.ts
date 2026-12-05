import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { databaseTest as test } from "../../inputs/bun";
import { runStorage } from "../binding/command";
import { Deployment } from "../fixtures";
import { mediaFiles, mediaProject } from "./fixtures";

test("a CLI recupera o prefixo antigo, confirma a escrita e retoma o lote", () => {
  using fixture = new Deployment();
  const bodies = Array.from({ length: 73 }, (_, i) => String(i).padStart(3, "0"));
  const rows = mediaFiles(fixture, bodies);
  const cwd = mediaProject(fixture);
  const manifest = join(cwd, "services/api/data/booklets.json");
  const content = JSON.parse(readFileSync(manifest, "utf8"));
  content.institutions.push({ slug: "acervo", name: "Acervo", shortName: "Acervo" });
  writeFileSync(manifest, JSON.stringify(content));

  const present = rows[0]?.key;
  const uncertain = rows[1]?.key;
  const repaired = rows[2]?.key;

  if (!present || !uncertain || !repaired) {
    throw new Error("Faltam mídias da fixture.");
  }

  const files = Object.fromEntries(
    rows.slice(2).map((row, i) => [`atlas/${row.key}`, bodies[i + 2] ?? ""]),
  );
  files[present] = "???";

  const first = runStorage(fixture, {
    files,
    unconfirmed: repaired,
    writeError: uncertain,
    puts: [],
    lists: [],
  });
  expect(first.report).toMatchObject({
    uploaded: 71,
    copied: 70,
    skipped: 0,
    failed: 2,
  });
  expect(first.status).toBe(1);
  expect(first.stored.lists).toEqual(["atlas/media/", "@atlas/upload/"]);
  expect(first.records?.published).toEqual([]);
  expect(first.records?.intents).toHaveLength(rows.length);
  expect(
    first.records?.intents.every(
      ({ key, abandoned }) => abandoned === (key === uncertain ? 1 : 2),
    ),
  ).toBe(true);
  expect(new Set(first.stored.puts)).toEqual(
    new Set(first.records?.intents.map(({ location }) => location)),
  );
  expect(first.stored.files[`atlas/${repaired}`]).toBe(bodies[2]);

  const next = runStorage(fixture, { files: first.stored.files, puts: [], lists: [] });
  expect(next.status, next.diagnostic).toBe(0);
  expect(next.report).toMatchObject({
    uploaded: 73,
    copied: 71,
    skipped: 0,
    failed: 0,
  });
  expect(next.records?.intents).toEqual(first.records?.intents);
  expect(next.records?.published).toHaveLength(rows.length);
  expect(next.stored.files[present]).toBe("???");
  expect(next.stored.puts).toHaveLength(rows.length);

  const published = next.records?.published.find(({ key }) => key === present);
  expect(next.stored.files[published?.location ?? ""]).toBe(bodies[0]);

  const repeat = runStorage(fixture, { files: next.stored.files, puts: [], lists: [] });
  expect(repeat.status, repeat.diagnostic).toBe(0);
  expect(repeat.report).toMatchObject({
    uploaded: 0,
    copied: 0,
    skipped: 73,
    existingVerified: 73,
    existingCheckedBySize: 0,
    failed: 0,
  });
  expect(repeat.stored.puts).toEqual([]);
  expect(repeat.records?.published).toEqual(next.records?.published);

  const file = repeat.records?.file;

  if (!file) {
    throw new Error("Falta o D1 local da fixture.");
  }

  using db = new Database(file);
  db.query("UPDATE assets SET bytes=bytes+1 WHERE key=?").run(present);
  const sql = readFileSync(join(fixture.out, "editions.sql"), "utf8");

  expect(sql).toContain("asset_catalog_revision");
  expect(() => db.transaction(() => db.exec(sql))()).toThrow(/bad JSON path/u);
}, 90_000);
