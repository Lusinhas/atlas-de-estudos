import { expect, test } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LessonSections } from "../../src/preparation/archive";
import { completeSections } from "../../src/preparation/output/sections";

test("a associação editorial exige a disciplina e o título exato", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-sections-"));
  const path = join(root, "aulas.json");
  const chapter = { title: "Tempo", sections: ["Medidas"] };
  const physics = { ...chapter, subject: "Física", paragraphs: ["Segundos"] };
  const history = { ...chapter, subject: "História", paragraphs: ["Séculos"] };

  try {
    await writeFile(path, JSON.stringify([physics, history]));
    const archive = await LessonSections.load(root);

    expect(archive.forSubject("Física").get("Tempo")?.[0]?.text).toBe("Segundos");
    expect(archive.forSubject("História").get("Tempo")?.[0]?.text).toBe("Séculos");
    expect(archive.forSubject("Física").has("tempo")).toBe(false);

    await writeFile(path, JSON.stringify([physics, physics]));
    await expect(LessonSections.load(root)).rejects.toThrow("Seções ambíguas");

    await writeFile(path, JSON.stringify([{ ...physics, paragraphs: ["A", "B"] }]));
    await expect(LessonSections.load(root)).rejects.toThrow("Seções ambíguas");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a teoria recupera somente os parágrafos complementares ausentes", () => {
  const base = [{ title: "Escala", text: "Uma proporção." }];
  const theory = {
    subject: "Matemática",
    chapter: "Escala",
    sections: [],
    prose: [
      {
        heading: "Leitura",
        paragraphs: ["Na abertura.", "Dois lados.", "Dois lados."],
      },
      { heading: "Medida", paragraphs: ["Uma proporção.", "Dois lados.", "Unidades."] },
    ],
  };
  const body = new Set(["Na abertura."]);

  expect(completeSections(base, theory, body)).toEqual([
    { title: "Leitura", text: "Dois lados." },
    { title: "Medida", text: "Unidades." },
    ...base,
  ]);
  expect(completeSections(undefined, theory, body)).toBeUndefined();
});
