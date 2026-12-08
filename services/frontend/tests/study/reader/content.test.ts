import { expect, test } from "bun:test";
import { partition } from "~/features/reading/content/chapters";
import type { Block } from "~/features/reading/publication";
import { readingPages } from "~/features/reading/sections/pages";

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
  const { syntheticDivision } = await import("~/features/reading/pilots/polynomial");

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

  expect(page).not.toContain("Exemplos resolvidos");
  expect(page).not.toContain("Sumário da aula");
  expect(page).toContain("Uma frase em inglês.");
  expect(page).toContain("A leitura completa desta aula ainda não está disponível.");
});

test("mostra o guia uma vez e preserva fórmulas de outros trechos da teoria", async () => {
  const { readingBlocks } = await import("~/features/reading/materials/blocks");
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

test("mantém exemplos na aba correta e ordena as leituras após o método", () => {
  const heading = (level: number, text: string) => ({ type: "heading", level, text });
  const text = (value: string, role = "body") => ({
    type: "paragraph",
    role,
    text: value,
  });
  const { theory, examples } = partition([
    heading(2, "Cronologia"),
    text("Identifique as datas."),
    heading(2, "Escala"),
    text("Considere os intervalos."),
    heading(3, "Como escolher o método"),
    heading(4, "Compare"),
    text("Compare as durações."),
    heading(3, "Séculos"),
    text("Considere cem anos."),
    { type: "callout", title: "Exemplo", text: "O século XIV." },
    heading(2, "Qual registro é mais antigo?"),
    text("Leia os dois registros.", "lead"),
    heading(3, "Períodos"),
    text("Localize o início."),
  ]);

  const { main, additional } = readingPages(theory);
  expect(main.map((page) => page.kind)).toEqual([
    "topics",
    "theory",
    "method",
    "theory",
  ]);
  expect(additional.map((page) => page.kind)).toEqual(["preface", "theory"]);
  expect(examples.map((example) => example.title)).toEqual(["Séculos"]);
  expect(theory.flatMap((chapter) => chapter.blocks)).not.toContainEqual(
    examples[0].blocks[0],
  );
});

test("usa o título do exemplo para nomear a tabela de medidas", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { WorkedChapter } = await import("~/features/reading/examples/worked");
  const title = "Um bloco com lados de 2 cm, 3 cm e 4 cm";
  const table = {
    type: "table",
    caption: title,
    headers: ["Medida", "Cálculo em cm", "Resultado em unidades SI"],
    rows: [["Área da face menor", "6 cm²", "0,0006 m²"]],
  };
  const chapter = { id: "medidas", title, blocks: [table] };
  const html = renderToStaticMarkup(createElement(WorkedChapter, { chapter }));

  expect(html.split(title)).toHaveLength(2);
  expect(html).toContain('<table aria-labelledby="medidas-titulo">');
  expect(html).toContain('<th scope="col">');
  expect(html).toContain('<th scope="row">Área da face menor</th>');
  expect(html).not.toContain("<caption>");
});

test("reúne os tópicos do roteiro e apresenta o conceito duplicado uma vez", () => {
  const chapters = [
    {
      id: "abertura",
      title: "Célula",
      blocks: [{ type: "paragraph", text: "Uma unidade viva." }],
    },
    {
      id: "atividade",
      title: "O braço",
      level: 2,
      blocks: [{ type: "paragraph", role: "lead", text: "Levante um livro." }],
    },
    {
      id: "fronteira",
      title: "A membrana",
      level: 3,
      blocks: [{ type: "paragraph", text: "Separa dois meios." }],
    },
  ];
  const concept = {
    title: "Estudo da célula",
    definition: "Estrutura e função.",
    sections: [
      { title: "A membrana", text: "Separa dois meios." },
      { title: "A membrana", text: "Outro conceito com o mesmo título." },
    ],
  };

  const { main, additional, rows } = readingPages(chapters, concept);
  expect(main.map(({ kind }) => kind)).toEqual(["topics", "preface", "theory"]);
  expect(additional).toEqual([]);
  expect(rows).toEqual([concept.sections[1]]);
});

test("abre a questão de aplicação no fim dos exercícios e no sumário", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { Page } = await import("~/features/study/screen");
  const url = "https://atlas.test/aulas/biologia/celulas";
  const data = {
    lesson: {
      id: "celulas",
      slug: "biologia--celulas",
      urlSlug: "celulas",
      title: "Células",
      course: { slug: "biologia", title: "Biologia" },
      content: [],
    },
    study: {
      application: {
        questionId: "membrana",
        title: "Identifique a membrana",
        board: "Banca",
        year: 2024,
        number: 1,
      },
    },
  };

  const exercises = renderToStaticMarkup(
    createElement(Page, { url: `${url}?modo=exercicios`, data }),
  );
  const theory = renderToStaticMarkup(createElement(Page, { url, data }));
  expect(exercises).toContain('href="#questoes-da-unidade"');
  expect(exercises).toContain('href="/questoes/membrana"');
  expect(exercises).toContain(
    '<dl class="facts"><div><dt>Banca:</dt><dd>Banca</dd></div>' +
      "<div><dt>Ano:</dt><dd>2024</dd></div><div><dt>Questão:</dt><dd>1</dd></div></dl>",
  );
  expect(exercises).toContain("Resolver questão");
  expect(theory).not.toContain('href="/questoes/membrana"');
});

test("o estudo guiado preserva a definição, os exemplos e as perguntas de cada atividade", async () => {
  const { examplePages } = await import("~/features/reading/examples/choices");
  const blocks: Block[] = [
    { type: "heading", text: "Primeiro olhar", level: 3, id: "inicio" },
    { type: "paragraph", text: "Observe o percurso." },
    { type: "heading", text: "Distância", level: 4, id: "distancia" },
    { type: "paragraph", text: "Comprimento do percurso." },
    { type: "paragraph", role: "question", text: "Qual distância foi percorrida?" },
    { type: "callout", title: "Resposta", text: "Oito metros." },
    { type: "heading", text: "Resolução comentada", level: 3 },
    { type: "list", ordered: true, items: ["Leia a régua."] },
    { type: "paragraph", role: "question", text: "Onde fica a metade?" },
    {
      type: "paragraph",
      role: "question",
      text: "Uma régua mede a sala. Qual é a unidade?",
    },
    { type: "paragraph", text: "No ponto médio." },
  ];

  const { examples, exercises } = partition(blocks);
  const result = examplePages(examples);
  expect(result.opening?.scene.id).toBe("inicio");
  expect(result.opening?.definition?.blocks).toEqual([blocks[3]]);
  expect(result.chapters).toHaveLength(1);
  expect(result.chapters[0].blocks.map((b) => b.text ?? b.type)).toEqual([
    "Uma régua mede a sala.",
    "Qual é a unidade?",
    "list",
  ]);
  expect(exercises.map((c) => c.blocks)).toEqual([
    [blocks[4], blocks[5]],
    [blocks[8], blocks[10]],
  ]);
});

test("posiciona a aplicação da fórmula na atividade de origem e preserva acréscimos editoriais", async () => {
  const { workedPages } = await import("~/features/reading/examples/choices");
  const example = { prompt: "Qual é a parte?", steps: ["5+5=10"], answer: "Dez." };
  const task = {
    id: "atividade",
    title: "Exemplo",
    blocks: [
      { type: "list", items: example.steps },
      { type: "callout", text: example.answer },
    ],
  };
  const previous = { id: "leitura", title: "Leitura", blocks: [] };
  const guide = { idea: "Somar", equations: [], symbols: [], example };
  const projected = workedPages([previous, task], guide);
  expect(projected.map((part) => part.id)).toEqual(["leitura", "exemplo-formulas"]);

  expect(projected[1].sourceAnchor).toBe("atividade");

  const extra = { type: "paragraph", text: "Observe outra possibilidade." };
  const revised = workedPages([{ ...task, blocks: [...task.blocks, extra] }], guide);
  expect(revised[1].chapter?.blocks).toEqual([extra]);
});
