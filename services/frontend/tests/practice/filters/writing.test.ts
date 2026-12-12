import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Filters as Workshop } from "~/features/writing/library/filters";
import { sections } from "~/features/writing/library/sections";
import { origin } from "./fixture";

test("as propostas e os modelos usam as facetas da coleção inteira", () => {
  const prompts = renderToStaticMarkup(
    createElement(Workshop, {
      url: new URL("/redacoes", origin),
      tab: sections[0],
      facets: {
        institutions: [{ slug: "enem", name: "Exame", shortName: "Enem", count: 4 }],
        years: [
          { year: 2024, count: 3 },
          { year: 2023, count: 1 },
        ],
      },
      total: "4 propostas",
    }),
  );
  const models = renderToStaticMarkup(
    createElement(Workshop, {
      url: new URL("/redacoes/modelos?bancas=Fuvest", origin),
      tab: sections[1],
      facets: {
        boards: [{ value: "Fuvest", count: 2 }],
        institutions: [
          { slug: "fuvest", name: "Fuvest", shortName: "Fuvest", count: 2 },
        ],
        years: [{ year: 2023, count: 2 }],
      },
      total: "2 modelos",
    }),
  );

  expect(prompts).toContain('href="/redacoes?instituicoes=enem"');
  expect(prompts).toContain('<span class="filters-count">4</span>');
  expect(prompts).toContain('href="/redacoes?anos=2024"');
  expect(prompts).toContain("Ordenar: <strong>Mais recentes</strong>");
  expect(prompts).toContain('href="/redacoes?ordem=antigas"');
  expect(models).toContain("Banca: <strong>Fuvest</strong>");
  expect(models).toContain('href="/redacoes/modelos?bancas=Fuvest&amp;anos=2023"');
  expect(models).not.toContain("Instituição");
  expect(models).not.toContain("Ordenar");
});

test("os repertórios oferecem só a busca", () => {
  const markup = renderToStaticMarkup(
    createElement(Workshop, {
      url: new URL("/redacoes/repertorios?busca=enem", origin),
      tab: sections[2],
      facets: {},
      total: "1 repertório",
    }),
  );

  expect(markup).toContain('value="enem"');
  expect(markup).not.toContain("filters-open");
  expect(markup).not.toContain("filters-sheet");
});
