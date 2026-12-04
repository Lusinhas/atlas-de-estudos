import { join } from "node:path";
import { paper } from "./paper";

export async function optionPaper(path: string) {
  await paper(path, "marcas", [
    [
      "Questão 01",
      "Qual termo completa a sequência?",
      [50, 680, "A ( ) Um."],
      [300, 680, "D ( ) Quatro."],
      [50, 660, "B ( ) Dois."],
      [300, 660, "E ( ) Cinco."],
      [50, 640, "C ( ) Três."],
      [50, 600, "Questão 02"],
      [50, 580, "Quantas vogais aparecem em pato?"],
      [50, 560, "A) Uma."],
      [50, 540, "B) Três."],
      [50, 520, "C) Quatro."],
      [50, 500, "D) Cinco."],
      [50, 480, "►E) Duas."],
    ],
  ]);
  await paper(path, "letras", [["Questão Gabarito", "01 D/A", "02 E"]]);
}

export async function ambiguousPaper(path: string) {
  const parts = [
    "01) A figura tem quatro lados.",
    "02) Duas diagonais se cruzam.",
    "04) Os lados são curvos.",
  ];
  await paper(path, "variantes", [
    [
      "Questão 01/07",
      "Considere um quadrado.",
      ...parts,
      "Questão 02",
      "Considere uma segunda figura.",
      ...parts,
      "Questão 2",
      "Examine a terceira figura.",
      ...parts,
    ],
  ]);
  const records = [1, 2, 7].map((number) => ({
    examSourceKey: "variantes",
    sourceKey: `documento-${number}`,
    number,
  }));
  await Bun.write(
    join(path, "catalogo.ndjson"),
    records.map((row) => JSON.stringify(row)).join("\n"),
  );
}
