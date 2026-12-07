import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ExampleCard } from "~/features/reading/examples";
import type { Example } from "~/features/reading/publication";

const example: Example = {
  board: "BL",
  year: 2026,
  number: 1,
  prompt: "Qual é o comprimento do trajeto em metros?",
  answer: "Dez metros.",
  steps: ["Multiplique pela escala."],
};

const data =
  '<dl class="st-data"><div><dt>Banca</dt><dd>BL</dd></div>' +
  "<div><dt>Ano</dt><dd>2026</dd></div><div><dt>Questão</dt><dd>1</dd></div></dl>";

test("a questão do banco abre o destino na mesma aba por uma ação própria", () => {
  const html = citation({ questionId: "razao" });

  expect(html).toContain(data);
  expect(html).toContain('<a class="button small" href="/questoes/razao">');
  expect(html).toContain("Abrir questão");
  expect(html).not.toContain("target=");
});

test("o PDF da prova abre em nova aba e avisa no nome", () => {
  const html = citation({ sourceUrl: "https://atlas.test/prova.pdf" });

  expect(html).toContain('href="https://atlas.test/prova.pdf"');
  expect(html).toContain('target="_blank"');
  expect(html).toContain(
    'PDF da prova<span class="visually-hidden"> (abre em nova aba)</span>',
  );
});

test("a citação sem fonte mostra os dados sem destino nem indicação", () => {
  const html = citation({});

  expect(html).toStartWith('<div class="st-examplecard"><div class="st-citation">');
  expect(html).toContain("<small>Questão de origem</small>");
  expect(html).toContain(data);
  expect(html).not.toContain("<a");
  expect(html).not.toContain("st-cue");
  expect(html).not.toContain("aria-label");
  expect(html).not.toContain("PDF da prova");
});

function citation(source: Partial<Example>) {
  const html = renderToStaticMarkup(
    createElement(ExampleCard, { example: { ...example, ...source } }),
  );

  return html.slice(0, html.indexOf('<div class="st-examplebody">'));
}
