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

  expect(band).toContain('<span class="eyebrow signal">Matemática</span>');
  expect(band).toContain('<div class="masthead-art" aria-hidden="true">');
  expect(band).toContain('data-emblem="calculator" data-size="64"');
  expect(band).not.toContain("/art/");
  expect(html).toContain('<a class="chip" aria-current="true" href="/aulas">');
});

test("sem área escolhida, a abertura mostra o ícone da biblioteca sem rótulo de área", () => {
  const html = render("");

  expect(html).not.toContain('class="eyebrow signal"');
  expect(html).toContain('data-scene="stack"');
  expect(html).not.toContain("/art/");
  expect(html).toContain('<a class="chip" aria-current="true" href="/aulas">');
});

test("uma chave herdada no parâmetro de área equivale a uma área desconhecida", () => {
  const unknown = render("?area=desconhecida");

  expect(unknown).not.toContain('class="eyebrow signal"');
  expect(unknown).toContain('data-scene="stack"');
  expect(unknown).toContain("Nenhum curso encontrado nesta seleção.");

  for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    expect(render(`?area=${key}`)).toBe(unknown);
  }
});
