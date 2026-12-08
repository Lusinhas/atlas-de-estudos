import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ExampleCard, Origin } from "~/features/reading/examples";
import type { Example } from "~/features/reading/publication";

const example: Example = {
  board: "BL",
  year: 2026,
  number: 1,
  prompt: "Qual é o comprimento do trajeto em metros?",
  method: "Use a escala indicada no desenho.",
  answer: "Dez metros.",
  steps: ["Multiplique pela escala."],
};

const line =
  '<p>Baseado em <span class="st-origin-exam">BL 2026</span> ' +
  '<span class="st-origin-dot" aria-hidden="true">·</span> <span>Questão 1</span></p>';

test("a questão do banco abre a questão original na mesma aba", () => {
  const html = origin({ questionId: "razao" });

  expect(html).toContain(line);
  expect(html).toContain('<a class="st-origin-link" href="/questoes/razao">');
  expect(html).toContain("Ver questão original");
  expect(html).not.toContain("target=");
});

test("o PDF da prova abre em nova aba e avisa no nome", () => {
  const html = origin({ sourceUrl: "https://atlas.test/prova.pdf" });

  expect(html).toContain('href="https://atlas.test/prova.pdf"');
  expect(html).toContain('target="_blank"');
  expect(html).toContain(
    'Ver prova original<span class="visually-hidden"> (PDF, abre em nova aba)</span>',
  );
});

test("a origem sem fonte mostra banca, ano e número sem destino", () => {
  const html = origin({});

  expect(html).toStartWith('<div class="st-origin">');
  expect(html).toContain(line);
  expect(html).not.toContain("<a");
  expect(html).not.toContain("aria-label");
});

test("o exemplo sem banca não mostra a linha de origem", () => {
  expect(origin({ board: undefined, year: undefined })).toBe("");
});

test("o ponto de partida fica numa caixa neutra antes da resolução", () => {
  const html = renderToStaticMarkup(createElement(ExampleCard, { example }));
  const hint = html.indexOf('<aside class="st-hint">');

  expect(hint).toBeGreaterThan(html.indexOf('<div class="st-prompt">'));
  expect(html.indexOf("Ver resolução e resposta")).toBeGreaterThan(hint);
  expect(html).toContain("Ponto de partida");
  expect(html).toContain('<ol class="st-steps">');
  expect(html).toContain('<div class="st-answer">');
});

function origin(source: Partial<Example>) {
  return renderToStaticMarkup(
    createElement(Origin, { example: { ...example, ...source } }),
  );
}
