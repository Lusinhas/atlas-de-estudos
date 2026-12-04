import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptSheets } from "../../src/pages/writing/sheets";
import { paragraph } from "../prompts";

const render = (blocks: ContentBlock[]) =>
  renderToStaticMarkup(<PromptSheets assets={{}} blocks={blocks} />);

test("a definição do gênero usa termo e descrição sem repetir o título", () => {
  const original = "[b]Diário de campo[/b] é um registro de observações.";
  const note: ContentBlock = { type: "paragraph", role: "note", text: original };
  const html = render([
    { type: "heading", level: 2, text: "Proposta 2" },
    paragraph("Escreva seu diário."),
    note,
  ]);

  expect(html).toContain('<dl class="lessonDefinition">');
  expect(html).toContain("<span>Diário de campo</span></dt><dd>É um registro");
  expect(html.match(/Diário de campo/gu)).toHaveLength(1);
  expect(note.text).toBe(original);
});

test("as regras de anulação ficam com o aviso e preservam as demais instruções", () => {
  const blocks: ContentBlock[] = [
    { type: "heading", level: 2, text: "Orientações gerais" },
    paragraph("Selecione uma proposta."),
    { type: "heading", level: 4, text: "Coletânea de textos" },
    paragraph("Faça a leitura da coletânea."),
    {
      type: "paragraph",
      role: "note",
      text: "ATENÇÃO − sua redação será anulada se você:",
    },
    {
      type: "subitems",
      items: [{ label: "a", blocks: [paragraph("copiar trechos.")] }],
    },
    paragraph("Confira o número de linhas."),
  ];
  const html = render(blocks);

  expect(html).toContain('class="guidanceIntro"');
  expect(html).toContain('class="guidanceRules"');
  expect(html.indexOf("Coletânea de textos")).toBeLessThan(html.indexOf("Atenção"));
  expect(html.indexOf("copiar trechos.")).toBeLessThan(
    html.indexOf("Confira o número"),
  );
  expect(html.match(/copiar trechos\./gu)).toHaveLength(1);
  expect(render(blocks.slice(0, 5))).not.toContain('class="guidanceRules"');
});

test("a carta conserva as duas definições e o aviso após as tarefas", () => {
  const html = render([
    { type: "heading", level: 2, text: "Proposta 2" },
    paragraph("Escreva uma carta. Nessa carta, você deverá:"),
    { type: "subitems", items: [{ label: "a", blocks: [paragraph("argumentar.")] }] },
    paragraph("[b]Carta aberta[/b] é um texto público."),
    paragraph("[b]Grêmio estudantil[/b] é um coletivo."),
    paragraph("[b]Atenção:[/b] Leia a coletânea."),
  ]);

  expect(html).toContain("paragraph lead");
  expect(html.match(/class="lessonDefinition"/gu)).toHaveLength(2);
  expect(html.indexOf("argumentar.")).toBeLessThan(html.indexOf("Carta aberta"));
  expect(html.indexOf("Grêmio estudantil")).toBeLessThan(
    html.indexOf("Leia a coletânea."),
  );
  expect(html.match(/Leia a coletânea\./gu)).toHaveLength(1);
});
