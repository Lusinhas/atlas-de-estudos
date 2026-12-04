import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { paper } from "../documents/paper";

test("cabeçalho plural de um único número exige a posição dos outros cabeçalhos", async () => {
  await using job = await Extraction.create();
  await paper(job.path, "titulos", [
    [
      "Questão 57",
      "Escolha um número.",
      "(A) Dois.",
      "(B) Três.",
      "Questões 58",
      "Escolha uma cor.",
      "(A) Azul.",
      "(B) Verde.",
      "Questões 59 a 60",
      "Os próximos itens tratam de figuras.",
      "Questões 61",
      "a 64 do caderno citam outros exemplos.",
      [180, 530, "Questões 59"],
      [180, 514, "Fonte das figuras."],
      "Questão 59",
      "Identifique o triângulo.",
      "(A) Desenho A.",
      "(B) Desenho B.",
    ],
  ]);
  await Bun.write(
    join(job.path, "lote.json"),
    JSON.stringify([
      { id: "titulos", pdf: "titulos.pdf", kind: "objective", columns: "one" },
    ]),
  );
  await job.run();
  const rows = await job.result("titulos");
  expect(rows.map((item) => item.number)).toEqual([57, 58, 59]);
  expect(JSON.stringify(rows[1]?.statement)).toContain("Escolha uma cor");
  expect(rows[1]?.choices.map((c: { letter: string }) => c.letter)).toEqual(["A", "B"]);
});
