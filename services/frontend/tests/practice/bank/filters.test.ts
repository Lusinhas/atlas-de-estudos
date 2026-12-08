import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { archiveFacets } from "~/features/exams/archive/facets";
import type { Exam } from "~/features/exams/booklet";
import { bankFacets } from "~/features/questions/bank/facets";
import { Filters as Bank } from "~/features/questions/bank/filters";
import { questionSelection } from "~/features/questions/bank/selection";
import { Filters as Workshop } from "~/features/writing/library/filters";
import { sections } from "~/features/writing/library/sections";
import type { Essay, Model } from "~/features/writing/reader";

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
const catalog = {
  institutions: [
    { slug: "fuvest", shortName: "Fuvest", examCount: 3, years: [2025, 2026] },
    { slug: "vazia", shortName: "Vazia", examCount: 0, years: [] },
  ],
  subjects: [],
};

function exam(year: number, phase: string, kind: string): Exam {
  const institution = { slug: "fuvest", shortName: "Fuvest" };

  return {
    id: `${year}-${phase}-${kind}`,
    year,
    phase,
    kind,
    booklet: "",
    title: "",
    institution,
  };
}

function sample<T>(items: T[], total = items.length) {
  return { items, total, page: 1, pageSize: 100 };
}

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

test("as provas mostram instituições com provas, anos recentes, fases e tipos", () => {
  const url = new URL("/provas", origin);
  const exams = [
    exam(2026, "1ª fase", "vestibular"),
    exam(2025, "2ª fase", "vestibular"),
    exam(2026, "1ª fase", "seriado"),
  ];
  const described = archiveFacets(catalog, sample(exams), url);
  const options = (name: string) =>
    described.find((facet) => facet.name === name)?.options;

  expect(names(described)).toEqual(["instituicoes", "anos", "fases", "tipos"]);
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
});

test("uma amostra parcial não mostra contagens e um tipo único não vira filtro", () => {
  const partial = sample([exam(2026, "1ª fase", "vestibular")], 300);
  const described = archiveFacets(catalog, partial, new URL("/provas", origin));

  expect(names(described)).toEqual(["instituicoes", "anos", "fases"]);
  expect(described[1].options?.every(({ count }) => count === undefined)).toBe(true);
  expect(archiveFacets(null, null, new URL("/provas?anos=2020", origin))).toHaveLength(
    1,
  );
});

test("as propostas e os modelos filtram pelos itens publicados", () => {
  const institution = { slug: "enem", shortName: "Enem" };
  const essay: Essay = { id: "e", title: "", theme: "", year: 2024, institution };
  const model = {
    id: "m",
    slug: "m",
    title: "",
    theme: "",
    board: "Fuvest",
    year: 2023,
  };
  const prompts = renderToStaticMarkup(
    createElement(Workshop, {
      url: new URL("/redacoes", origin),
      tab: sections[0],
      boards: [],
      sample: sample([essay]),
      total: "1 proposta",
    }),
  );
  const models = renderToStaticMarkup(
    createElement(Workshop, {
      url: new URL("/redacoes/modelos?bancas=Fuvest", origin),
      tab: sections[1],
      boards: [],
      sample: sample([model as Model]),
      total: "1 modelo",
    }),
  );

  expect(prompts).toContain('href="/redacoes?instituicoes=enem"');
  expect(prompts).toContain('href="/redacoes?anos=2024"');
  expect(models).toContain("Banca: <strong>Fuvest</strong>");
  expect(models).toContain('href="/redacoes/modelos?bancas=Fuvest&amp;anos=2023"');
});

test("os repertórios oferecem só a busca", () => {
  const markup = renderToStaticMarkup(
    createElement(Workshop, {
      url: new URL("/redacoes/repertorios?busca=enem", origin),
      tab: sections[2],
      boards: [],
      sample: null,
      total: "1 repertório",
    }),
  );

  expect(markup).toContain('value="enem"');
  expect(markup).not.toContain("filters-open");
  expect(markup).not.toContain("filters-sheet");
});
