import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Lesson } from "~/features/lesson/publication";
import { Library } from "~/features/study/catalog";
import type { Collection, Course } from "~/features/study/course";
import { Curriculum } from "~/features/study/curriculum";

export const origin = "https://atlas.test";

export function course(slug: string, title: string, readingMinutes: number): Course {
  return {
    id: slug,
    slug,
    title,
    area: "matematica",
    count: 2,
    stageCount: 1,
    readingMinutes,
    icon: null,
    category: null,
  };
}

export function lesson(slug: string, readingMinutes: number): Lesson {
  return { id: slug, slug, urlSlug: slug, title: `Aula ${slug}`, readingMinutes };
}

export function library(courses: Course[]) {
  const data: Collection = {
    items: [],
    total: 0,
    page: 1,
    pageSize: 24,
    facets: {
      areas: [{ area: "matematica", name: "Matemática", count: 4 }],
      courses,
      kinds: [{ kind: "base", count: 4 }],
    },
  };
  const url = new URL("/aulas", origin);

  return renderToStaticMarkup(createElement(Library, { url, data }));
}

export function heading(subject: Course) {
  const stage = {
    id: "etapa",
    slug: "etapa",
    title: "Etapa",
    position: 1,
    lessons: [lesson("primeira", 3), lesson("segunda", 4)],
  };
  const url = new URL(`/aulas/${subject.slug}`, origin);
  const data = { course: subject, stages: [stage], complements: [] };
  const html = renderToStaticMarkup(createElement(Curriculum, { url, data }));
  const start = html.indexOf('<header class="masthead"');

  return html.slice(start, html.indexOf("</header>", start));
}

export function card(html: string, title: string) {
  const opening = '<article class="sheet st-card">';
  const start = html.lastIndexOf(opening, html.indexOf(title));

  return html.slice(start, html.indexOf("</article>", start));
}
