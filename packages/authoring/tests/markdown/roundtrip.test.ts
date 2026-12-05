import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { blocksToMarkdown, markdownToBlocks } from "../../src";

test("preserves all properties of rich and nested persisted blocks", () => {
  const blocks: ContentBlock[] = [
    { type: "paragraph", role: "lead", text: "Sobre [i]ondas[/i]." },
    { type: "heading", level: 4, id: "relacao", text: "Relação" },
    { type: "quote", text: "a", source: "1830", attribution: "Edição de 2024" },
    {
      type: "figure",
      label: "01",
      layout: "margin",
      asset: {
        alt: "Diagrama",
        caption: "",
        key: "dados/figura.png",
        width: 240,
        height: 120,
      },
    },
    { type: "source", page: 8, accessedAt: "2024", url: "https://exemplo.com" },
    {
      type: "table",
      caption: "Dados",
      headers: ["A", "B"],
      rows: [["1", "2"]],
      columnWidths: [4, 3],
    },
    { type: "formula", display: false, tex: "\\sqrt{v}", label: "Lei" },
    { type: "callout", tone: "note", title: "Observe", text: "Unidades" },
    {
      type: "subitems",
      items: [{ label: "a", blocks: [{ type: "divider" }] }],
    },
  ];

  const markdown = blocksToMarkdown(blocks);
  const edited = markdown.replace("Diagrama", "Vista lateral");

  expect(markdownToBlocks(markdown)).toEqual(blocks);
  expect(markdownToBlocks(edited)[3]).toMatchObject({
    asset: { alt: "Vista lateral" },
  });
});

test("preserves literal syntax, whitespace and block boundaries", () => {
  const texts = [
    "",
    "  ",
    "## Literal",
    "\n",
    "A\r\nB",
    "A\n\nB",
    "[]",
    "```atlas",
    "  início e fim  ",
    ">",
    "A\n- B",
    "A",
    "B",
    "---",
    "$$",
    "1. Literal",
  ];
  const blocks: ContentBlock[] = texts.map((text) => ({
    type: "paragraph",
    role: "body",
    text,
  }));

  expect(markdownToBlocks(blocksToMarkdown(blocks))).toEqual(blocks);
});

test("keeps an opening bracket and its neighboring paragraph as text", () => {
  const blocks: ContentBlock[] = [
    { type: "paragraph", role: "body", text: "[" },
    { type: "paragraph", role: "body", text: "{}" },
    { type: "heading", level: 2, text: "A\u2028B" },
  ];

  expect(markdownToBlocks(blocksToMarkdown(blocks))).toEqual(blocks);
});
