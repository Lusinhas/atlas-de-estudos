import { expect, test } from "bun:test";
import { searchResultDtoSchema } from "../../src";

const institution = { name: "Fuvest", shortName: "Fuvest", slug: "fuvest" };
const hit = {
  id: "d9fcc860-a8a5-43cc-a956-5068ccbf39b8",
  subject: null,
  kind: "objetiva",
  difficulty: null,
  hasSolution: true,
  statementPreview: "Observe as figuras.",
  exam: { phase: "Primeira fase", year: 2016, institution },
};
const result = { query: "Fuvest 2016", questions: [hit], essays: [], lessons: [] };

test("a busca preserva a intenção reconhecida pela API e o número da questão", () => {
  const questions = [{ ...hit, number: 73 }];
  const parsed = searchResultDtoSchema.parse({
    ...result,
    intent: "questions",
    questions,
  });

  expect(parsed.intent).toBe("questions");
  expect(parsed.questions[0]?.number).toBe(73);
});

test("a busca preserva as estratégias de prova em sua própria coleção", () => {
  const strategy = {
    id: "1804db60-b54e-4b37-aae3-40f0f94d46d6",
    slug: "estrategias--tempo-de-prova",
    title: "Como distribuir o tempo de prova",
    courseSlug: "estrategias",
    urlSlug: "tempo-de-prova",
    subtitle: null,
    readingMinutes: 4,
  };

  const parsed = searchResultDtoSchema.parse({ ...result, strategies: [strategy] });

  expect(parsed.strategies).toEqual([strategy]);
  expect(parsed.lessons).toEqual([]);
});

test("a busca aceita respostas antigas de questões, aulas e redações", () => {
  const parsed = searchResultDtoSchema.parse(result);

  expect(parsed.intent).toBeUndefined();
  expect(parsed.strategies).toBeUndefined();
  expect(parsed.questions[0]?.number).toBeUndefined();
});

test("o contrato rejeita intenção desconhecida ou número fracionário", () => {
  const invalid = { ...result, questions: [{ ...hit, number: 1.5 }] };

  expect(searchResultDtoSchema.safeParse({ ...result, intent: "outra" }).success).toBe(
    false,
  );
  expect(searchResultDtoSchema.safeParse(invalid).success).toBe(false);
});
