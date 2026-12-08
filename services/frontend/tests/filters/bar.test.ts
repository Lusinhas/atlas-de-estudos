import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Facet, FilterBar, type FilterBarProps } from "~/ui/filters";

const subjects = Array.from({ length: 9 }, (_, index) => ({
  value: `disciplina-${index}`,
  label: `Disciplina ${index}`,
}));
const facets: Facet[] = [
  {
    name: "area",
    label: "Área",
    options: [{ value: "matematica", label: "Matemática", count: 3 }],
  },
  { name: "curso", label: "Disciplina", options: subjects },
  { name: "ordem", label: "Ordem", more: true, options: [] },
];

function render(search: string, extra: Partial<FilterBarProps> = {}) {
  const props: FilterBarProps = {
    id: "aulas",
    action: "/aulas",
    url: new URL(`https://atlas.test/aulas${search}`),
    placeholder: "Tema ou título da aula",
    facets,
    ...extra,
  };

  return renderToStaticMarkup(createElement(FilterBar, props));
}

test("abre cada filtro num menu de links e dispensa o botão de busca", () => {
  const html = render("?busca=funcao");

  expect(html).toContain('name="busca"');
  expect(html).toContain('value="funcao"');
  expect(html).not.toContain('type="submit" class="button primary">Buscar');
  expect(html).toContain('popoverTarget="aulas-area"');
  expect(html).toContain('href="/aulas?busca=funcao&amp;area=matematica"');
  expect(html).toContain('data-clear="active"');
});

test("mostra o valor escolhido, o botão de remover e a escolha marcada", () => {
  const html = render("?area=matematica");

  expect(html).toContain("Área: <strong>Matemática</strong>");
  expect(html).toContain('aria-label="Remover filtro Área"');
  expect(html).toMatch(/aria-current="true"[^>]*><svg[\s\S]*?Matemática/);
  expect(html).toContain('name="area" checked="" value="matematica"');
  expect(html).toContain("Filtros (1)");
});

test("oferece busca nas listas longas e reúne os filtros extras", () => {
  const html = render("", { more: createElement("span", null, "extra") });

  expect(html).toContain('placeholder="Buscar disciplina"');
  expect(html).toContain("Mais filtros");
  expect(html).toContain('data-more=""');
  expect(html).toContain('data-clear="empty"');
  expect(html).toContain("extra");
});

test("guarda o total só para o anúncio e separa a ação de limpar", () => {
  const html = render("?area=matematica", { total: "12 aulas" });

  expect(html).toContain('<span hidden="" data-filter-total="true">12 aulas</span>');
  expect(html).toMatch(/class="button quiet filters-clear"[^>]*data-clear="active"/);
  expect(html).toMatch(/data-filter-reset="true" data-filter-key="clear"/);
  expect(html).toMatch(/class="chip filters-reset"[^>]*data-clear="active"/);
});

test("preserva os parâmetros pedidos no envio sem script", () => {
  const html = render("?visao=lista&area=matematica", { keep: ["visao"] });

  expect(html).toContain('type="hidden" name="visao" value="lista"');
  expect(html).toContain('href="/aulas?visao=lista"');
});

test("dispensa a folha numa barra só de busca e mantém a limpeza da busca", () => {
  const html = render("?busca=modelo", { facets: [] });

  expect(html).not.toContain("filters-sheet");
  expect(html).not.toContain("Filtros (");
  expect(html).toMatch(/class="chip filters-reset"[^>]*href="\/aulas"/);
});

test("escreve as contagens com o separador de milhar brasileiro", () => {
  const facet = {
    name: "area",
    label: "Área",
    options: [{ value: "matematica", label: "Matemática", count: 12345 }],
  };
  const html = render("", { facets: [facet] });

  expect(html).toContain('<span class="filters-count">12.345</span>');
});

test("leva a ordenação ao fim da barra sem contá-la como filtro", () => {
  const order = {
    name: "ordem",
    label: "Ordenar",
    all: "Mais recentes",
    align: "end" as const,
    options: [{ value: "antigas", label: "Mais antigas" }],
  };
  const html = render("?ordem=antigas", { facets: [order] });

  expect(html).toContain('class="filters-end"');
  expect(html).toContain("Ordenar: <strong>Mais antigas</strong>");
  expect(html).not.toContain("Remover filtro Ordenar:");
  expect(html).toContain('data-clear="empty"');
  expect(render("", { facets: [order] })).toContain(
    "Ordenar: <strong>Mais recentes</strong>",
  );
});

test("sem campo de busca, a barra traz só os filtros e preserva a busca da página", () => {
  const html = render("?busca=funcao&area=matematica", {
    search: false,
    placeholder: undefined,
    keep: ["busca"],
  });

  expect(html).not.toContain("filters-search");
  expect(html).toContain('type="hidden" name="busca" value="funcao"');
  expect(html).toContain("Área: <strong>Matemática</strong>");
  expect(html).toMatch(
    /filters-clear" href="\/aulas\?busca=funcao" data-clear="active"/,
  );
});

test("sem campo de busca, o termo da página não liga Limpar filtros", () => {
  const html = render("?busca=funcao", {
    search: false,
    placeholder: undefined,
    keep: ["busca"],
  });

  expect(html).toMatch(
    /filters-clear" href="\/aulas\?busca=funcao" data-clear="empty"/,
  );
  expect(html).not.toContain("filters-reset");
});

test("escreve cada etiqueta com dois-pontos e encolhe o botão do celular", () => {
  const html = render("?area=matematica");
  const short = render("?area=matematica", { placeholder: "Título ou assunto" });

  expect(html).toContain(
    '<span class="filters-chip-text">Área: <strong>Matemática</strong></span>',
  );
  expect(html).toContain('aria-label="Filtros (1)"');
  expect(html).toContain('<span class="filters-sheet-count">1</span>');
  expect(html).toContain('data-narrow=""');
  expect(short).not.toContain("data-narrow");
});
