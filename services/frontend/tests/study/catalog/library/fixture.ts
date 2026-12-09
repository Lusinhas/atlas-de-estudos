import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Library } from "~/features/study/catalog";
import type { Collection } from "~/features/study/course";

export const category = {
  slug: "matematica",
  name: "Matemática",
  icon: { kind: "preset", name: "calculator" },
} as const;

export const nature = {
  slug: "natureza",
  name: "Ciências da Natureza",
  icon: { kind: "preset", name: "flask" },
} as const;

export const courses = [
  {
    id: "curso",
    slug: "matematica",
    title: "Matemática",
    description: "Frações, proporções e probabilidade.",
    area: "matematica",
    count: 2,
    stageCount: 2,
    icon: null,
    category,
  },
  {
    id: "fisica",
    slug: "fisica",
    title: "Física",
    area: "natureza",
    count: 1,
    icon: null,
    category: nature,
  },
];

export const data: Collection = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 24,
  facets: {
    areas: [
      { area: "matematica", name: "Matemática", icon: category.icon, count: 2 },
      { area: "natureza", name: "Ciências da Natureza", icon: nature.icon, count: 1 },
    ],
    courses,
    kinds: [{ kind: "base", count: 3 }],
  },
};

export function render(query: string, collection: Collection = data) {
  const url = new URL(`/aulas${query}`, "https://atlas.test");

  return renderToStaticMarkup(createElement(Library, { url, data: collection }));
}

export function crowded(count = 3) {
  const slugs = ["algebra", "geometria", "estatistica"].slice(0, count);
  const extra = slugs.map((slug, index) => ({
    ...courses[0],
    id: slug,
    slug,
    title: `Curso ${index + 2}`,
  }));

  return { ...data, facets: { ...data.facets, courses: [...courses, ...extra] } };
}

export function head(html: string) {
  return html.slice(html.indexOf("<header"), html.indexOf("</header>"));
}
