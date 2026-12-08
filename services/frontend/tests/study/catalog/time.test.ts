import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Lesson } from "~/features/reading/publication";
import { Library } from "~/features/study/catalog";
import { type Collection, type Course, duration } from "~/features/study/course";
import { Curriculum } from "~/features/study/curriculum";

const origin = "https://atlas.test";

function course(slug: string, title: string, readingMinutes: number): Course {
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

function lesson(slug: string, readingMinutes: number): Lesson {
  return { id: slug, slug, urlSlug: slug, title: `Aula ${slug}`, readingMinutes };
}

function library(courses: Course[]) {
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

function heading(subject: Course) {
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

function card(html: string, title: string) {
  const opening = '<article class="sheet st-card">';
  const start = html.lastIndexOf(opening, html.indexOf(title));

  return html.slice(start, html.indexOf("</article>", start));
}

test("o tempo de leitura fica em minutos até uma hora e depois em horas", () => {
  expect(duration(1)).toBe("1 min");
  expect(duration(45)).toBe("45 min");
  expect(duration(59)).toBe("59 min");
  expect(duration(60)).toBe("1h");
  expect(duration(65)).toBe("1h05");
  expect(duration(80)).toBe("1h20");
  expect(duration(125)).toBe("2h05");
  expect(duration(600)).toBe("10h");
});

test("o cartão do curso mostra o tempo de leitura com relógio e esconde o zero", () => {
  const html = library([
    course("matematica", "Matemática", 80),
    course("fisica", "Física", 0),
  ]);
  const timed = card(html, ">Matemática</a>");

  expect(timed).toContain('<span class="meta st-card-counts">');
  expect(timed).toContain("<b>1</b> etapa");
  expect(timed).toContain('<span class="st-time">');
  expect(timed).toContain('<time dateTime="PT80M">1h20</time>');
  expect(timed.indexOf("st-time")).toBeGreaterThan(timed.indexOf("<b>2</b> aulas"));
  expect(card(html, ">Física</a>")).not.toContain("<time");
});

test("o cabeçalho do curso usa o total da API e omite a leitura sem tempo", () => {
  const timed = heading(course("matematica", "Matemática", 80));
  const short = heading(course("geometria", "Geometria", 45));
  const empty = heading(course("fisica", "Física", 0));

  expect(timed).toContain("<span>Leitura: <strong>1h20</strong></span>");
  expect(timed).not.toContain("7 min");
  expect(short).toContain("<span>Leitura: <strong>45 min</strong></span>");
  expect(empty).toContain("<span>Aulas: <strong>2</strong></span>");
  expect(empty).not.toContain("Leitura:");
});
