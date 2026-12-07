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

test("a questão do banco abre o destino na mesma aba", () => {
  const html = citation({ questionId: "razao" });

  expect(html).toContain('href="/questoes/razao"');
  expect(html).toContain('aria-label="Questão de origem: BL 2026 · Questão 1"');
  expect(html).not.toContain("target=");
});

test("o PDF da prova abre em nova aba e avisa no nome", () => {
  const html = citation({ sourceUrl: "https://atlas.test/prova.pdf" });
  const name =
    "Questão de origem · PDF da prova: BL 2026 · Questão 1 (abre em nova aba)";

  expect(html).toContain('href="https://atlas.test/prova.pdf"');
  expect(html).toContain('target="_blank"');
  expect(html).toContain(`aria-label="${name}"`);
});

test("a citação sem fonte fica como texto, sem destino nem indicação", () => {
  const html = citation({});

  expect(html).toStartWith(
    '<div class="st-examplecard"><p class="st-step st-citation"',
  );
  expect(html).not.toContain("<a");
  expect(html).not.toContain("st-row");
  expect(html).not.toContain("st-cue");
  expect(html).not.toContain("aria-label");
  expect(html).not.toContain("PDF da prova");
  expect(html).toContain("<small>Questão de origem</small>");
  expect(html).toContain("<strong>BL 2026 · Questão 1</strong>");
});

function citation(source: Partial<Example>) {
  const html = renderToStaticMarkup(
    createElement(ExampleCard, { example: { ...example, ...source } }),
  );

  return html.slice(0, html.indexOf('<div class="st-examplebody">'));
}
