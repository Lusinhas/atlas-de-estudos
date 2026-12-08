import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Filters as Archive } from "~/features/exams/archive/filters";
import { bankFacets } from "~/features/questions/bank/facets";
import { Filters as Bank } from "~/features/questions/bank/filters";
import { questionSelection } from "~/features/questions/bank/selection";
import { Filters as Workshop } from "~/features/writing/library/filters";
import { sections } from "~/features/writing/library/sections";

const origin = "https://atlas.example";
const facets = {
  institutions: [
    { slug: "fuvest", shortName: "Fuvest", count: 12 },
    { slug: "unicamp", shortName: "Unicamp", count: 8 },
  ],
  years: [{ year: 2026, count: 20 }],
  kinds: [
    { kind: "objetiva", count: 15 },
    { kind: "redacao", count: 2 },
  ],
  difficulties: [{ difficulty: "medio", value: "medio", count: 7 }],
};

function html(element: Parameters<typeof renderToStaticMarkup>[0]) {
  return renderToStaticMarkup(element);
}

test("o banco deixa banca e ano na barra e leva os demais filtros a Mais filtros", () => {
  const url = new URL("/questoes?fases=Etapa+%C3%BAnica", origin);
  const described = bankFacets(facets, url);
  const bar = described.filter((facet) => !facet.more).map(({ name }) => name);
  const kinds = described.find(({ name }) => name === "tipos");

  expect(bar).toEqual(["instituicoes", "anos"]);
  expect(described.find(({ name }) => name === "instituicoes")?.multiple).toBe(true);
  expect(kinds?.options).toEqual([{ value: "objetiva", label: "Objetiva", count: 15 }]);
  expect(
    described.find(({ name }) => name === "dificuldades")?.options?.[0].label,
  ).toBe("Média");
  expect(described.map(({ name }) => name)).toEqual([
    "instituicoes",
    "anos",
    "tipos",
    "fases",
    "dificuldades",
    "comResolucao",
    "ordem",
  ]);
});

test("a barra do banco combina bancas e conta os filtros guardados em Mais filtros", () => {
  const url = new URL(
    "/questoes?instituicoes=fuvest&dificuldades=medio&pagina=2",
    origin,
  );
  const markup = html(
    createElement(Bank, { url, facets, total: "1 questão encontrada" }),
  );

  expect(markup).toContain("Banca: <strong>Fuvest</strong>");
  expect(markup).toContain(
    'href="/questoes?dificuldades=medio&amp;instituicoes=fuvest&amp;instituicoes=unicamp"',
  );
  expect(markup).toContain("Mais filtros (1)");
  expect(markup).toContain('aria-label="Remover filtro Dificuldade: Média"');
  expect(markup).toContain("1 questão encontrada");
  expect(markup).not.toContain('type="submit" class="button primary">Buscar');
});

test("a seleção do banco ignora a ordem padrão e leva a redação à oficina", () => {
  const plain = questionSelection(
    new URL("/questoes?ordem=recentes&anos=2026", origin),
  );
  const essays = questionSelection(
    new URL("/questoes?tipos=redacao&anos=2026&dificuldades=alta", origin),
  );

  expect(plain.filters.search).toBe("?anos=2026");
  expect(essays.workshop).toBe("/redacoes?anos=2026");
});

test("as provas e as propostas combinam instituições e guardam o ano em Mais filtros", () => {
  const url = new URL("/provas?instituicoes=fuvest&anos=2025", origin);
  const boards = [{ slug: "fuvest", shortName: "Fuvest" }];
  const archive = html(createElement(Archive, { url, boards, total: "2 provas" }));

  expect(archive).toContain("Instituição: <strong>Fuvest</strong>");
  expect(archive).toContain('name="anos" value="2025"');
  expect(archive).toContain("Mais filtros (1)");
  expect(archive).toContain('aria-label="Remover filtro Ano: 2025"');
  expect(archive).toContain('href="/provas?anos=2025"');
});

test("os modelos e os repertórios oferecem só a busca", () => {
  const url = new URL("/redacoes/modelos?busca=enem", origin);
  const markup = html(
    createElement(Workshop, {
      url,
      tab: sections[1],
      boards: [{ value: "enem", label: "Enem" }],
      wide: false,
      total: "1 modelo",
    }),
  );

  expect(markup).toContain('value="enem"');
  expect(markup).not.toContain("filters-open");
  expect(markup).not.toContain("filters-more");
});
