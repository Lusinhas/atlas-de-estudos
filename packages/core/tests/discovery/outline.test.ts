import { expect, test } from "bun:test";
import {
  type CourseOutlineDto,
  courseOutlineDtoSchema,
  lessonDetailDtoSchema,
  lessonListDtoSchema,
} from "../../src";

const course: CourseOutlineDto["course"] = {
  id: "9cdd4d94-baa4-416e-9048-9cc915f65fec",
  slug: "matematica",
  title: "Matemática",
  area: "matematica",
  description: "Estude matemática.",
};
const reading: CourseOutlineDto["complements"][number] = {
  id: "cc9ac842-2072-491a-8bd5-d295c57364d5",
  slug: "matematica--fracoes",
  title: "Frações",
  courseSlug: course.slug,
  urlSlug: "fracoes",
  kind: "base",
  readingMinutes: 12,
  module: {
    id: "6599e31b-9fa3-4c49-97a8-ee169567cccc",
    slug: "numeros",
    title: "Números",
  },
};

test("a etapa preserva o vínculo com a trilha e a URL de leitura", () => {
  const stage = {
    id: "d244fe07-fd0d-4d97-9f98-bce329817a57",
    title: "Frações e proporções",
    slug: "fracoes-e-proporcoes",
    trackSlug: course.slug,
    description: "Das frações às razões.",
    position: 0,
    lessons: [reading],
  };
  const outline = { course, stages: [stage], complements: [] };

  expect(courseOutlineDtoSchema.parse(outline)).toEqual(outline);
});

test("sem etapas, as aulas complementares conservam o módulo e o endereço", () => {
  const outline = { course, stages: [], complements: [reading] };

  expect(courseOutlineDtoSchema.parse(outline)).toEqual(outline);
});

test("a faceta preserva a contagem das etapas e aceita respostas anteriores", () => {
  const facet = { ...course, position: 0, count: 1 };
  const page = { page: 1, pageSize: 10, total: 0, items: [] };
  const groups = { areas: [], kinds: [] };

  for (const entry of [facet, { ...facet, stageCount: 2 }]) {
    const list = { ...page, facets: { ...groups, courses: [entry] } };

    expect(lessonListDtoSchema.parse(list).facets.courses).toEqual([entry]);
  }
});

test("o leitor distingue a etapa curricular de uma aula complementar", () => {
  const lesson = {
    ...reading,
    course,
    excerpt: "",
    position: 0,
    subtitle: null,
    publishedAt: null,
    cover: null,
    content: [],
  };
  const detail = { lesson, previous: null, next: null, assets: [] };
  const stage = { ...reading.module, position: 0, trackSlug: course.slug };

  expect(lessonDetailDtoSchema.parse({ ...detail, stage }).stage).toEqual(stage);
  expect(lessonDetailDtoSchema.parse({ ...detail, stage: null }).stage).toBeNull();
  expect(lessonDetailDtoSchema.parse(detail).stage).toBeUndefined();
});
