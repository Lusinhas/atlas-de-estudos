import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptSheets } from "../../src/pages/writing/sheets";
import { paragraph, source } from "../prompts";

const heading = (text: string): ContentBlock => ({ type: "heading", level: 3, text });
const quote = (text: string): ContentBlock => ({ type: "quote", text });
const render = (blocks: ContentBlock[]) =>
  renderToStaticMarkup(<PromptSheets blocks={blocks} assets={{}} />);

test.each([1, 2])("a orientação acompanha a proposta %i da UECE", (number) => {
  const blocks = [
    heading("Orientação de escrita"),
    paragraph("Prezado(a) Candidato(a),"),
    heading(`Proposta ${number}`),
    paragraph("Apresente sua posição."),
    heading("Um relatório"),
    quote("Primeiro parágrafo."),
    quote("Segundo parágrafo."),
    source("UNESCO, 2023."),
    heading("Regras de escrita"),
    paragraph("Observe o gênero indicado."),
    source("Comissão Executiva."),
  ];
  const html = render(blocks);

  expect(html.match(/class="promptTaskSection"/gu)).toHaveLength(2);
  expect(html.match(/class="promptSheet promptTaskGroup"/gu)).toHaveLength(1);
  expect(html.match(/class="promptSheet" data-material/gu)).toHaveLength(1);
  expect(html).toContain('class="promptSheet" data-instructions="true"');
  expect(html).toContain("<p>Primeiro parágrafo.</p><p>Segundo parágrafo.</p>");
  expect(html).toContain("Comissão Executiva.");
});

test("a citação conserva os parágrafos de prosa, a atribuição e a licença", () => {
  const url = "https://creativecommons.org/licenses/by-nc-sa/4.0/";
  const text = "Primeiro parágrafo.\n\nSegundo parágrafo.\n\nÚltimo parágrafo.";
  const blocks: ContentBlock[] = [
    heading("A crise da água no mundo"),
    { type: "quote", text, attribution: "Autora" },
    source("Edição da revista."),
    { ...source("CC BY-NC-SA 4.0"), url },
  ];
  const html = render(blocks);

  expect(html).toContain("<p>Primeiro parágrafo.</p><p>Segundo parágrafo.</p>");
  expect(html.match(/<cite>Autora<\/cite>/gu)).toHaveLength(1);
  expect(html.match(/<blockquote /gu)).toHaveLength(1);
  expect(html).toContain("<summary>Licença CC BY-NC-SA 4.0</summary>");
  expect(html).toContain(`href="${url}"`);
  expect(blocks[1]).toEqual({ type: "quote", text, attribution: "Autora" });
});

test("a forma de um poema e a marcação entre parágrafos são preservadas", () => {
  for (const text of ["Verso um\nVerso dois\n\nVerso três", "[i]Um\n\nDois[/i]"]) {
    const html = render([heading("Texto 1"), quote(text), source("A autora.")]);

    expect(html.match(/<p data-lines="true">/gu)).toHaveLength(1);
  }
});

test("duas tabelas com título comum conservam legendas, cabeçalhos e fontes", () => {
  const table = (caption: string, row: string[]): ContentBlock => ({
    type: "table",
    caption,
    headers: ["Categoria", "Valor"],
    rows: [row],
  });
  const html = render([
    heading("Consumo de água no mundo"),
    table("Tabela com dados sobre o crescimento", ["Ano", "580"]),
    source("Nações Unidas."),
    heading("Consumo de água no mundo"),
    table("Consumo diário", ["Brasil", "185"]),
    source("Mundo Educação."),
  ]);

  expect(html.match(/>Consumo de água no mundo</gu)).toHaveLength(1);
  expect(html.match(/<table aria-labelledby=/gu)).toHaveLength(2);
  expect(html.match(/scope="col"/gu)).toHaveLength(4);
  expect(html.match(/scope="row"/gu)).toHaveLength(2);
  expect(html).toContain("Tabela com dados sobre o crescimento");
  expect(html.indexOf("Nações Unidas.")).toBeLessThan(html.indexOf("Consumo diário"));
  expect(html).toContain("Mundo Educação.");
});

test("séries de anos e comparações longas preservam cada dado e sua unidade", () => {
  const table = (headers: string[], rows: string[][]): ContentBlock => ({
    type: "table",
    headers,
    rows,
  });
  const html = render([
    heading("Consumo"),
    table(
      ["Ano", "Volume"],
      [
        ["1900", "580"],
        ["2025 (estimativa)", "5200"],
      ],
    ),
    heading("Consumo"),
    table(
      ["País", "Litros por habitante"],
      Array.from({ length: 10 }, (_, i) => [`País ${i + 1}`, String(100 - i)]),
    ),
  ]);

  expect(html).toContain('data-years="true"');
  expect(html).toContain('data-split="true"');
  expect(html.match(/<th scope="row">/gu)).toHaveLength(12);
  expect(html).toContain("2025 (estimativa)");
  expect(html.indexOf(">País 5<")).toBeLessThan(html.indexOf(">País 6<"));
  expect(html).not.toContain("valueTrack");
});

test("os depoimentos reúnem cada autor, sua apresentação e a fala integral", () => {
  const html = render([
    { type: "heading", level: 2, text: "Depoimentos" },
    heading("Arlindo Baré"),
    paragraph("[b]Arlindo Baré[/b], da Etnia Baré. Texto escrito em junho."),
    quote("Primeira voz."),
    heading("Marinaldo Almeida Costa"),
    paragraph("[b]Marinaldo Almeida Costa, ye’pámahshar[/b]. Tukano."),
    quote("Segunda voz."),
    source("Crédito dos depoimentos."),
    heading("Orientação de escrita"),
    paragraph("Redija sua resposta."),
  ]);

  expect(html.match(/class="promptTestimony"/gu)).toHaveLength(2);
  expect(html.match(/Arlindo Baré/gu)).toHaveLength(1);
  expect(html).toContain("Marinaldo Almeida Costa, ye’pámahshar");
  expect(html).toContain("Da Etnia Baré. Texto escrito em junho.");
  expect(html).toContain("Crédito dos depoimentos.");
  expect(html).toContain("Redija sua resposta.");
});
