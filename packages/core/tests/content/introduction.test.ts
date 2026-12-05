import { expect, test } from "bun:test";
import {
  lessonDetailDtoSchema,
  lessonIntroductionDtoSchema,
  lessonStudyDtoSchema,
} from "../../src";

const common = {
  id: "7d2f9167-26d2-4d5e-b9e8-7a84178db69f",
  slug: "leitura",
  title: "Leitura",
};
const study = { examples: [], guided: null, concept: null, unit: null };
const paragraph = { type: "paragraph", text: "Uma linha.\n\nOutra linha." };
const lesson = {
  ...common,
  kind: "base",
  module: common,
  course: { ...common, area: "linguagens" },
  urlSlug: common.slug,
  position: 1,
  readingMinutes: 3,
  excerpt: "",
  cover: null,
  publishedAt: null,
  subtitle: null,
  content: [
    { type: "heading", level: 2, text: "Abertura" },
    paragraph,
    { type: "heading", level: 3, text: "Um tópico" },
    paragraph,
    paragraph,
    paragraph,
  ],
};

function detail(introduction: unknown) {
  return {
    lesson,
    study: { ...study, introduction },
    assets: [],
    previous: null,
    next: null,
  };
}

test("cada tópico sem título começa no índice absoluto de seu parágrafo", () => {
  const introduction = { start: 0, end: 6, breaks: [4, 5] };
  const result = lessonDetailDtoSchema.parse(detail(introduction));

  expect(result.study?.introduction).toEqual(introduction);
  expect(result.lesson.content[4]).toMatchObject(paragraph);
});

test("o intervalo e as quebras podem ser omitidos nos estudos históricos", () => {
  const introduction = { start: 0, end: 4 };

  expect(lessonStudyDtoSchema.parse(study)).toEqual(study);
  expect(lessonDetailDtoSchema.parse(detail(introduction)).study?.introduction).toEqual(
    introduction,
  );
});

test("início, fim e quebras respeitam os limites e a ordem dos blocos", () => {
  const invalid = [
    { start: -1, end: 6 },
    { start: 2, end: 2 },
    { start: 1, end: 5, breaks: [1] },
    { start: 1, end: 5, breaks: [5] },
    { start: 0, end: 6, breaks: [4, 3] },
    { start: 0, end: 6, breaks: [4, 4] },
    { start: 0, end: 6, breaks: [4.5] },
  ];

  for (const range of invalid) {
    expect(lessonIntroductionDtoSchema.safeParse(range).success).toBe(false);
  }

  expect(lessonDetailDtoSchema.safeParse(detail({ start: 0, end: 7 })).success).toBe(
    false,
  );
  const heading = { start: 0, end: 6, breaks: [2] };
  expect(lessonDetailDtoSchema.safeParse(detail(heading)).success).toBe(false);
});
