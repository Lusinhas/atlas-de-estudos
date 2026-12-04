import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { paper } from "../documents/paper";

test("ordinal antes de questão distingue o cabeçalho, a pontuação e a menção em prosa", async () => {
  await using job = await Extraction.create();
  await paper(job.path, "ordinais", [
    [
      [40, 750, "23a QUESTÃO"],
      [430, 750, "Valor: 0,25"],
      "Escolha uma unidade de tempo.",
      "Consulte a 24ª questão do roteiro.",
      "24ª questão do roteiro será discutida em aula.",
      "(A) Segundo.",
      "(B) Metro.",
      "24ª QUESTÃO Valor: 0,25",
      "Qual unidade mede comprimento?",
      "(A) Quilograma.",
      "(B) Metro.",
      [40, 480, "25a"],
      [62, 480, "QUESTÃO"],
      [430, 480, "Valor: 0,25"],
      [40, 455, "Escolha uma massa."],
      [40, 430, "(A) 2 kg."],
      [40, 405, "(B) 3 s."],
      [40, 370, "Quest˜ao 26. Escolha a medida de tempo."],
      [40, 345, "(A) Metro."],
      [40, 320, "(B) Segundo."],
      [40, 286, "27a QUES"],
      [87, 286, "STÃO"],
      [425, 286, "Valor"],
      [452, 286, ": 0,25"],
      [40, 259, "Selecione uma unidade de volume."],
      [40, 234, "(A) Litro."],
      [40, 209, "(B) Watt."],
    ],
  ]);
  await Bun.write(
    join(job.path, "lote.json"),
    JSON.stringify([{ id: "ordinais", pdf: "ordinais.pdf", kind: "objective" }]),
  );
  await job.run();
  const rows = await job.result("ordinais");
  const first = JSON.stringify(rows[0]?.statement);

  expect(rows.map((item) => item.number)).toEqual([23, 24, 25, 26, 27]);
  expect(first).toContain("24ª questão do roteiro será discutida");
  expect(first).not.toContain("Valor:");
  expect(JSON.stringify(rows[1]?.statement)).not.toContain("Valor:");
  expect(rows.map((item) => item.choices.length)).toEqual([2, 2, 2, 2, 2]);
});
