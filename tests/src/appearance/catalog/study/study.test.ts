import { expect, test } from "bun:test";
import { outline, published } from "./course";
import { studyCases } from "./index";
import { material } from "./material";

const areas = ["linguagens", "humanas", "natureza"];

function catalog(revision: string) {
  const records = new Map<string, unknown>();
  const courses = areas.map((area) => {
    const slug = `curso-${area}-${revision}`;
    const course = { slug, area, title: area, count: 1, stageCount: 2 };
    const lesson = {
      urlSlug: `aula-${revision}`,
      title: `Leitura ${area}`,
      courseSlug: slug,
    };
    const stages = [
      { title: "Etapa sem aulas", lessons: [] },
      { title: `Etapa ${revision}`, lessons: [lesson] },
    ];
    const content = [
      { type: "heading", level: 2, text: `Capítulo ${revision}` },
      { type: "paragraph", text: `Parágrafo publicado em ${area}` },
    ];

    records.set(`/api/courses/${slug}`, { course, stages });
    records.set(`/api/lessons/${slug}/${lesson.urlSlug}`, {
      lesson: { ...lesson, course, content },
    });

    return course;
  });

  records.set("/api/lessons?pageSize=1", { facets: { courses } });
  return async (path: string) => records.get(path);
}

test("descobre as rotas e o conteúdo efetivamente publicados pelas três áreas", async () => {
  for (const revision of ["a", "b"]) {
    const pages = await studyCases(catalog(revision));
    expect(pages.map((page) => page.name)).toEqual(
      areas.flatMap((area) => [`curso-${area}`, `aula-${area}`]),
    );

    for (const [index, area] of areas.entries()) {
      const [course, lesson] = pages.slice(index * 2, index * 2 + 2);
      expect(course.path).toBe(`/aulas/curso-${area}-${revision}`);
      expect(course.regions[1].expected).toBe(`Etapa ${revision}`);
      expect(lesson.path).toBe(`${course.path}/aula-${revision}`);
      expect(lesson.regions.map((region) => region.expected)).toEqual([
        `Leitura ${area}`,
        `Capítulo ${revision}`,
        `Parágrafo publicado em ${area}`,
      ]);
    }
  }
});

test("indica a área ou o curso quando faltam aulas e etapas", async () => {
  await expect(studyCases(async () => ({ facets: { courses: [] } }))).rejects.toThrow(
    /Nenhum curso.*linguagens/,
  );
  expect(() =>
    outline({ course: { slug: "abc", area: "humanas" } }, "humanas", "abc"),
  ).toThrow(/abc não possui etapas/);
});

test("recusa caminhos externos, conteúdos de outro curso e aulas sem material", () => {
  const area = "natureza";
  const courses = [{ area, count: 1, stageCount: 1, slug: "../admin" }];
  expect(() => published({ facets: { courses } }, area)).toThrow(/slug inválido/);

  const lesson = { urlSlug: "aula", course: { slug: "abc" } };
  expect(() => material({ lesson }, "def", "aula")).toThrow(/não corresponde/);
  expect(() => material({ lesson }, "abc", "aula")).toThrow(/capítulo e um parágrafo/);
});
