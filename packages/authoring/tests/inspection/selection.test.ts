import { expect, spyOn, test } from "bun:test";
import { inspectArchiveSelection } from "../../src";
import { archive, manifest } from "./fixture";

test("orders selected volumes and supports a partial restore", async () => {
  const first = archive("atlas-00003-assets.tar.gz", manifest(3, "assets"));
  const last = archive("atlas-00014-lessons.tar.gz", manifest(14, "lessons"));
  const result = await inspectArchiveSelection([last, first]);

  expect(result[0]).toBe(first);
  expect(result[1]).toBe(last);
  expect(await inspectArchiveSelection([last])).toEqual([last]);
});

test("rejects revisions that differ before accepting the selection", async () => {
  const first = archive("atlas-00001-assets.tar.gz", manifest(1, "assets", "first"));
  const last = archive("atlas-00004-lessons.tar.gz", manifest(4, "lessons", "next"));

  await expect(inspectArchiveSelection([first, last])).rejects.toThrow("única revisão");
});

test("detects changes to a volume number, section or filename", async () => {
  const data = manifest(2, "lessons");
  const filenames = [
    "atlas-00003-lessons.tar.gz",
    "atlas-00002-exams.tar.gz",
    "obra.zip",
  ];

  for (const filename of filenames) {
    const file = archive(filename, data);

    await expect(inspectArchiveSelection([file])).rejects.toThrow("nome da parte");
  }
});

test("accepts standalone legacy archives and manifests without a volume", async () => {
  const files = [
    new File(["PK"], "atlas-2024-completo.zip"),
    archive("antigo.tar.gz", { format: "atlas-package", version: 1 }),
    archive("arquivo.tgz", [], "content/lessons.json"),
  ];

  for (const file of files) {
    const read = spyOn(file, "slice");

    expect(await inspectArchiveSelection([file])).toEqual([file]);
    expect(await inspectArchiveSelection([file])).toEqual([file]);
    expect(read).toHaveBeenCalledTimes(1);
    read.mockRestore();
  }
});

test("reuses inspected files and checks replacements and revisions", async () => {
  const name = "atlas-00001-assets.tar.gz";
  const original = archive(name, manifest(1, "assets", "first"));
  const other = archive("atlas-00002-lessons.tar.gz", manifest(2, "lessons", "first"));
  const read = spyOn(original, "slice");

  await inspectArchiveSelection([original, other]);

  expect(read).toHaveBeenCalledTimes(1);

  await inspectArchiveSelection([other, original]);

  expect(read).toHaveBeenCalledTimes(1);

  const replaced = archive(name, manifest(1, "assets", "second"));

  await expect(inspectArchiveSelection([other, replaced])).rejects.toThrow("revisão");
  read.mockRestore();
});

test("honors cancellation while resolving a cached selection", async () => {
  const file = archive("atlas-00001-assets.tar.gz", manifest(1, "assets"));
  const controller = new AbortController();
  const reason = new Error("Importação pausada.");
  await inspectArchiveSelection([file]);

  const pending = inspectArchiveSelection([file], {
    signal: controller.signal,
  });
  controller.abort(reason);

  await expect(pending).rejects.toBe(reason);
});
