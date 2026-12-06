import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RichText } from "~/ui/content";

test("study content preserves tables and math and escapes embedded markup", () => {
  const value = "| A | B |\n| --- | --- |\n| 1 | 2 |\n\n$x^2$\n\n<script>1</script>";
  const markup = renderToStaticMarkup(createElement(RichText, { value }));

  expect(markup).toContain("<table>");
  expect(markup).toContain("<math");
  expect(markup).not.toContain("<script>");
});

test("currency stays readable beside mathematical notation", () => {
  const value = "R$ 120 e R$ 242, com [b]juros[/b] e \\(x^2\\).";
  const markup = renderToStaticMarkup(createElement(RichText, { value }));

  expect(markup).toContain("R$ 120 e R$ 242");
  expect(markup).toContain("<strong>juros</strong>");
  expect(markup).toContain("<math");
});

test("omite marcadores de anotação preservando o texto e a matemática", () => {
  const value = ["A régua registra. \uFFF90\uFFFB", "Compara $\uFFF91\uFFFA+2\uFFFB$."];
  const markup = renderToStaticMarkup(createElement(RichText, { value }));

  expect(markup).toContain("A régua registra. 0");
  expect(markup).toContain("<math");
  expect(markup).toContain("<mn>1</mn><mo>+</mo><mn>2</mn>");
  expect(markup).not.toMatch(/[\uFFF9-\uFFFB]/u);
});

test("preserves heading levels and inline notation in headings and captions", () => {
  const value = [
    { type: "heading", level: 2, text: "[i]O Bumba-Meu-Boi[/i]" },
    { type: "table", headers: ["Dia"], rows: [["Segunda"]], caption: "[b]Texto 1[/b]" },
  ];
  const markup = renderToStaticMarkup(createElement(RichText, { value }));

  expect(markup).toContain("<h2><em>O Bumba-Meu-Boi</em></h2>");
  expect(markup).toContain("<caption><strong>Texto 1</strong></caption>");
});

test("plain descriptions keep the same paragraphs, lists and automatic links", () => {
  const value = ["Uma medida simples.", "1. Primeiro", "www.example.org"].map(
    (text) => ({
      type: "paragraph",
      text,
    }),
  );
  const markup = renderToStaticMarkup(createElement(RichText, { value }));

  expect(markup).toContain("<p>Uma medida simples.</p>");
  expect(markup).toContain("<ol>");
  expect(markup).toContain('href="http://www.example.org"');
});

test("exercise items keep inline notation and authored paragraph breaks", () => {
  const value = {
    type: "list",
    ordered: true,
    items: ["Valor [b]inicial[/b].", "Primeiro passo.\n\nSegundo passo."],
  };
  const markup = renderToStaticMarkup(
    createElement(RichText, { value, inlineListItems: true }),
  );

  expect(markup).toContain("<li>Valor <strong>inicial</strong>.</li>");
  expect(markup).toContain("<p>Primeiro passo.</p>");
  expect(markup).toContain("<p>Segundo passo.</p>");
});
