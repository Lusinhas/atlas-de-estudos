import { expect, test } from "bun:test";
import {
  type FormulaRelationDto,
  formulaRelationDtoSchema,
  lessonStudyDtoSchema,
} from "../../src";

const relation = {
  tex: "P = E / t",
  spoken: "A potência é a energia dividida pelo intervalo de tempo.",
  terms: [
    ["P", "potência, em watts"],
    ["E", "energia, em joules"],
    ["t", "intervalo de tempo, em segundos"],
  ],
  interpretation: "Em dois segundos, uma lâmpada de 5 W consome 10 J.",
} satisfies Omit<FormulaRelationDto, "sources">;
const study = { examples: [], guided: null, concept: null, unit: null };

test("a relação mantém a fórmula, a leitura, os termos e as fontes na aula", () => {
  const document = {
    ...study,
    formulaRelation: {
      ...relation,
      sources: [["Aula de física", "https://example.org"]],
    },
  };

  expect(lessonStudyDtoSchema.parse(document)).toMatchObject(document);
});

test("a relação é opcional e as fontes omitidas resultam em uma lista vazia", () => {
  expect(lessonStudyDtoSchema.parse(study)).toEqual(study);
  expect(formulaRelationDtoSchema.parse(relation)).toEqual({
    ...relation,
    sources: [],
  });
});

test("as referências e os termos exigem pares válidos", () => {
  const badLink = { ...relation, sources: [["Aula", "data:text/html,conteudo"]] };
  const badTerm = { ...relation, terms: [["P"]] };

  expect(formulaRelationDtoSchema.safeParse(badLink).success).toBe(false);
  expect(formulaRelationDtoSchema.safeParse(badTerm).success).toBe(false);
});
