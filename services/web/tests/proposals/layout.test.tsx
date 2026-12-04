import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptSheets } from "../../src/pages/writing/sheets";
import { paragraph, source } from "../prompts";

const heading = (text: string): ContentBlock => ({ type: "heading", level: 3, text });
const render = (blocks: ContentBlock[]) =>
  renderToStaticMarkup(<PromptSheets blocks={blocks} assets={{}} />);
const choice =
  "A seguir, encontram-se 6 textos que compõem a coletânea de apoio para 2 propostas de redação, das quais apenas uma deverá ser escolhida.";

test("as propostas compartilham as instruções sem repetir a exigência de escolha", () => {
  const tasks = [
    heading("Proposta 1"),
    paragraph("Escreva uma carta."),
    heading("Proposta 2"),
    paragraph("Redija um relato."),
  ];
  const rules: ContentBlock = {
    type: "list",
    ordered: false,
    items: ["Escolha uma das propostas."],
  };
  const html = render([paragraph(choice), ...tasks, heading("Instruções:"), rules]);

  expect(html.match(/class="promptSheet promptTaskGroup"/gu)).toHaveLength(1);
  expect(html.match(/Escolha uma das propostas\./gu)).toHaveLength(1);
  expect(html).toContain("Escreva uma carta.");
  expect(html).toContain("Redija um relato.");
  expect(html).not.toContain(choice);
  expect(render([paragraph(choice), ...tasks])).toContain(choice);
});

test("o rodapé reúne a foto com seu crédito e o marcador com sua referência", () => {
  const blocks: ContentBlock[] = [
    heading("Texto 1"),
    { type: "figure", layout: "wide", asset: { key: "media/a.webp", alt: "Orla" } },
    { type: "paragraph", role: "note", text: "[i]Foto: A. Lima. Legenda.[/i]" },
    heading("Texto 2"),
    paragraph("Primeiro parágrafo."),
    source("Ana. Título da obra."),
    paragraph("Adaptado."),
  ];
  const html = render(blocks);

  expect(html).toMatch(/<figcaption>[^<]*(?:<[^>]+>)*Foto: A\. Lima\. Legenda\./u);
  expect(html).toContain("Adaptado de Ana. Título da obra.");
  expect(html).not.toContain(">Adaptado.<");
  expect(blocks.at(-1)).toEqual(paragraph("Adaptado."));
});

test("a introdução da coletânea e seus textos permanecem no mesmo painel", () => {
  const html = render([
    heading("Coletânea"),
    paragraph("Leia os textos a seguir."),
    heading("Texto 1"),
    paragraph("O primeiro trecho."),
    source("Primeira fonte."),
    heading("Texto 2"),
    paragraph("O segundo trecho."),
    source("Segunda fonte."),
    heading("Proposta 2"),
    paragraph("Escreva um manifesto."),
  ]);

  const panel = html.split('class="promptCollection"')[1]?.split("</section>")[0];
  expect(panel).toContain("Leia os textos a seguir.");
  expect(panel?.match(/data-material="true"/gu)).toHaveLength(2);
  expect(panel).toContain("Segunda fonte.");
  expect(panel).not.toContain("Escreva um manifesto.");
});
