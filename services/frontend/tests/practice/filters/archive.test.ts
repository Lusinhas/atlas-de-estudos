import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { archiveFacets } from "~/features/exams/archive/facets";
import { Filters as Archive } from "~/features/exams/archive/filters";
import { archive, names, origin, single } from "./fixture";

test("as provas usam as facetas da API, com contagens, e terminam em Ordenar", () => {
  const described = archiveFacets(archive, new URL("/provas", origin));
  const options = (name: string) =>
    described.find((facet) => facet.name === name)?.options;

  expect(names(described)).toEqual(["instituicoes", "anos", "fases", "tipos", "ordem"]);
  expect(options("instituicoes")).toEqual([
    { value: "fuvest", label: "Fuvest", count: 3 },
  ]);
  expect(options("anos")).toEqual([
    { value: "2026", label: "2026", count: 2 },
    { value: "2025", label: "2025", count: 1 },
  ]);
  expect(options("fases")?.map(({ label, count }) => `${label} ${count}`)).toEqual([
    "1ª fase 2",
    "2ª fase 1",
  ]);
  expect(options("tipos")?.map(({ label }) => label)).toEqual([
    "Seriado",
    "Vestibular",
  ]);
  expect(described.at(-1)).toEqual({
    name: "ordem",
    label: "Ordenar",
    all: "Mais recentes",
    align: "end",
    options: [{ value: "antigas", label: "Mais antigas" }],
  });
});

test("um ano só dispensa Ordenar, salvo com a ordem no endereço, e um tipo único some", () => {
  const plain = archiveFacets(single, new URL("/provas", origin));
  const sorted = archiveFacets(single, new URL("/provas?ordem=antigas", origin));

  expect(names(plain)).toEqual(["instituicoes", "anos", "fases"]);
  expect(names(sorted)).toEqual(["instituicoes", "anos", "fases", "ordem"]);
  expect(names(archiveFacets({}, new URL("/provas?anos=2020", origin)))).toEqual([
    "anos",
  ]);
  expect(archiveFacets({}, new URL("/provas", origin))).toEqual([]);
});

test("a ordem das provas fica no fim da barra e a limpeza a conserva", () => {
  const markup = render("/provas?anos=2026&ordem=antigas&pagina=2");
  const both = render("/provas?instituicoes=fuvest&anos=2026&ordem=antigas");

  expect(markup).toContain('<div class="filters-end">');
  expect(markup).toContain("Ordenar: <strong>Mais antigas</strong>");
  expect(markup).toContain('href="/provas?anos=2026"');
  expect(markup).toMatch(
    /href="\/provas\?ordem=antigas" aria-label="Remover filtro Ano"/,
  );
  expect(markup).toContain('data-clear="repeated"');
  expect(markup).toContain("Filtros (1)");
  expect(markup).toContain('aria-label="Remover filtro Ano: 2026"');
  expect(markup).not.toContain("Remover filtro Ordenar:");
  expect(both).toContain(
    'class="button quiet filters-clear" href="/provas?ordem=antigas"',
  );
  expect(both).toContain("Filtros (2)");
});

function render(path: string) {
  const url = new URL(path, origin);

  return renderToStaticMarkup(
    createElement(Archive, { url, facets: archive, total: "2 provas" }),
  );
}
