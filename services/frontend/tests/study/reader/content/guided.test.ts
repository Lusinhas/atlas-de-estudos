import { expect, test } from "bun:test";
import { partition } from "~/features/lesson/content/chapters";
import type { Block } from "~/features/lesson/publication";

test("o estudo guiado preserva a definição, os exemplos e as perguntas de cada atividade", async () => {
  const { examplePages } = await import("~/features/lesson/examples/choices");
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
  const { workedPages } = await import("~/features/lesson/examples/choices");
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
