import { expect } from "bun:test";
import { databaseTest as test } from "../../inputs/bun";
import { runStorage } from "../binding/command";
import { Deployment } from "../fixtures";
import { mediaFiles } from "../inventory/fixtures";

test("a CLI relata falha de leitura e bytes corrompidos sem reescrever mídias", () => {
  using fixture = new Deployment();
  const [present, denied, corrupt] = mediaFiles(fixture, ["abc", "def", "ghi"]);

  if (!present || !denied || !corrupt) {
    throw new Error("Faltam mídias da fixture.");
  }

  const first = runStorage(fixture, { files: {}, lists: [], puts: [] });
  expect(first.status, first.diagnostic).toBe(0);
  const record = first.records?.published.find(({ key }) => key === denied.key);
  const changed = first.records?.published.find(({ key }) => key === corrupt.key);

  if (!record || !changed) {
    throw new Error("Faltam mídias publicadas na fixture.");
  }

  first.stored.files[changed.location] = "???";

  const result = runStorage(fixture, {
    files: first.stored.files,
    denied: record.location,
    lists: [],
    puts: [],
  });
  expect(result.status).toBe(1);
  expect(result.stored.puts).toEqual([]);
  expect(result.report).toMatchObject({ uploaded: 0, skipped: 1, failed: 2 });
  expect(result.report.errors).toContainEqual(expect.stringContaining(denied.key));
  expect(result.report.errors).toContainEqual(expect.stringContaining(corrupt.key));
  expect(result.stored.files[changed.location]).toBe("???");
}, 90_000);
