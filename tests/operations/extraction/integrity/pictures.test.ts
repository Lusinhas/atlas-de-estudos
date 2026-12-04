import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { paper } from "../documents/paper";

test("recortes válidos passam entre seleções e uma cópia corrompida é renderizada novamente", async () => {
  await using job = await Extraction.create();
  const config = join(job.path, "lote.json");
  await paper(
    job.path,
    "figura",
    [
      [
        "Questão 01",
        "Observe a figura.",
        [50, 600, "Qual forma foi desenhada?"],
        [50, 580, "A) Retângulo."],
        [50, 560, "B) Círculo."],
        [50, 540, "C) Triângulo."],
      ],
    ],
    "0.2 0.5 0.6 rg 55 637 65 45 re f",
  );
  const configure = async (id: string) =>
    Bun.write(
      config,
      JSON.stringify([{ id, pdf: "figura.pdf", kind: "objective", columns: "one" }]),
    );
  await configure("completa");
  const full = (await job.run()).completed[0];
  expect(full.figures).toBeGreaterThan(0);
  expect(full.reusedFigures).toBe(0);

  await configure("segunda");
  const copy = (await job.run()).completed[0];
  expect(copy.reusedFigures).toBe(full.figures);
  const base = join(job.path, "completa", full.directory);
  const manifest = await Bun.file(join(base, "manifest.json")).json();
  const selected = Object.keys(manifest.files).find((n) => n.startsWith("media/"));
  expect(selected).toBeDefined();

  for (const [folder, version] of [
    ["completa", full],
    ["segunda", copy],
  ] as const) {
    const file = join(job.path, folder, version.directory, String(selected));
    const bytes = await Bun.file(file).bytes();
    bytes[0] = (bytes[0] ?? 0) ^ 255;
    await Bun.write(file, bytes);
  }

  await configure("terceira");
  const healed = (await job.run()).completed[0];
  expect(healed.reusedFigures).toBeLessThan(full.figures);
  const restored = await Bun.file(
    join(job.path, "terceira", healed.directory, "manifest.json"),
  ).json();
  expect(restored.files[String(selected)]).toBe(manifest.files[String(selected)]);
});
