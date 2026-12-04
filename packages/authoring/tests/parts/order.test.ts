import { expect, test } from "bun:test";
import { orderedArchiveFiles } from "../../src";

test("orders a resumed selection by part number and preserves file objects", () => {
  const first = new File(["1"], "atlas-00002-assets.tar.gz");
  const last = new File(["2"], "atlas-00012-lessons.tar.gz");
  const selection = [last, first];

  expect(orderedArchiveFiles(selection)).toEqual([first, last]);
  expect(selection).toEqual([last, first]);
  expect(orderedArchiveFiles(selection)[0]).toBe(first);
});

test("accepts a single legacy archive with its original name", () => {
  const file = new File(["dados"], "conteudo.zip");

  expect(orderedArchiveFiles([file])).toEqual([file]);
});

test("detects duplicate, unnumbered and empty files before the first import", () => {
  const part = new File(["dados"], "atlas-00002-assets.tar.gz");
  const repeated = new File(["2"], "atlas-00002-exams.tar.gz");
  const invalid = new File(["x"], "sem-numero.tgz");

  expect(() => orderedArchiveFiles([part, repeated])).toThrow("repetidos");
  expect(() => orderedArchiveFiles([part, invalid])).toThrow("partes numeradas");
  expect(() => orderedArchiveFiles([part, new File([], part.name)])).toThrow(
    "conteúdo",
  );
  expect(() => orderedArchiveFiles([])).toThrow("conteúdo");
});
