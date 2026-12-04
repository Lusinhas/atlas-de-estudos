import { expect, test } from "bun:test";
import type { BlockActivity, ContentBlock } from "@atlas/core";
import { passages } from "../../src/pages/learn/reader/structure";
import { body, head, views } from "./index";

test("only marked blocks move, and the quick reading retains the source sequence", () => {
  const mark = { id: "mapa", kind: "example", title: "Leitura do mapa" } as const;
  const found = views([
    head("Cartografia", "capitulo"),
    body("Escala"),
    body("Cena", mark),
    body("Legenda"),
    body("Interpretação", mark),
  ]);

  expect(found.teoria[0]).toMatchObject({ blocks: [body("Escala"), body("Legenda")] });
  expect(found.exemplos[0]).toMatchObject({
    id: "mapa",
    blocks: [body("Cena", mark), body("Interpretação", mark)],
  });
  expect(found.rapida[0]).toMatchObject({
    blocks: expect.arrayContaining([body("Cena", mark)]),
  });
});

test("a shared figure precedes worked steps and its original remains in the theory", () => {
  const mark: BlockActivity = {
    id: "figura",
    title: "Mapa de referência",
    kind: "example",
    appendTo: "exemplo",
    retain: true,
  };
  const figure: ContentBlock = {
    type: "figure",
    layout: "full",
    asset: { key: "mapa", alt: "Mapa" },
  };
  const steps: ContentBlock = {
    type: "list",
    ordered: true,
    items: ["Leia a escala."],
  };
  const found = views([
    head("Projeções", "teoria"),
    { ...figure, activity: mark },
    head("Exemplo resolvido", "exemplo"),
    body("Um mapa municipal."),
    figure,
    steps,
  ]);

  expect(found.teoria[0]).toMatchObject({ blocks: [{ ...figure, activity: mark }] });
  expect(found.exemplos).toHaveLength(1);
  expect(found.exemplos[0]).toMatchObject({
    id: "exemplo",
    blocks: [body("Um mapa municipal."), figure, steps],
  });
});

test("a commentary joins an existing solution under the original draft identity", () => {
  const mark = {
    id: "notas",
    kind: "exercise",
    title: "Leitura",
    appendTo: "desafio",
  } as const;
  const found = views([
    head("Comentário", "anterior"),
    body("Considere também o relevo.", mark),
    head("Exercício · Estime a distância", "desafio"),
    { type: "paragraph", role: "question", text: "Quanto mede o trajeto?" },
    { type: "callout", tone: "success", title: "Resposta", text: "Dois quilômetros." },
  ]);
  const item = found.exercicios[0];

  expect(item).toMatchObject({
    id: "desafio",
    answerKey: "desafio",
    aliases: ["notas", "anterior"],
    exerciseTitle: "Estime a distância",
  });

  if (item?.kind === "chapter") {
    expect(passages(item).at(-1)).toMatchObject({
      solution: true,
      blocks: expect.arrayContaining([body("Considere também o relevo.", mark)]),
    });
  }
});
