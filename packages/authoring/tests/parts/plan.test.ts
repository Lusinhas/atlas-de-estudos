import { afterEach, expect, mock, spyOn, test } from "bun:test";
import {
  type ArchivePartSection,
  archiveSections,
  exportArchive,
  planArchive,
} from "../../src";
import { lesson, plan } from "./fixture";

afterEach(() => mock.restore());

test("plans selected sections using the caller's session and signal", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(Response.json(plan));
  const { signal } = new AbortController();

  const result = await planArchive({
    types: ["lessons"],
    headers: { cookie: "atlas_admin_session=teste" },
    signal,
  });
  const [path, options] = fetch.mock.calls[0] ?? [];

  expect(result).toEqual(plan);
  expect(path).toBe("/api/admin/export/plan?types=lessons");
  expect(new Headers(options?.headers).get("cookie")).toBe("atlas_admin_session=teste");
  expect(options?.method).toBe("GET");
  expect(options?.signal).toBe(signal);
});

test("keeps an empty catalog ready for a subsequent plan", async () => {
  const totals = Object.fromEntries(archiveSections.map((section) => [section, 0]));
  const empty = { ...plan, totals, parts: [] };
  const fetch = spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json(empty));

  expect(await planArchive()).toEqual(empty);

  fetch.mockResolvedValueOnce(Response.json(plan));

  expect(await planArchive({ types: ["lessons"] })).toEqual(plan);
  expect(fetch.mock.calls[0]?.[0]).toBe("/api/admin/export/plan");
});

test("validates the response against the sections sent in the request", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(Response.json(plan));
  const sections: ArchivePartSection[] = ["lessons"];

  const pending = planArchive({ types: sections });
  sections[0] = "assets";

  expect(await pending).toEqual(plan);
  expect(fetch.mock.calls[0]?.[0]).toBe("/api/admin/export/plan?types=lessons");
});

test("rejects inconsistent part ordering, totals, names and destinations", async () => {
  const fetch = spyOn(globalThis, "fetch");
  const invalid = [
    { ...plan, version: 2 },
    { ...plan, parts: [{ ...lesson, bytes: 32 * 1024 * 1024 + 1 }] },
    { ...plan, totals: { lessons: 5 } },
    { ...plan, totals: { lessons: 7 } },
    { ...plan, totals: { lessons: 6, other: 0 } },
    { ...plan, parts: [{ ...lesson, number: 3 }] },
    { ...plan, parts: [{ ...lesson, url: "/api/admin/export?section=lessons" }] },
    { ...plan, parts: [{ ...lesson, filename: "../aulas.tar.gz" }] },
    { ...plan, revision: "" },
  ];

  for (const payload of invalid) {
    fetch.mockResolvedValueOnce(Response.json(payload));

    await expect(planArchive({ types: ["lessons"] })).rejects.toThrow(
      "Gere o plano novamente",
    );
  }
});

test("reports malformed JSON as a recoverable preparation error", async () => {
  spyOn(globalThis, "fetch").mockResolvedValue(new Response("<html>"));

  await expect(planArchive()).rejects.toThrow("Gere o plano novamente");
});

test("detects an omitted collection in a complete backup", async () => {
  spyOn(globalThis, "fetch").mockResolvedValue(Response.json(plan));

  await expect(planArchive()).rejects.toThrow("Gere o plano novamente");
});

test("plans supplemental collections separately from the legacy export", async () => {
  const totals = { lesson_studies: 0 };
  const empty = { ...plan, totals, parts: [] };
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(Response.json(empty));

  expect(await planArchive({ types: ["lesson_studies"] })).toEqual(empty);
  const incompatible = Reflect.apply(exportArchive, undefined, [["lesson_studies"]]);

  await expect(incompatible).rejects.toThrow("área válida");
  expect(fetch.mock.calls).toHaveLength(1);
});
