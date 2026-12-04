import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { PromptSheets } from "../../src/pages/writing/prompt/packet";
import { sections } from "../../src/pages/writing/prompt/sections";
import { marker, prompt } from ".";

const figure: ContentBlock = {
  type: "figure",
  layout: "wide",
  asset: { key: "media/charge", alt: "Charge" },
};

test("a coletânea numerada separa a charge, a fonte, o dispositivo legal e as alíneas", () => {
  const blocks: ContentBlock[] = [
    marker(1, "Refugiados são pessoas fora de seu país. (Agência da ONU, 2023.)"),
    marker(2),
    figure,
    { type: "source", text: "Autor da charge." },
    {
      type: "quote",
      text: "[b]3.[/b] Princípios: I. independência; II. asilo. (Constituição da República de 1988.)",
    },
    {
      type: "paragraph",
      role: "body",
      text: "Sua escola participa do MONUEM. Elabore um discurso em que você:",
    },
    prompt,
    {
      type: "paragraph",
      role: "body",
      text: "[b]Asilo[/b]: Proteção. (Glossário da Câmara dos Deputados.)",
    },
  ];
  const parts = sections(blocks);
  const html = renderToStaticMarkup(<PromptSheets blocks={blocks} assets={[]} />);

  expect(parts.map((s) => s.title)).toEqual([
    "Texto 1",
    "Texto 2",
    "Texto 3",
    "Orientação de escrita",
    "Glossário",
  ]);
  expect(parts[1]?.blocks[0]).toBe(figure);
  expect(parts[2]?.blocks.at(-1)).toHaveProperty("type", "source");
  expect(parts[3]?.blocks).toContain(prompt);
  expect(html).not.toContain("II. asilo. (Constituição");
});

test("títulos já publicados e listas internas de um único texto conservam a ordem", () => {
  const source: ContentBlock = { type: "source", text: "Fonte publicada." };
  const blocks: ContentBlock[] = [
    { type: "heading", level: 3, text: "Texto I", id: "texto-um" },
    {
      type: "list",
      ordered: true,
      items: ["Inclua o primeiro exemplo.", "Apresente sua conclusão."],
    },
    source,
    { type: "heading", level: 3, text: "Texto II", id: "texto-dois" },
    figure,
    source,
  ];
  const parts = sections(blocks);

  expect(parts.map(({ title, anchor }) => [title, anchor])).toEqual([
    ["Texto I", "texto-um"],
    ["Texto II", "texto-dois"],
  ]);
  expect(parts[0]?.blocks[0]).toBe(blocks[1]);
  expect(parts[1]?.blocks).toEqual([figure, source]);
});

test("uma obra com título próprio recebe a mesma superfície das leituras numeradas", () => {
  const blocks: ContentBlock[] = [
    { type: "heading", level: 3, text: "A travessia" },
    { type: "quote", text: "Primeira estrofe.\nOutra linha." },
    { type: "source", text: "Autoria do poema." },
  ];
  const html = renderToStaticMarkup(<PromptSheets blocks={blocks} assets={[]} />);

  expect(html).toContain('class="promptSheet" data-material="true"');
  expect(html).toContain('class="supportQuote"');
  expect(html).not.toContain('class="excerpt"');
  expect(html).toContain("Autoria do poema.");
});
