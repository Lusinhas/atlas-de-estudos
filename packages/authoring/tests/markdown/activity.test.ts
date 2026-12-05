import { expect, test } from "bun:test";
import type { BlockActivity, ContentBlock } from "@atlas/core";
import { blocksToMarkdown, markdownToBlocks } from "../../src";

test("preserves activity placement while editing surrounding lesson content", () => {
  const activity: BlockActivity = {
    kind: "exercise",
    id: "questao-1",
    title: "Compare as medidas",
    appendTo: "atividade-1",
    retain: true,
  };
  const blocks: ContentBlock[] = [
    { type: "paragraph", role: "body", text: "Introdução" },
    { type: "heading", level: 2, text: "Exercício", activity },
    { type: "paragraph", role: "body", text: "Compare os valores.", activity },
    { type: "list", ordered: false, items: ["Primeiro valor"], activity },
    { type: "quote", text: "Use a mesma unidade.", activity },
    { type: "formula", tex: "a+b", display: true, activity },
    { type: "divider", activity },
  ];
  const edited = blocksToMarkdown(blocks).replace("Introdução", "Enunciado");

  expect(markdownToBlocks(edited)).toEqual([
    { type: "paragraph", role: "body", text: "Enunciado" },
    ...blocks.slice(1),
  ]);
});
