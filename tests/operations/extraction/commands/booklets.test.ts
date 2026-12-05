import { afterAll, beforeAll, expect, test } from "bun:test";
import { copyFile } from "node:fs/promises";
import { join } from "node:path";
import { Extraction } from "./command";

let booklets: Extraction;

beforeAll(async () => {
  booklets = await Extraction.create();
  await booklets.run();
});

afterAll(async () => {
  await booklets?.[Symbol.asyncDispose]();
});

test("o CLI conserva alternativas e apoios entre páginas", async () => {
  const rows = await booklets.result("leituras");
  expect(rows.map((row) => row.number)).toEqual([1, 2]);
  const [first, second] = rows;

  expect(second.pages).toEqual([1, 2]);
  expect(JSON.stringify(first.context)).toContain("Um sino");
  expect(JSON.stringify(first.statement)).not.toContain("Um sino");
  expect(JSON.stringify(second.context)).toContain("Boletim da escola.");
  expect(JSON.stringify(first.choices)).not.toContain("Pela porta aberta");
  expect(JSON.stringify(second.context)).toContain("Um sino");
  expect(JSON.stringify(second.context)).toContain("Pela porta aberta");
  expect(JSON.stringify(second.context)).toContain("Analise os versos");
  expect(JSON.stringify(second.context)).toContain("entra a luz");
  expect(JSON.stringify(second.statement)).toContain("Valor da coluna");
  expect(JSON.stringify(second.statement).match(/R02/gu)).toHaveLength(2);
  expect(second.choices.map((c: { letter: string }) => c.letter)).toEqual([
    "A",
    "B",
    "C",
    "D",
  ]);
  expect(JSON.stringify(second.choices[1].content)).toContain("Pela porta.");
  expect(second.officialAnswer).toBeNull();
  const numeric = await booklets.result("numeros");
  expect(numeric.map((row) => row.number)).toEqual([1, 2]);
});

test("as alíneas discursivas conservam o texto intermediário e as seções", async () => {
  const rows = await booklets.result("escritas");

  expect(rows.map((row) => row.label)).toEqual(["F01", "H01"]);
  const physics = rows[0].statement.at(-1);
  expect(physics.type).toBe("subitems");
  expect(physics.items.map((p: { label: string }) => p.label)).toEqual(["a", "b"]);
  expect(JSON.stringify(physics.items[0].blocks)).toContain("quatro metros");
  expect(rows[0].choices).toEqual([]);
});

test("repetir a extração usa o cache sem duplicar questões", async () => {
  await using job = await Extraction.create();
  const first = await job.run();
  const old = await job.result("leituras");
  const second = await job.run();

  expect(first.failed).toEqual([]);
  expect(second.completed.every((r: { reused: boolean }) => r.reused)).toBe(true);
  expect(await job.result("leituras")).toEqual(old);
  expect(await job.generations("leituras")).toHaveLength(1);
  expect(await job.generations("escritas")).toHaveLength(1);

  const batch = Bun.file(join(job.path, "lote.json"));
  const jobs = await batch.json();
  const paper = jobs.find((entry: { id: string }) => entry.id === "leituras");
  await copyFile(join(job.path, paper.pdf), join(job.path, "copia.pdf"));
  await Bun.write(batch, JSON.stringify([{ ...paper, pdf: "copia.pdf" }]));
  const updated = await job.run();
  const [book] = updated.completed;
  expect(book.reused).toBe(false);
  const manifest = Bun.file(join(job.path, book.id, book.directory, "manifest.json"));
  expect((await manifest.json()).pdf).toBe("copia.pdf");
});

test("proposições de soma conservam códigos e gabarito numérico", async () => {
  const rows = await booklets.result("soma");
  expect(rows.map((q) => q.number)).toEqual([1, 2]);
  expect(rows.map((q) => q.officialAnswer)).toEqual(["05", "18"]);

  for (const row of rows) {
    expect(row.choices).toEqual([]);
    expect(row.statement.at(-1).items.map((p: { label: string }) => p.label)).toEqual([
      "01",
      "02",
      "04",
      "08",
      "16",
    ]);
  }
});
