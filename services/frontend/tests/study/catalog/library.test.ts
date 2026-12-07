import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Library } from "~/features/study/catalog";

const course = {
  id: "curso",
  slug: "matematica",
  title: "Matemática",
  area: "matematica",
  count: 2,
};

const data = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 24,
  facets: {
    areas: [{ area: "matematica", count: 2 }],
    courses: [course],
    kinds: [],
  },
};

function render(query: string) {
  const url = new URL(`/aulas${query}`, "https://atlas.test");

  return renderToStaticMarkup(createElement(Library, { url, data }));
}

test("a área escolhida troca o rótulo e a arte da abertura", () => {
  const html = render("?area=matematica");

  expect(html).toContain('<span class="eyebrow signal">Aulas · Matemática</span>');
  expect(html).toContain('<img src="/art/sections/area-matematica.webp" alt=""/>');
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
