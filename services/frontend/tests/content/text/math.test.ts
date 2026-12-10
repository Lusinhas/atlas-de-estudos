import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Head } from "~/application/document";
import { GroupInlineMath, Prose } from "~/ui/content/prose";
import { containsMath, hasMath } from "~/ui/math";

function head(data: unknown, status = 200) {
  const page = { url: "https://atlas.test/questoes/1", title: "Questão", status, data };

  return renderToStaticMarkup(
    createElement(Head, { page, view: "practice", listing: false }),
  );
}

test("prices in reais are not math", () => {
  expect(hasMath("Custa R$ 12,00 ou R$5")).toBe(false);
  expect(hasMath("Custa R$ 12,00 e vale $x^2$")).toBe(true);
  expect(hasMath("Use \\(a+b\\) ou [math]x[/math]")).toBe(true);
});

test("finds math in nested page data without serializing it", () => {
  const lesson = { blocks: [{ type: "paragraph", items: [{ text: "Seja $x$." }] }] };

  expect(containsMath(lesson)).toBe(true);
  expect(containsMath({ statement: "R$ 10,00", choices: ["R$ 5", 3] })).toBe(false);
  expect(containsMath(null)).toBe(false);
});

test("the head asks for the math sheet only when the page has math", () => {
  expect(head({ statement: "Quanto custa R$ 12,00?" })).not.toContain("katex");
  expect(head({ statement: "Calcule $x^2$." })).toContain(
    '<link rel="stylesheet" href="/math/katex.min.css" data-math=""/>',
  );
  expect(head({ statement: "$x$" }, 404)).not.toContain("katex");
});

test("a subtitle renders its formulas inline and keeps plain text as text", () => {
  const formula = renderToStaticMarkup(
    createElement(Prose, {
      compact: "label",
      text: "Fica a \\(0\\,{}^{\\circ}\\mathrm C\\)?",
    }),
  );
  const plain = renderToStaticMarkup(
    createElement(Prose, { compact: "label", text: "Custa R$ 5 por unidade?" }),
  );

  expect(formula).toContain('class="katex"');
  expect(formula).not.toContain("\\(");
  expect(formula).not.toContain("<p>");
  expect(plain).toBe("Custa R$ 5 por unidade?");
});

test("the reader keeps brackets and punctuation on the line of their formula", () => {
  const text = "Vinte centímetros (\\(\\mathrm{cm}\\)) cabem; e \\(x\\), não.";
  const markup = renderToStaticMarkup(
    createElement(GroupInlineMath, { value: true }, createElement(Prose, { text })),
  );

  expect(markup).toContain(
    'centímetros <span class="formula-glue">(<span class="inline',
  );
  expect(markup).toMatch(
    /<\/span><\/span>\)<\/span> cabem; e <span class="formula-glue">/,
  );
  expect(markup).toMatch(/<\/span><\/span>,<\/span> não\./);
});
