import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { exportArchive, importArchive, inspectArchiveSelection } from "../../src";

afterEach(() => mock.restore());

test("imports a named archive and validates its report", async () => {
  const report = {
    source: "humanidades",
    files: 2,
    created: { lessons: 1 },
    updated: {},
    warnings: [],
  };
  const file = new File(["conteúdo"], "aulas.tgz");
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ report }));

  const result = await importArchive(file);
  const [path, init] = fetch.mock.calls[0] ?? [];
  const upload = init?.body instanceof FormData ? init.body.get("file") : null;

  expect(result).toEqual(report);
  expect(path).toBe("/api/admin/import");

  if (!(upload instanceof File)) {
    throw new Error("O envio precisa conter um arquivo.");
  }

  expect(upload.name).toBe("aulas.tgz");
  expect(await upload.text()).toBe("conteúdo");
});

test("preserves export streams and selects requested resources", async () => {
  const response = new Response("acervo");
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(response);

  expect(await exportArchive(["lessons", "exams"])).toBe(response);
  expect(fetch.mock.calls[0]?.[0]).toBe("/api/admin/export?types=lessons%2Cexams");

  await exportArchive();

  expect(fetch.mock.calls[1]?.[0]).toBe("/api/admin/export");
});

test("reports invalid input before sending an empty import or export", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());

  await expect(importArchive(new File([], "vazio.zip"))).rejects.toThrow(TypeError);
  await expect(exportArchive([])).rejects.toThrow(TypeError);

  expect(fetch).not.toHaveBeenCalled();
});

test("rejects oversized files before reading or uploading a selection", async () => {
  const first = new File(["parte"], "atlas-00001-lessons.tar.gz");
  const large = new File(["parte"], "atlas-00002-lessons.tar.gz");
  const read = spyOn(first, "slice");
  const send = spyOn(globalThis, "fetch");

  Object.defineProperty(large, "size", { value: 32 * 1024 * 1024 + 1 });

  await expect(inspectArchiveSelection([first, large])).rejects.toThrow("32 MiB");
  await expect(importArchive(large)).rejects.toThrow("32 MiB");

  expect(read).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
});
