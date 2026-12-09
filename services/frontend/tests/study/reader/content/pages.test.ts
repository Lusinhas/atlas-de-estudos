import { expect, test } from "bun:test";
import { partition } from "~/features/lesson/content/chapters";
import { readingPages } from "~/features/lesson/sections/pages";

test("mostra o guia uma vez e preserva fórmulas de outros trechos da teoria", async () => {
  const { readingBlocks } = await import("~/features/lesson/materials/blocks");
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
  const { WorkedChapter } = await import("~/features/lesson/examples/worked");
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
