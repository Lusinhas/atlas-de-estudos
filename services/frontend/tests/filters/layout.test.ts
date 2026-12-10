import { expect, test } from "bun:test";
import { render } from "./fixture";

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
  const html = render("?busca=funcao&area=matematica&curso=disciplina-1", {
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
