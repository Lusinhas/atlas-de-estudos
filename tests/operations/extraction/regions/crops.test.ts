import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { paper } from "../documents/paper";

test("o recorte conferido inclui a legenda e mantém o enunciado seguinte como texto", async () => {
  await using job = await Extraction.create();
  await paper(
    job.path,
    "eixos",
    [
      [
        "Questão 01",
        "Observe o gráfico.",
        [122, 650, "Ano 2010"],
        [50, 510, "Qual é o valor indicado?"],
        [50, 490, "A) Um."],
        [50, 470, "B) Dois."],
      ],
    ],
    "0.2 0.5 0.6 rg 55 637 65 45 re f 0.4 0.3 0.9 rg 58 551 62 31 re f",
  );
  const entry = { id: "eixos", pdf: "eixos.pdf", kind: "objective", columns: "one" };
  const config = join(job.path, "lote.json");
  await Bun.write(config, JSON.stringify([entry]));
  const automatic = (await job.run()).completed[0];
  const [first] = await job.result("eixos");
  const sha256 = createHash("sha256")
    .update(await Bun.file(join(job.path, entry.pdf)).bytes())
    .digest("hex");
  const region = {
    page: 1,
    box: [52, 134, 182, 188],
    owners: [first.label + "/statement"],
  };
  const figures = { sha256, regions: [region, region] };

  await Bun.write(config, JSON.stringify([{ ...entry, figures }]));
  const verified = (await job.run()).completed[0];
  const [question] = await job.result("eixos");
  const evidence = await Bun.file(
    join(job.path, entry.id, verified.directory, "evidence.json"),
  ).json();

  expect(verified.directory).not.toBe(automatic.directory);
  expect(verified.figures).toBe(2);
  const firstImage = evidence.images.find((image: { box: number[] }) =>
    image.box.every((n, i) => n === region.box[i]),
  );
  const illustrations = question.statement.filter(
    (b: { type: string }) => b.type === "figure",
  );
  expect(illustrations).toHaveLength(2);
  expect(illustrations[0].asset.key).toBe(`media/${firstImage.image.filename}`);
  expect(illustrations[1].asset.key).not.toBe(illustrations[0].asset.key);
  expect(JSON.stringify(question.statement)).not.toContain("Ano 2010");
  expect(JSON.stringify(question.statement)).toContain("Qual é o valor indicado?");
  expect(question.choices).toHaveLength(2);

  await Bun.write(
    config,
    JSON.stringify([{ ...entry, figures: { ...figures, sha256: "0".repeat(64) } }]),
  );
  await expect(job.run()).rejects.toThrow("outro PDF");
  expect(await job.generations(entry.id)).toHaveLength(2);
});
