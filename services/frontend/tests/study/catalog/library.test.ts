import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Library } from "~/features/study/catalog";
import type { Collection } from "~/features/study/course";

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

const data: Collection = {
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

function render(query: string, collection: Collection = data) {
  const url = new URL(`/aulas${query}`, "https://atlas.test");

  return renderToStaticMarkup(createElement(Library, { url, data: collection }));
}

function crowded(count = 3) {
  const slugs = ["algebra", "geometria", "estatistica"].slice(0, count);
  const extra = slugs.map((slug, index) => ({
    ...courses[0],
    id: slug,
    slug,
    title: `Curso ${index + 2}`,
  }));

  return { ...data, facets: { ...data.facets, courses: [...courses, ...extra] } };
}

function head(html: string) {
  return html.slice(html.indexOf("<header"), html.indexOf("</header>"));
}

test("a abertura mostra o ícone da seção e os totais da biblioteca", () => {
  const html = render("?area=matematica");
  const band = head(html);

  expect(band).not.toContain('class="eyebrow');
  expect(band).toContain('data-scene="stack"');
  expect(band).toContain(
    "<span><strong>2</strong> cursos</span><span><strong>3</strong> aulas</span>",
  );
  expect(band).toBe(head(render("")));
});

test("cada área vira uma prateleira de cartões de curso com o progresso em ilha", () => {
  const html = render("");

  expect(html).not.toContain("Explorar por área");
  expect(html).toContain('<section class="st-shelf"');
  expect(html).toContain(
    'Matemática</h2><span class="st-shelf-count"><b>1</b> curso</span>',
  );
  expect(html).toContain('<article class="sheet st-card">');
  expect(html).toContain('<a href="/aulas/matematica">Matemática</a></h3>');
  expect(html).toContain("Frações, proporções e probabilidade.");
  expect(html).toContain('<span class="meta st-card-counts">');
  expect(html).toContain("<b>2</b> etapas");
  expect(html).toContain("<b>2</b> aulas");
  expect(html).toContain('data-variant="glyph"');
  expect(html).toContain('data-island="course-progress"');
  expect(html).toContain('data-island-props="{&quot;slug&quot;:&quot;matematica&quot;');
  expect(html).not.toContain("Ver todos");
});

test("Ver todos aparece só quando a área tem mais cursos que a prateleira", () => {
  const html = render("", crowded());
  const scoped = render("?area=matematica", crowded());
  const cards = (markup: string) => markup.split('class="sheet st-card"').length - 1;

  expect(html).toContain(
    '<a class="button small st-more" href="/aulas?area=matematica">',
  );
  expect(html).toContain(
    'Ver todos<span class="visually-hidden"> os cursos de Matemática</span>',
  );
  expect(cards(html)).toBe(4);
  expect(scoped).not.toContain("Ver todos");
  expect(cards(scoped)).toBe(4);
});

test("as prateleiras informam o tamanho para ficar lado a lado quando cabem", () => {
  const small = render("");
  const three = render("", crowded(2));
  const four = render("", crowded());

  expect(small).toContain('<section class="st-shelf" data-size="1"');
  expect(small).not.toContain("Ver todos");
  expect(three).toContain('<section class="st-shelf" data-size="3"');
  expect(three).toContain('href="/aulas?area=matematica">Ver todos');
  expect(four).toContain('<section class="st-shelf" data-size="4"');
  expect(render("?area=matematica")).toContain('data-scoped="true"');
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

test("a busca mostra aulas em linhas com o curso em etiqueta quando a lista mistura cursos", () => {
  const lesson = (id: string, course: (typeof courses)[number], minutes: number) => ({
    id,
    slug: id,
    urlSlug: id,
    title: `Aula ${id}`,
    readingMinutes: minutes,
    course,
  });
  const found = {
    ...data,
    items: [lesson("escala", courses[0], 4), lesson("forca", courses[1], 0)],
    total: 2,
  };
  const html = render("?busca=a", found);

  expect(html).toContain("Resultados para “a”");
  expect(html).toContain('<ul class="pr-list st-rows" aria-label="Aulas encontradas">');
  expect(html).toContain('<span class="tag st-course-tag">');
  expect(html).toContain('data-variant="glyph"');
  expect(html).toContain('<time dateTime="PT4M">4\u00a0min</time>');
  expect(html).not.toContain("Ler aula");
  expect(html).not.toContain('class="sheet st-card"');
});

test("uma chave herdada no parâmetro de área equivale a uma área desconhecida", () => {
  const unknown = render("?area=desconhecida");

  expect(unknown).toContain('data-scene="stack"');
  expect(unknown).toContain("<h3>Nenhum curso encontrado</h3>");
  expect(unknown).toContain("Escolha outra área ou veja todas as áreas.");

  for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    expect(render(`?area=${key}`)).toBe(unknown);
  }
});
