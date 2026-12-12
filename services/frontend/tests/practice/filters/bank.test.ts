import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bankFacets } from "~/features/questions/bank/facets";
import { Filters as Bank } from "~/features/questions/bank/filters";
import { questionSelection } from "~/features/questions/bank/selection";
import { facets, names, origin } from "./fixture";

test("o banco deixa banca, ano e área na barra e a ordenação no fim", () => {
  const url = new URL("/questoes?fases=Etapa+%C3%BAnica", origin);
  const described = bankFacets(facets, url);
  const bar = described.filter((facet) => !facet.more && !facet.align);

  expect(names(bar)).toEqual(["instituicoes", "anos", "areas"]);
  expect(bar.filter(({ multiple }) => multiple).map(({ name }) => name)).toEqual([
    "instituicoes",
    "anos",
  ]);
  expect(names(described.filter(({ more }) => more))).toEqual([
    "tipos",
    "fases",
    "dificuldades",
    "comResolucao",
  ]);
  expect(described.at(-1)).toMatchObject({
    name: "ordem",
    label: "Ordenar",
    all: "Mais recentes",
    align: "end",
  });
  expect(described.find(({ name }) => name === "tipos")?.options).toEqual([
    { value: "objetiva", label: "Objetiva", count: 15 },
  ]);
});

test("a barra do banco combina bancas, conta Mais filtros e não conta a ordem", () => {
  const url = new URL(
    "/questoes?instituicoes=fuvest&dificuldades=medio&pagina=2",
    origin,
  );
  const markup = renderToStaticMarkup(
    createElement(Bank, { url, facets, total: "1 questão encontrada" }),
  );

  expect(markup).toContain("Banca: <strong>Fuvest</strong>");
  expect(markup).toContain(
    'href="/questoes?dificuldades=medio&amp;instituicoes=fuvest&amp;instituicoes=unicamp"',
  );
  expect(markup).toContain("Mais filtros (1)");
  expect(markup).toContain("Filtros (2)");
  expect(markup).toContain('aria-label="Remover filtro Dificuldade: Média"');
  expect(markup).toContain("Mais recentes");
  expect(markup).not.toContain("Remover filtro Ordenar");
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
