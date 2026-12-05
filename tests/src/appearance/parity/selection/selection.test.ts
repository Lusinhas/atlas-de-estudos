import { expect, test } from "bun:test";
import { screens } from "~/appearance/visual/cases";
import { casesFor } from "./index";

const directory = "services/frontend/src/features";
const full = casesFor([], true);

test("inventaria rotas públicas equivalentes com nomes e regiões únicos", () => {
  const expected = Object.entries(screens)
    .filter(([name]) => name !== "ausente" && name !== "equipe")
    .map(([, path]) => path);

  expect(full.map(({ path }) => path)).toEqual(expected);
  expect(new Set(expected).size).toBe(full.length);

  for (const { regions } of full) {
    expect(regions.length).toBeGreaterThan(0);
    expect(new Set(regions.map(({ name }) => name)).size).toBe(regions.length);
    expect(new Set(regions.map(({ selector }) => selector)).size).toBe(regions.length);
  }
});

test("mantém a cobertura quando o diff só toca arquivos comuns ou documentação", () => {
  expect(casesFor([], false)).toEqual(full);
  expect(
    casesFor(
      [
        "docs/guides/features/home/landing/welcome.tsx",
        "services/frontend/src/ui/styles/palette.css",
        "services/backend/src/platform/http/routes.rs",
        ".github/workflows/ci.yml",
      ],
      false,
    ),
  ).toEqual(full);
});

test("exclui apenas a atividade de redação cujo componente mudou", () => {
  const paths = [`${directory}/practice/writing/activity/page.tsx`];

  expect(casesFor(paths, false)).toEqual(full.filter(({ name }) => name !== "oficina"));
  expect(casesFor(paths, true)).toEqual(full);
});

test("protege a navegação e a leitura mesmo quando todos os seus módulos mudam", () => {
  const changes = [
    "home/landing/paths.tsx",
    "study/course/catalog.tsx",
    "study/reader/screen/page.tsx",
  ].map((file) => `${directory}/${file}`);
  const active = casesFor(changes, false);
  const names = (page: string) =>
    active.find(({ name }) => name === page)?.regions.map(({ name }) => name);

  expect(names("inicio")).toEqual([
    "titulo",
    "apresentacao",
    "navegacao-aulas",
    "rodape-caderno",
  ]);
  expect(names("curso")).toEqual(["etapas", "objetivo", "primeira-etapa"]);
  expect(names("leitura")).toEqual(["titulo-capitulo", "orientacao"]);
  expect(names("exemplos")).toBeUndefined();
  expect(names("biblioteca")).toEqual(["secao", "introducao"]);
});

test("distingue a listagem do banco e a leitura de cada prova ou questão", () => {
  const changes = [
    `${directory}/practice/catalog/exams/list.tsx`,
    "services/backend/src/features/bank/reading/content.rs",
  ];

  expect(casesFor(changes, false)).toEqual(
    full.filter(({ name }) => !["provas", "questao"].includes(name)),
  );
});

test("mantém a seção e os cartões iniciais em alterações à apresentação ou às dúvidas", () => {
  const changes = [
    `${directory}/home/landing/welcome.tsx`,
    `${directory}/home/about/questions.tsx`,
    `${directory}/notebook/screens/review/errors.tsx`,
  ];

  expect(casesFor(changes, false)).toEqual(full);
});

test("preserva os títulos da oficina quando apenas as linhas de repertório mudam", () => {
  const changes = [`${directory}/practice/writing/library/reference.tsx`];
  const selected = casesFor(changes, false);
  const expected = full.map((page) =>
    page.name === "repertorios"
      ? { ...page, regions: page.regions.filter(({ name }) => name === "secao") }
      : page,
  );

  expect(selected).toEqual(expected);
});
