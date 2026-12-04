import { expect, test } from "bun:test";
import { blocksToMarkdown, markdownToBlocks } from "../../src";

test("edits headings, paragraphs, lists, quotes, dividers and display formulas", () => {
  const text = [
    "## Movimento",
    "Descreva a posição.",
    "Use [b]metros[/b].",
    "- Distância",
    "- Velocidade",
    "1. Calcule.",
    "2. Confira.",
    "> Primeira linha",
    "> Segunda",
    "---",
    "$$",
    "v=d/t",
    "$$",
  ].join("\r\n");

  const blocks = markdownToBlocks(text);

  expect(blocks).toEqual([
    { type: "heading", level: 2, text: "Movimento" },
    {
      type: "paragraph",
      role: "body",
      text: "Descreva a posição.\nUse [b]metros[/b].",
    },
    { type: "list", ordered: false, items: ["Distância", "Velocidade"] },
    { type: "list", ordered: true, items: ["Calcule.", "Confira."] },
    { type: "quote", text: "Primeira linha\nSegunda" },
    { type: "divider" },
    { type: "formula", tex: "v=d/t", display: true },
  ]);
  expect(markdownToBlocks(blocksToMarkdown(blocks))).toEqual(blocks);
});

test("supports blank editors, pre-existing JSON documents and text formatting", () => {
  const data = '[{"type":"heading","level":3,"text":"Métodos"}]';

  expect(markdownToBlocks("\n  \t")).toEqual([]);
  expect(markdownToBlocks(data)).toEqual(JSON.parse(data));
  expect(blocksToMarkdown(markdownToBlocks("[b]Dica[/b]"))).toBe("[b]Dica[/b]");
});

test("surfaces incomplete fences and invalid structured edits", () => {
  expect(() => markdownToBlocks("```atlas\n{}")).toThrow("linha 1");
  expect(() => markdownToBlocks("```atlas\n{}\n```")).toThrow("documento");
  expect(() => markdownToBlocks("$$\nx")).toThrow("linha 1");
  expect(() => markdownToBlocks('[{"type":"figure"}]')).toThrow("documento");
});
