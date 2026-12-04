import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { paper } from "../documents";

test("a grade separa duas colunas de respostas para cada versão", async () => {
  await using job = await Extraction.create();
  const questions = [1, 2, 3].flatMap((n) => [
    `Questão ${n}`,
    "Qual letra foi sorteada?",
    "(A) A",
    "(B) B",
    "(C) C",
    "(D) D",
    "(E) E",
  ]);
  await paper(job.path, "perguntas", [questions]);
  await paper(job.path, "grade", [
    [
      [80, 730, "PROVA V"],
      [260, 730, "PROVA K"],
      [50, 700, "V 01‐ B"],
      [135, 700, "V 02‐ E"],
      [225, 700, "01‐A"],
      [310, 700, "02‐C"],
      [50, 680, "K 03‐ E"],
      [225, 680, "03‐B"],
    ],
  ]);
  const versions = ["V", "K", undefined];
  const jobs = versions.map((version) => ({
    id: version?.toLowerCase() ?? "indefinida",
    pdf: "perguntas.pdf",
    key: "grade.pdf",
    kind: "objective",
    version,
  }));
  await Bun.write(join(job.path, "lote.json"), JSON.stringify(jobs));
  await job.run();

  for (const [id, expected] of [
    ["v", ["B", "E", null]],
    ["k", ["A", "C", "B"]],
    ["indefinida", [null, null, null]],
  ] as const) {
    const results = await job.result(id);
    expect(results.map((q) => q.officialAnswer)).toEqual([...expected]);
  }
});

test("a grade associa respostas a números diferentes nas versões de um grupo", async () => {
  await using job = await Extraction.create();
  await paper(job.path, "perguntas", [
    [
      "Questão 1",
      "Escolha a cor.",
      "a) Azul.",
      "b) Verde.",
      "Questão 2",
      "Escolha a fruta.",
      "a) Manga.",
      "b) Uva.",
    ],
  ]);
  await paper(job.path, "grade", [
    [
      [40, 730, "RESPOSTA"],
      [165, 730, "GRUPO"],
      [265, 730, "GRUPO"],
      [180, 710, "V"],
      [280, 710, "K"],
      [60, 690, "A"],
      [180, 690, "01"],
      [280, 690, "02"],
      [60, 670, "B"],
      [180, 670, "02"],
      [280, 670, "01"],
    ],
  ]);
  const jobs = ["V", "K", undefined].map((version) => ({
    id: version?.toLowerCase() ?? "nenhuma",
    pdf: "perguntas.pdf",
    key: "grade.pdf",
    version,
    kind: "objective",
    expected: 2,
  }));

  await Bun.write(join(job.path, "lote.json"), JSON.stringify(jobs));
  await job.run();
  const values = async (id: string) =>
    (await job.result(id)).map((item) => item.officialAnswer);

  expect(await values("v")).toEqual(["A", "B"]);
  expect(await values("k")).toEqual(["B", "A"]);
  expect(await values("nenhuma")).toEqual([null, null]);
});
