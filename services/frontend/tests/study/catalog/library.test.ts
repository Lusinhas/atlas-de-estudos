import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Library } from "~/features/study/catalog";

const category = {
  slug: "matematica",
  name: "Matemática",
  icon: { kind: "preset", name: "calculator" },
} as const;

const nature = {
  slug: "natureza",
  name: "Ciências da Natureza",
  icon: { kind: "preset", name: "flask" },
} as const;

const courses = [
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

const data = {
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

function render(query: string) {
  const url = new URL(`/aulas${query}`, "https://atlas.test");

  return renderToStaticMarkup(createElement(Library, { url, data }));
}

function head(html: string) {
  return html.slice(html.indexOf("<header"), html.indexOf("</header>"));
}

test("a abertura mostra o ícone da seção e os totais da biblioteca", () => {
  const html = render("?area=matematica");
  const band = head(html);

  expect(band).not.toContain('class="eyebrow');
  expect(band).toContain('data-scene="stack"');
  expect(band).toContain("<span>2 cursos</span><span>3 aulas</span>");
  expect(band).toBe(head(render("")));
});

test("sem área escolhida, as áreas aparecem como atalhos com os totais", () => {
  const html = render("");

  expect(html).toContain("Explorar por área");
  expect(html).toContain('href="/aulas?area=natureza"');
  expect(html).toContain('data-emblem="flask" data-size="44"');
  expect(html).toContain("<span>1 curso</span><span>1 aula</span>");
  expect(render("?area=matematica")).not.toContain("Explorar por área");
});

test("a área vira o primeiro filtro da barra e os formatos usam nomes claros", () => {
  const html = render("?area=matematica");

  expect(html).toContain('data-filter-bar="aulas"');
  expect(html.indexOf('popoverTarget="aulas-area"')).toBeLessThan(
    html.indexOf('popoverTarget="aulas-curso"'),
  );
  expect(html).toContain("Área: <strong>Matemática</strong>");
  expect(html).toContain('aria-label="Remover filtro Área"');
  expect(html).toContain(">Aulas<");
  expect(html).not.toContain("Aula base");
  expect(html).not.toContain('class="strip');
});

test("o único curso com o nome da área vira a própria caixa da área", () => {
  const html = render("?area=matematica");
  const other = render("?area=natureza");

  expect(html).toContain('class="sheet st-shelf st-solo"');
  expect(html).toContain('<a href="/aulas/matematica">Matemática</a></h2>');
  expect(html).toContain(
    '<p class="st-solo-body">Frações, proporções e probabilidade.</p>',
  );
  expect(html).not.toContain('class="st-items"');
  expect(html).not.toContain("<p>1 curso</p>");
  expect(other).not.toContain("st-solo");
  expect(other).toContain('<a href="/aulas/fisica">Física</a></h3>');
});

test("uma chave herdada no parâmetro de área equivale a uma área desconhecida", () => {
  const unknown = render("?area=desconhecida");

  expect(unknown).toContain('data-scene="stack"');
  expect(unknown).toContain("Nenhum curso encontrado nesta seleção.");

  for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    expect(render(`?area=${key}`)).toBe(unknown);
  }
});
