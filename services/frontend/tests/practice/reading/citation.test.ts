import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Block, Figure } from "~/ui/practice";

const source = "Texto de apoio do Atlas, a partir da estratégia da OMS, p. 5.";

function figure(group: Block[]) {
  return renderToStaticMarkup(createElement(Figure, { group }));
}

test("a legenda traz a citação em texto e o link curto Ver fonte depois dela", () => {
  const markup = figure([
    { type: "paragraph", text: "Um texto de apoio." },
    { type: "source", text: source, url: "https://www.who.int/relatorio" },
  ]);
  const caption = markup.slice(markup.indexOf("<figcaption>"));

  expect(caption).toContain(source);
  expect(caption).toContain(
    `<a class="source-link" href="https://www.who.int/relatorio" aria-label="Ver fonte: ${source} (abre em nova aba)" target="_blank" rel="noreferrer">Ver fonte</a>`,
  );
  expect(caption.indexOf(source)).toBeLessThan(caption.indexOf("<a "));
  expect(caption.match(/<a /g)).toHaveLength(1);
});

test("sem endereço web, a legenda mostra só a citação, sem link", () => {
  const markup = figure([
    { type: "paragraph", text: "Um texto de apoio." },
    { type: "source", text: source, url: "acervo/relatorio.pdf" },
  ]);

  expect(markup).toContain(source);
  expect(markup).not.toContain("<a ");
});
