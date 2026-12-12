import { expect, test } from "bun:test";
import type { Lesson } from "~/features/lesson/publication";
import { type CourseData, expandCourse } from "~/features/study/course";

const category = { slug: "matematica", name: "Matemática", icon: null };
const course = {
  id: "curso",
  slug: "matematica",
  title: "Matemática",
  area: "matematica",
  description: "Curso",
  icon: null,
  category,
};
const unit = { id: "unidade", slug: "medidas", title: "Medidas" };
const other = { ...course, id: "outro", slug: "fisica", title: "Física" };
const lesson = (id: string, extra: object) =>
  ({ id, slug: id, urlSlug: id, title: id, readingMinutes: 4, ...extra }) as Lesson;

test("cada aula recebe de volta o curso da página e a unidade listada uma vez", () => {
  const data: CourseData = {
    course,
    modules: [unit],
    stages: [{ id: "etapa", lessons: [lesson("primeira", { moduleId: "unidade" })] }],
    complements: [lesson("extra", { moduleId: "unidade", course: other })],
  } as CourseData;
  const { stages, complements } = expandCourse(data);
  const summary = {
    id: "curso",
    slug: "matematica",
    title: "Matemática",
    area: "matematica",
    icon: null,
    category,
  };

  expect(stages[0].lessons?.[0]).toEqual(
    lesson("primeira", { course: summary, module: unit }),
  );
  expect(complements[0]).toEqual(lesson("extra", { course: other, module: unit }));
});

test("a grade sem unidades separadas conserva a unidade de cada aula", () => {
  const data = {
    course,
    stages: [],
    complements: [lesson("extra", { module: unit })],
  } as unknown as CourseData;

  expect(expandCourse(data).complements[0].module).toEqual(unit);
});
