import { expect, test } from "bun:test";
import {
  type BankExampleDto,
  bankExampleDtoSchema,
  type FormulaGuideDto,
  formulaGuideDtoSchema,
  fractionModelDtoSchema,
  lessonStudyDtoSchema,
} from "../../src";

const study = { examples: [], guided: null, concept: null, unit: null };
const fraction = { selected: 2, total: 3, caption: "Duas partes de três." };
const guide: FormulaGuideDto = {
  idea: "Compare os lados do quadrado.",
  equations: ["A = l^2"],
  symbols: [["l", "Lado do quadrado"]],
  notes: ["Todos os lados medem o mesmo comprimento."],
};
const example = {
  prompt: "Qual é a área de um quadrado de lado 5 cm?",
  method: "Multiplique o lado por ele mesmo.",
  steps: ["A = 5^2"],
  notes: ["A unidade resultante é o centímetro quadrado."],
  answer: "25 cm²",
};
const figure = {
  file: "quadrado.webp",
  assetKey: "matematica/quadrado.webp",
  width: 320,
  height: 240,
  alt: "Quadrado de lado 5 cm",
  caption: "A área é o produto dos lados.",
  author: "Atlas",
  source: ["Modelo de área", "https://example.org/area"] as [string, string],
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  edition: "Figura adaptada.",
};

test("o estudo preserva a equivalência, o exemplo e os créditos da figura", () => {
  const equivalent = { selected: 4, total: 6, caption: "Quatro partes de seis." };
  const document = {
    ...study,
    fractionModel: { ...fraction, equivalent },
    formulaGuide: { ...guide, example: { ...example, figure } },
  };

  expect(lessonStudyDtoSchema.parse(document)).toEqual(document);
});

test("o estudo aceita versões anteriores e guias sem exemplo ou ilustração", () => {
  expect(lessonStudyDtoSchema.parse(study)).toEqual(study);
  expect(fractionModelDtoSchema.parse(fraction)).toEqual(fraction);
  expect(formulaGuideDtoSchema.parse(guide)).toEqual(guide);
  expect(formulaGuideDtoSchema.parse({ ...guide, example }).example).toEqual(example);
});

test("a aula preserva a identificação e o foco de uma questão do banco", () => {
  const bankExample: BankExampleDto = {
    questionId: "fd7ca580-f03b-42df-92ee-dbb0939e6adb",
    board: "Fuvest",
    year: 2024,
    number: 37,
    focus: "Identifique a unidade usada no eixo vertical.",
  };
  const document = { ...study, bankExamples: [bankExample] };
  const invalid = { ...bankExample, questionId: "" };

  expect(lessonStudyDtoSchema.parse(document)).toEqual(document);
  expect(bankExampleDtoSchema.safeParse(invalid).success).toBe(false);
});

test("a fração principal e a equivalente validam o número de partes", () => {
  const invalid = { ...fraction, selected: 4 };

  expect(fractionModelDtoSchema.safeParse(invalid).success).toBe(false);
  expect(
    fractionModelDtoSchema.safeParse({ ...fraction, equivalent: invalid }).success,
  ).toBe(false);
  expect(fractionModelDtoSchema.safeParse({ ...fraction, total: 0 }).success).toBe(
    false,
  );
});

test("a fonte externa de uma figura precisa de endereço HTTP ou HTTPS", () => {
  const invalid = { ...figure, source: ["Modelo", "data:text/html,erro"] };
  const document = { ...guide, example: { ...example, figure: invalid } };

  expect(formulaGuideDtoSchema.safeParse(document).success).toBe(false);
});
