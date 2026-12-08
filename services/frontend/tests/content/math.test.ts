import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Head } from "~/application/server/head";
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
