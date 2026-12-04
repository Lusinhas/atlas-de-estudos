import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptSheets } from "../../src/pages/writing/prompt/packet";
import { PromptReading } from "../../src/pages/writing/support";
import { paragraph, source } from "../prompts";
import { graphic, heading } from "./index";

test("Enem keeps chart titles, prose, figures and sources inside their own supports", () => {
  const first = heading("Porcentagem da população que utilizou o SUS", "grafico");
  const text = paragraph("Em 1990, a cada mil crianças nascidas no Brasil...");
  const html = renderToStaticMarkup(
    <PromptSheets
      blocks={[
        heading("TEXTO 3"),
        first,
        graphic,
        source("Portal Brasil em Mapas"),
        heading("TEXTO 5"),
        text,
        graphic,
        source("Roberto Peixoto"),
        paragraph("Com base nos textos, redija uma dissertação."),
      ]}
      assets={[]}
    />,
  );
  const supports = [
    ...html.matchAll(/<figure class="promptSupport">(.*?)<\/figure>/gs),
  ];

  expect(supports).toHaveLength(2);
  expect(supports[0]?.[1]).toContain('<h4 id="grafico">Porcentagem');
  expect(supports[0]?.[1]).toContain('<img src="/api/acervo/midia/grafico"');
  expect(supports[0]?.[1]).toContain("Portal Brasil em Mapas");
  expect(supports[1]?.[1]).toContain("Em 1990, a cada mil crianças");
  expect(supports[1]?.[1]).toContain("Roberto Peixoto");
  expect(supports[1]?.[1]).not.toContain("redija uma dissertação");
});

test("a mixed, unnamed support preserves quoted verses without another quotation card", () => {
  const blocks = [
    paragraph("Trecho introdutório."),
    graphic,
    { type: "quote" as const, text: "Verso 1\nVerso 2" },
    source("Publicação"),
    paragraph("Outro trecho."),
    source("Outra obra"),
  ];
  const html = renderToStaticMarkup(<PromptReading blocks={blocks} assets={[]} />);
  const [first, second] = html.split("</figcaption></figure>");

  expect(first).toContain("Trecho introdutório.");
  expect(first).toContain('alt="Distribuição por estado"');
  expect(first).toContain(
    '<blockquote class="supportQuote"><p data-lines="true">Verso 1\nVerso 2',
  );
  expect(first).not.toContain('figure class="excerpt"');
  expect(first).toContain("Publicação");
  expect(second).toContain("Outra obra");
});
