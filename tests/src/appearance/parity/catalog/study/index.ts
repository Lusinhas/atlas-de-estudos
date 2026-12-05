import type { CatalogPage, ReadCatalog } from "~/appearance/parity/catalog";
import { outline, published } from "./course";
import { material } from "./material";

const areas = ["linguagens", "humanas", "natureza"];

export async function studyCases(read: ReadCatalog): Promise<CatalogPage[]> {
  const catalog = await read("/api/lessons?pageSize=1");
  const courses = await Promise.all(
    areas.map((area) => pages(read, area, published(catalog, area))),
  );

  return courses.flat();
}

async function pages(read: ReadCatalog, area: string, slug: string) {
  const course = outline(await read(`/api/courses/${slug}`), area, slug);
  const path = `/aulas/${slug}`;
  const lesson = material(
    await read(`/api/lessons/${slug}/${course.lesson}`),
    slug,
    course.lesson,
  );

  return [
    {
      name: `curso-${area}`,
      path,
      regions: [
        { name: "titulo", selector: "main h1:visible", expected: course.title },
        {
          name: "etapa",
          selector: `main details summary:visible >> nth=${course.index}`,
          expected: course.stage,
        },
      ],
    },
    {
      name: `aula-${area}`,
      path: `${path}/${course.lesson}`,
      regions: [
        { name: "titulo", selector: "main h1:visible", expected: lesson.title },
        {
          name: "titulo-capitulo",
          selector: "main article h2:visible >> nth=0",
          expected: lesson.chapter,
        },
        {
          name: "leitura",
          selector: "main article p:visible >> nth=0",
          expected: lesson.opening,
        },
      ],
    },
  ];
}
