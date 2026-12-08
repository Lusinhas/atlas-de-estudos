import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { archiveFacets } from "~/features/exams/archive/facets";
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
  areas: [{ area: "matematica", slug: "matematica", name: "Matemática", count: 9 }],
  kinds: [
    { kind: "objetiva", count: 15 },
    { kind: "redacao", count: 2 },
  ],
  difficulties: [{ difficulty: "medio", value: "medio", count: 7 }],
};
const archive = {
  institutions: [
    { slug: "fuvest", name: "Fundação Universitária", shortName: "Fuvest", count: 3 },
  ],
  years: [
    { year: 2026, count: 2 },
    { year: 2025, count: 1 },
  ],
  phases: [
    { value: "2ª fase", count: 1 },
    { value: "1ª fase", count: 2 },
  ],
  kinds: [
    { kind: "vestibular", count: 2 },
    { kind: "seriado", count: 1 },
  ],
};
const single = {
  ...archive,
  years: [{ year: 2026, count: 3 }],
  kinds: [{ kind: "vestibular", count: 3 }],
};

function names(list: { name: string }[]) {
  return list.map(({ name }) => name);
}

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

test("a ordem das provas fica no fim da barra e Limpar filtros a conserva", () => {
  const url = new URL("/provas?anos=2026&ordem=antigas&pagina=2", origin);
  const markup = renderToStaticMarkup(
    createElement(Archive, { url, facets: archive, total: "2 provas" }),
  );

  expect(markup).toContain('<div class="filters-end">');
  expect(markup).toContain("Ordenar: <strong>Mais antigas</strong>");
  expect(markup).toContain('href="/provas?anos=2026"');
  expect(markup).toContain(
    'class="button quiet filters-clear" href="/provas?ordem=antigas"',
  );
  expect(markup).toContain("Filtros (1)");
  expect(markup).toContain('aria-label="Remover filtro Ano: 2026"');
  expect(markup).not.toContain("Remover filtro Ordenar:");
});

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
