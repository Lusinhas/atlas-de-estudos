import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptSheets } from "../../src/pages/writing/prompt/packet";
import { PromptReading } from "../../src/pages/writing/support";
import { paragraph, source } from "../prompts";
import { graphic, heading } from "./index";

test("named unattributed articles stay together, while a writing scenario stays outside", () => {
  const blocks = [
    paragraph("Texto 1"),
    paragraph("Imagine um país onde a situação fosse outra."),
    paragraph("A análise prossegue."),
    paragraph("Texto 2"),
    paragraph("Você e um grupo de colegas ganharam um concurso."),
    paragraph("O relatório deverá contemplar o projeto."),
  ];
  const html = renderToStaticMarkup(<PromptSheets blocks={blocks} assets={[]} />);
  const [first, second] = html.split("</article>");

  expect(first).toContain('<figure class="promptSupport">');
  expect(first).toContain("A análise prossegue.");
  expect(second).not.toContain("promptSupport");
  expect(second).toContain("O relatório deverá");
});

test("an author's byline stays with the work and a separate illustration keeps its credit", () => {
  const blocks = [
    heading("Cyberanonimato"),
    source("Eugênio Bucci"),
    graphic,
    source("Arquivo da ilustração"),
    paragraph("Passagem do artigo."),
    source("Jornal"),
    paragraph("Adaptado."),
  ];
  const html = renderToStaticMarkup(<PromptSheets blocks={blocks} assets={[]} />);

  expect(html).toContain('<h3>Cyberanonimato</h3><p class="workByline">Eugênio Bucci');
  expect(html).toContain('class="citation">Arquivo da ilustração</p>');
  expect(html).toContain('class="citation">Adaptado de Jornal</p></div></figcaption>');
});

test("a nested cited lyric keeps its lines and enclosing source, apart from task items", () => {
  const html = renderToStaticMarkup(
    <PromptReading
      blocks={[
        {
          type: "subitems",
          items: [
            { label: "Texto 1", blocks: [{ type: "quote", text: "Quanta\nPlural" }] },
          ],
        },
        source("Gilberto Gil, Quanta."),
        {
          type: "subitems",
          items: [{ label: "a", blocks: [paragraph("Justifique.")] }],
        },
      ]}
      assets={[]}
    />,
  );
  const [first, second] = html.split("</figcaption></figure>");

  expect(first).toContain("Quanta\nPlural");
  expect(first).toContain("Gilberto Gil, Quanta.");
  expect(first).not.toContain("Justifique.");
  expect(second).toContain("Justifique.");
});
