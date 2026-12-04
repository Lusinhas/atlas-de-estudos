import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptSheets } from "../../src/pages/writing/prompt/packet";
import { Material } from "../../src/ui/material";
import { dictionaryAt } from "../../src/ui/material/dictionary";
import { paragraph, source } from "../prompts";
import { heading } from "./index";

const terms: ContentBlock[] = [
  heading("favela[sub]1[/sub]", "urbana"),
  paragraph("Área de povoamento urbano."),
  heading("favela[sub]2[/sub]", "arvore"),
  paragraph("Árvore de pequeno porte ([i]Jatropha phyllacantha[/i])."),
];
const credit: ContentBlock = {
  ...source("Dicionário Michaelis"),
  url: "https://michaelis.uol.com.br/",
};

test("question and writing materials keep definitions together under their source", () => {
  const blocks = [
    paragraph("Em português, seu descendente é fava."),
    source("Rodolfo Ilari, Renato Bassi"),
    ...terms,
    credit,
    { ...paragraph("Indique o significado da palavra."), role: "question" } as const,
  ];
  const question = <Material blocks={blocks} support />;
  const essay = <PromptSheets blocks={blocks} assets={{}} />;

  for (const view of [question, essay]) {
    const html = renderToStaticMarkup(view);
    const figure = html.match(/<figure class="dictionary">([\s\S]*?)<\/figure>/)?.[1];

    expect(figure).toContain('<dt id="urbana">favela<sub>1</sub></dt><dd>');
    expect(figure).toContain('<dt id="arvore">favela<sub>2</sub></dt><dd>');
    expect(figure).toContain("<em>Jatropha phyllacantha</em>");
    expect(figure).toContain('</dl><figcaption><p class="citation"><a href=');
    expect(figure).not.toContain("Rodolfo");
    expect(figure).not.toContain("Indique");
    expect(html.match(/Dicionário Michaelis/g)).toHaveLength(1);
    expect(html.indexOf("Rodolfo")).toBeLessThan(html.indexOf('class="dictionary"'));
    expect(html.indexOf("Indique")).toBeGreaterThan(html.indexOf("Dicionário"));
  }
});

test("grouping requires one indexed headword, definitions and a common credit", () => {
  const alternatives = [
    [...terms],
    [...terms.slice(0, 2), credit, ...terms.slice(2), credit],
    [...terms.slice(0, 2), heading("viela[sub]2[/sub]"), paragraph("Via."), credit],
    [...terms, paragraph("Assinale a alternativa correta."), credit],
    [...terms, paragraph("Qual interpretação está correta?"), credit],
  ];

  for (const blocks of alternatives) {
    expect(dictionaryAt(blocks, 0)).toBeNull();
  }

  const blocks = [heading("manga₁"), paragraph("Fruta."), heading("manga₂")];
  expect(
    dictionaryAt([...blocks, paragraph("Parte da roupa."), credit], 0),
  ).toBeTruthy();
});

test("an individual verbete matches its cited dictionary entry", () => {
  const quote = {
    type: "quote" as const,
    text: "Substantivo feminino.\n\n1. Vasilha.",
  };
  const bibliography = source("PANELA. In: [b]Novo Dicionário Eletrônico Aurélio[/b].");
  const blocks = [heading("[b]panela[/b]"), quote, bibliography];
  const html = renderToStaticMarkup(<Material blocks={blocks} support />);

  expect(html).toContain('<figure class="dictionary"><dl>');
  expect(html).toContain("<dt><strong>panela</strong></dt>");
  expect(html).toContain(quote.text);
  expect(dictionaryAt([heading("Texto I"), quote, bibliography], 0)).toBeNull();
  expect(
    dictionaryAt([heading("panela"), quote, source("Livro de contos")], 0),
  ).toBeNull();
});
