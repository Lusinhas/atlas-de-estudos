import { expect, test } from "bun:test";
import { join } from "node:path";
import { paper } from "../documents";
import { Extraction } from "./command";

test("as opções em duas colunas ou assinaladas conservam letra, ordem e texto", async () => {
  await using job = await Extraction.create();
  await job.run();
  const [first, second] = await job.result("marcas");

  for (const item of [first, second]) {
    expect(item.choices.map((v: { letter: string }) => v.letter)).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
  }

  const content = first.choices.map(
    (v: { content: { text: string }[] }) => v.content[0]?.text,
  );
  expect(content).toEqual(["Um.", "Dois.", "Três.", "Quatro.", "Cinco."]);
  expect(first.officialAnswer).toBe("A/D");
  expect(first.issues).not.toContain("Gabarito sem alternativa correspondente.");
  expect(second.choices[4].content[0].text).toBe("Duas.");
  expect(second.officialAnswer).toBe("E");
});

test("letras soltas ou repetidas no gabarito aguardam conferência", async () => {
  await using job = await Extraction.create();
  await paper(job.path, "letras", [["Questão Gabarito", "01 D A", "02 E/E"]]);
  const selection = [{ id: "marcas", pdf: "marcas.pdf", key: "letras.pdf" }];
  await Bun.write(join(job.path, "lote.json"), JSON.stringify(selection));
  await job.run();
  const rows = await job.result("marcas");

  expect(rows.map((row) => row.officialAnswer)).toEqual([null, null]);
});

test("numerações duplas ou repetidas aguardam identificação da variante", async () => {
  await using job = await Extraction.create();
  await job.run();
  const items = await job.result("variantes");

  expect(items.map((item) => item.label)).toEqual(["01/07", "02", "2"]);

  for (const item of items) {
    expect(item.sourceKey).toBeUndefined();
    expect(item.officialAnswer).toBeNull();
    expect(item.issues.join(" ")).toContain("Numeração");
  }
});
