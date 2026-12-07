import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Library } from "~/features/study/catalog";

const category = {
  slug: "matematica",
  name: "Matemática",
  icon: { kind: "preset", name: "calculator" },
} as const;

const course = {
  id: "curso",
  slug: "matematica",
  title: "Matemática",
  area: "matematica",
  count: 2,
  icon: null,
  category,
};

const data = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 24,
  facets: {
    areas: [{ area: "matematica", name: "Matemática", icon: category.icon, count: 2 }],
    courses: [course],
    kinds: [],
  },
};

function render(query: string) {
  const url = new URL(`/aulas${query}`, "https://atlas.test");

  return renderToStaticMarkup(createElement(Library, { url, data }));
}

test("a área escolhida troca o rótulo e a arte da abertura pela categoria", () => {
  const html = render("?area=matematica");
  const band = html.slice(html.indexOf("<header"), html.indexOf("</header>"));

  expect(band).toContain('<span class="eyebrow signal">Aulas · Matemática</span>');
  expect(band).toContain('<div class="masthead-art" aria-hidden="true">');
  expect(band).toContain('data-emblem="calculator" data-size="128"');
  expect(band).not.toContain("/art/sections/");
});

test("sem área escolhida, a abertura mantém a arte da biblioteca", () => {
  const html = render("");

  expect(html).toContain('<span class="eyebrow signal">Aulas</span>');
  expect(html).toContain('<img src="/art/sections/library.png" alt=""/>');
});

test("uma chave herdada no parâmetro de área equivale a uma área desconhecida", () => {
  const unknown = render("?area=desconhecida");

  expect(unknown).toContain('<span class="eyebrow signal">Aulas</span>');
  expect(unknown).toContain('<img src="/art/sections/library.png" alt=""/>');
  expect(unknown).toContain("Nenhum curso encontrado nesta seleção.");

  for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    expect(render(`?area=${key}`)).toBe(unknown);
  }
});
