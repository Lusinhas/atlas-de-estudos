import { expect, test } from "bun:test";
import type { FormulaGuideDto } from "@atlas/core";
import { formulaGuide } from "../../src/preparation/output/formulas";

const asset = {
  key: "media/ondas.webp",
  caption: "Dois ciclos",
  alt: "Uma onda completa duas oscilações.",
  width: 200,
  height: 100,
};
const source: [string, string] = ["Gráfico da onda", "https://example.org/ondas"];
const figure = {
  alt: asset.alt,
  caption: asset.caption,
  width: asset.width,
  height: asset.height,
  file: "ondas.webp",
  author: "Nome da autora",
  source,
  license: "CC BY",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  edition: "Rótulos traduzidos.",
};
const guide: FormulaGuideDto = {
  idea: "Contar ciclos completos.",
  equations: ["f=1/T"],
  symbols: [["T", "Período"]],
  notes: ["Use o período em segundos."],
  example: {
    prompt: "Quanto tempo dura um ciclo?",
    method: "Compare dois picos sucessivos.",
    steps: ["T=4-2=2"],
    notes: ["Os picos estão separados por dois segundos."],
    answer: "Dois segundos.",
    figure,
  },
};

test("a figura da fórmula mantém autoria e aponta para o ativo da própria aula", () => {
  const matched = formulaGuide(guide, [asset]);

  expect(matched?.example?.figure).toEqual({ ...figure, assetKey: asset.key });
  expect(matched?.example?.notes).toEqual(guide.example?.notes);
});

test("uma figura sem ativo único conserva os dados editoriais originais", () => {
  const similar = { ...asset, key: "media/ciclos.webp" };

  expect(formulaGuide(guide, [asset, similar])).toEqual(guide);
  expect(formulaGuide(guide, [{ ...asset, width: 100 }])).toEqual(guide);
});
