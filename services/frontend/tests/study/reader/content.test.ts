import { expect, test } from "bun:test";
import { partition } from "~/features/study/reader/content/chapters";
import type { Block } from "~/features/study/reader/publication";

test("separa leitura, exercícios e exemplos sem mostrar o comentário na teoria", () => {
  const blocks: Block[] = [
    { type: "heading", text: "Introdução", id: "teoria" },
    { type: "paragraph", text: "Identifique o inteiro." },
    { type: "paragraph", role: "question", text: "Quanto mede a metade?" },
    { type: "callout", title: "Resposta", text: "Dois metros." },
    { type: "heading", text: "Exemplo resolvido · Retângulos", id: "retangulos" },
    { type: "paragraph", text: "Aplique a proporção." },
  ];
  const { theory, examples, exercises } = partition(blocks);

  expect(theory[0].blocks.map((b) => b.text)).toEqual(["Identifique o inteiro."]);
  expect(exercises[0].blocks).toEqual(blocks.slice(2, 4));
  expect(examples[0].id).toBe("retangulos");
});

test("reúne partes editoriais da mesma prática sob uma única atividade", () => {
  const block = {
    type: "paragraph",
    text: "Enunciado",
    activity: { kind: "exercise", id: "a" },
  };
  const resolution = {
    ...block,
    text: "Resolução",
    activity: { ...block.activity, appendTo: "a" },
  };
  const parts = partition([block, resolution]);

  expect(parts.theory).toBeEmpty();
  expect(parts.exercises[0].blocks).toEqual([block, resolution]);
});

test("identifica alternativas do banco e alternativas editoriais em uma verificação", async () => {
  const { options } = await import("~/features/study/questions/model");
  const block = { type: "paragraph", text: "Uma parte." };
  const item = { id: "1", choices: ["Editorial", { letter: "C", content: [block] }] };

  expect(options(item)).toEqual([
    { letter: "A", content: "Editorial" },
    { letter: "C", content: [block] },
  ]);
});

test("preserva coeficientes e resto durante a divisão sintética", async () => {
  const { syntheticDivision } = await import(
    "~/features/study/reader/pilots/polynomial"
  );

  expect(syntheticDivision([2, -3, -8, 12], 2)).toEqual([2, 1, -6, 0]);
  expect(syntheticDivision([1, 0, 0], -2)).toEqual([1, -2, 4]);
});

test("abre uma publicação sem suplemento e preserva seu resumo", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { Page } = await import("~/features/study/screen");
  const lesson = {
    id: "id",
    title: "Períodos",
    slug: "ingles--periodos",
    urlSlug: "periodos",
    course: { slug: "ingles", title: "Inglês" },
    content: [],
    excerpt: "Uma frase em inglês.",
  };
  const page = renderToStaticMarkup(
    createElement(Page, {
      url: "https://atlas.test/aulas/ingles/periodos",
      data: { lesson, study: null },
    }),
  );

  expect(page).toContain("Uma frase em inglês.");
  expect(page).toContain("A leitura completa desta aula ainda não está disponível.");
});

test("mostra o guia uma vez e preserva fórmulas de outros trechos da teoria", async () => {
  const { readingBlocks } = await import("~/features/study/reader/materials/blocks");
  const guide = {
    idea: "Uma relação",
    equations: ["a=b"],
    symbols: [["a", "medida"]],
  } as const;
  const content = [
    { type: "paragraph", text: guide.idea },
    { type: "formula", tex: "a=b" },
    { type: "table", rows: [["a", "medida"]] },
    { type: "paragraph", text: "Uma aplicação diferente" },
    { type: "formula", tex: "a=b" },
  ];
  const material = {
    ...guide,
    equations: [...guide.equations],
    symbols: [["a", "medida"]] as [string, string][],
  };

  expect(readingBlocks(content, material)).toEqual(content.slice(3));
  expect(readingBlocks(content, undefined)).toBe(content);
  expect(readingBlocks(content, { ...material, equations: ["x=y"] })).toBe(content);
});
