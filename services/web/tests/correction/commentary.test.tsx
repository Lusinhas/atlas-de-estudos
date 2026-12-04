import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Commentary } from "../../src/pages/practice/question/commentary";
import { solution } from "./index";

test("the published correction groups the key, title, explanation and citation", () => {
  const html = renderToStaticMarkup(
    <Commentary item={{ kind: "objetiva", answer: "D", assets: [], solution }} />,
  );

  expect(html).toContain('class="answerKey choiceKey"');
  expect(html).toContain('<span class="keyValue">Alternativa ');
  expect(html).toContain('<b class="keyLetter">D</b>');
  expect(html).toContain("<h3>As duas vozes</h3>");
  expect(html).toContain("O narrador relata a fuga.");
  expect(html).toContain('<span class="solutionLetter">a.</span>');
  expect(html).toContain("<h4>Quem fala</h4>");
  expect(html).toContain("A atribuição é explícita.");
  expect(html).toContain("Resolução de Equipe de leitura");
  expect(html).toContain('href="https://example.org/prova"');
  expect(html).toContain("Fundação Vunesp · p. 5");
});

test("an unpublished solution can still show an official key", () => {
  const html = renderToStaticMarkup(
    <Commentary item={{ kind: "objetiva", answer: "B", assets: [], solution: null }} />,
  );

  expect(html.replace(/<[^>]+>/gu, "")).toContain("Alternativa B");
  expect(html).toContain('<b class="keyLetter">B</b>');
  expect(html).toContain("A resolução comentada ainda não foi publicada.");
  expect(html).not.toContain("solutionSource");
});

test("an untitled explanation has a heading independently of its official key", () => {
  const html = renderToStaticMarkup(
    <Commentary
      item={{
        kind: "discursiva",
        answer: null,
        assets: [],
        solution: { ...solution, title: null },
      }}
    />,
  );

  expect(html).toContain("<h3>Como resolver</h3>");
  expect(html).not.toContain("answerKey");
  expect(html).toContain("Fonte da resolução");
});

test("written answers preserve their line breaks without an alternative label", () => {
  const html = renderToStaticMarkup(
    <Commentary
      item={{
        kind: "discursiva",
        answer: "Primeiro item\nSegundo item",
        assets: [],
        solution: null,
      }}
    />,
  );

  expect(html).toContain('class="answerKey writtenKey"');
  expect(html).toContain("Primeiro item\nSegundo item");
  expect(html).not.toContain("Alternativa");
});
